# Deploy do gloubapp.com no VPS

O site é **estático**: `next build` (com `output: "export"`) gera `frontend/out/`,
que o Nginx do VPS serve direto. Não roda Node, PM2, Docker nem Cloudflare Tunnel.

```
Visitante -> Cloudflare DNS (nuvem cinza, sem proxy) -> VPS
          -> Nginx :443 (Let's Encrypt) -> /var/www/gloubapp/site (arquivos)

push na main -> GitHub Actions (CI) -> build -> rsync (usuário gloubapp, só escrita)
```

## Valores

O IP, a porta SSH e a chave de admin **não ficam neste repositório (público)**. Eles estão
nos secrets do GitHub (`VPS_HOST`, `VPS_PORT`) e no runbook privado do servidor. Nos
comandos abaixo, defina antes:

```bash
VPS=<IP do VPS>          # o mesmo do registro A de gloubapp.com
PORTA=<porta SSH>
```

| Item | Valor |
|---|---|
| Servidor | VPS da Hostinger, Debian 13, Nginx 1.26, certbot 4 |
| Usuário de deploy | `gloubapp` (sem sudo). A chave só roda `rrsync -wo /var/www/gloubapp/site` |
| Arquivos do site | `/var/www/gloubapp/site` |
| Desafio ACME | `/var/www/letsencrypt` (certbot `--webroot`; o certbot não edita os vhosts) |
| Vhosts | `deploy/nginx/gloubapp.conf` (porta 80) e `deploy/nginx/gloubapp-tls.conf` (porta 443) |
| URL canônica | `https://www.gloubapp.com` (o domínio sem www e o HTTP redirecionam para ela) |

O servidor é **compartilhado com outros sites**. Este deploy não toca no `default_server` da
porta 80, no ufw (80/443 já liberados) nem no sshd. Cada mudança de Nginx passa por
`nginx -t` antes do reload.

---

## Migração (uma vez) — feita em 28/11/2026

Os passos 1 a 4 não afetam o site no ar. Comandos com `ssh`/`scp` rodam **no PC de admin**, a
partir da raiz do repositório.

### 1. Preparar o VPS

```bash
ssh -p $PORTA root@$VPS '
  set -e
  id gloubapp >/dev/null 2>&1 || useradd --system --create-home --shell /bin/sh gloubapp
  install -d -o gloubapp -g gloubapp -m 755 /var/www/gloubapp /var/www/gloubapp/site
  install -d -o gloubapp -g gloubapp -m 700 /home/gloubapp/.ssh
  install -d -m 755 /var/www/letsencrypt
'
```

### 2. Chave do GitHub Actions (só escrita, só nesse diretório)

```bash
ssh-keygen -t ed25519 -N '' -C 'gloubapp-ci-deploy' -f ~/.ssh/gloubapp_ci

printf 'restrict,command="/usr/bin/rrsync -wo /var/www/gloubapp/site" %s\n' "$(cat ~/.ssh/gloubapp_ci.pub)" \
  | ssh -p $PORTA root@$VPS 'umask 077; cat > /home/gloubapp/.ssh/authorized_keys; chown gloubapp:gloubapp /home/gloubapp/.ssh/authorized_keys'
```

### 3. Vhosts do Nginx

Os dois arquivos vão para `sites-available`, mas só o da porta 80 é ativado agora. O de TLS
depende do certificado, que só sai no passo 5.

```bash
scp -P $PORTA deploy/nginx/gloubapp.conf     root@$VPS:/etc/nginx/sites-available/gloubapp
scp -P $PORTA deploy/nginx/gloubapp-tls.conf root@$VPS:/etc/nginx/sites-available/gloubapp-tls

ssh -p $PORTA root@$VPS '
  ln -sf /etc/nginx/sites-available/gloubapp /etc/nginx/sites-enabled/gloubapp
  if nginx -t; then systemctl reload nginx; else rm -f /etc/nginx/sites-enabled/gloubapp; echo "nginx -t FALHOU: nada mudou"; fi
'
```

### 4. Primeiro envio e testes antes do DNS

```bash
(cd frontend && npm ci && npm run build)
rsync -rlptz --chmod=D755,F644 --delete-delay --delay-updates \
  -e "ssh -i ~/.ssh/gloubapp_ci -p $PORTA -o IdentitiesOnly=yes" frontend/out/ gloubapp@$VPS:/

# porta 80 do VPS: deve responder "301 https://www.gloubapp.com/"
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' --resolve gloubapp.com:80:$VPS http://gloubapp.com/

# desafio ACME: deve responder "200"
ssh -p $PORTA root@$VPS 'mkdir -p /var/www/letsencrypt/.well-known/acme-challenge && echo ok > /var/www/letsencrypt/.well-known/acme-challenge/teste'
curl -s -o /dev/null -w '%{http_code}\n' --resolve gloubapp.com:80:$VPS http://gloubapp.com/.well-known/acme-challenge/teste
ssh -p $PORTA root@$VPS 'rm -f /var/www/letsencrypt/.well-known/acme-challenge/teste'
```

### 5. Virada: DNS e certificado (faça os três passos em sequência)

Entre o 5a e o 5c, quem cair no VPS por HTTPS recebe erro de certificado. Por isso os três
vão juntos, e a janela fica em torno de 1 minuto.

**5a. Cloudflare > gloubapp.com > DNS.** **Antes de editar, anote ou tire print dos registros
atuais de `gloubapp.com` e `www`**: eles são o rollback. Os dois nomes devem ficar assim
(apague o `CNAME www -> cname.vercel-dns.com`):

| Tipo | Nome | Conteúdo | Proxy |
|---|---|---|---|
| A | `gloubapp.com` | IP do VPS | **DNS only** (nuvem cinza) |
| A | `www` | IP do VPS | **DNS only** |

Com proxy (nuvem laranja), o Cloudflare devolve 526 e o certificado não é emitido. IPv6 é
opcional: o Nginx e o ufw do VPS já atendem IPv6, mas os outros subdomínios também não têm
AAAA.

Não mexa nos registros de e-mail (`send`, `rsend`, `resend._domainkey`, `_dmarc`), no TXT do
Google nem nos outros subdomínios. Os `NS` para `domaincontrol.com` e o `_domainconnect` são
sobras da GoDaddy, sem efeito: o domínio está delegado ao Cloudflare. Apagar é opcional.

**5b e 5c. Certificado e HTTPS.** Rode logo depois de salvar o DNS. O Let's Encrypt consulta
o DNS autoritativo do Cloudflare, então a mudança já vale para ele.

```bash
ssh -p $PORTA root@$VPS '
  set -e
  certbot certonly --webroot -w /var/www/letsencrypt \
    -d gloubapp.com -d www.gloubapp.com \
    --non-interactive --agree-tos --deploy-hook "systemctl reload nginx"
  ln -sf /etc/nginx/sites-available/gloubapp-tls /etc/nginx/sites-enabled/gloubapp-tls
  if nginx -t; then systemctl reload nginx; else rm -f /etc/nginx/sites-enabled/gloubapp-tls; echo "nginx -t FALHOU"; exit 1; fi
'
```

**5d. Conferir.** O esperado está ao lado de cada comando.

```bash
curl -sI https://www.gloubapp.com/ | grep -iE '^(HTTP|cache-control|strict)'   # HTTP/2 200
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' https://gloubapp.com/  # 301 https://www.gloubapp.com/
curl -s -o /dev/null -w '%{http_code} %{redirect_url}\n' http://gloubapp.com/   # 301 https://www.gloubapp.com/
curl -s -o /dev/null -w '%{http_code} %{content_type}\n' https://www.gloubapp.com/opengraph-image   # 200 image/png
```

A renovação é automática (`certbot.timer`, via webroot) e o `--deploy-hook` recarrega o Nginx.
Para testar: `certbot renew --dry-run --cert-name gloubapp.com`. Sem terminal, ele espera um
tempo aleatório de até ~8 min antes de começar.

### 6. Ligar o deploy automático

```bash
# chave do host no formato que o runner usa ("[ip]:porta tipo chave")
ssh-keyscan -t ed25519 -p $PORTA $VPS 2>/dev/null > vps_known_hosts
ssh-keygen -lf vps_known_hosts   # o fingerprint TEM que bater com o do runbook privado / `ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub` no VPS
gh secret set VPS_KNOWN_HOSTS < vps_known_hosts && rm vps_known_hosts

gh secret set VPS_SSH_KEY < ~/.ssh/gloubapp_ci
gh secret set VPS_HOST --body "$VPS"
gh secret set VPS_PORT --body "$PORTA"
gh secret set VPS_USER --body gloubapp
gh variable set VPS_DEPLOY --body true
```

A partir daqui, cada push na `main` passa por lint, testes e build e depois publica. O último
passo do job confere, direto no VPS, que o HTML no ar é do build novo.

### 7. Desligar a Vercel

No projeto da Vercel, **Settings > Domains** remova `gloubapp.com` e `www.gloubapp.com`, e em
**Settings > Git** desconecte o repositório para parar os builds a cada push. Se preferir,
apague o projeto.

---

## Rollback

- **Antes do passo 7:** volte os registros de `gloubapp.com` e `www` no Cloudflare para os
  valores anotados no 5a. A Vercel continua configurada e volta a servir.
- **Tirar o site do VPS:**
  `rm /etc/nginx/sites-enabled/gloubapp /etc/nginx/sites-enabled/gloubapp-tls && nginx -t && systemctl reload nginx`.
  Não afeta os outros sites.

## Deploy manual (sem o GitHub Actions)

```bash
(cd frontend && npm run build)
rsync -rlptz --chmod=D755,F644 --delete-delay --delay-updates \
  -e "ssh -i ~/.ssh/gloubapp_ci -p $PORTA -o IdentitiesOnly=yes" frontend/out/ gloubapp@$VPS:/
```
