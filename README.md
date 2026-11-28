<div align="center">

# Guilherme Louback — Portfólio

### Desenvolvedor full-stack · Crio sites e aplicativos

[![Acessar o site](https://img.shields.io/badge/▲_acessar-gloubapp.com-c2f23c?style=for-the-badge&labelColor=0a0b0e)](https://gloubapp.com)

![Next.js](https://img.shields.io/badge/Next.js-15-000?logo=nextdotjs&logoColor=white)
![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?logo=tailwindcss&logoColor=white)
![Nginx](https://img.shields.io/badge/Deploy-Nginx_·_VPS-009639?logo=nginx&logoColor=white)

</div>

---

Site de **apresentação** pessoal com identidade visual **"Build Studio"** — tema escuro, acento verde-limão e estética de engenharia. O destaque é uma seção que **simula, em tempo real, a criação de sites e aplicativos**: o código é "digitado" e vai virando interface, numa moldura de browser e de celular, do código ao preview.

🔗 **No ar:** **[gloubapp.com](https://gloubapp.com)**

## ✨ Destaques

- 🧩 **Simulação ao vivo "código → produto"** — cada linha de código vira um site (browser) e um app (celular), com barra de build.
- 🗂️ Seções: **Hero**, **Estúdio** (a simulação), **Serviços**, **Sobre**, **Stack** e **Contato**.
- 📱 **100% responsivo**, com animações em **CSS + IntersectionObserver** (sem bibliotecas de animação).
- ⚡ **Frontend-only** — conteúdo em dados locais, sem banco de dados: rápido e simples de manter.

## 🛠️ Tecnologias

| Camada | Stack |
| --- | --- |
| Framework | Next.js 15 (App Router) · React 19 |
| Linguagem | TypeScript |
| Estilo | Tailwind CSS 4 |
| Ícones | Tabler Icons |
| Tipografia | Bricolage Grotesque · Hanken Grotesk · JetBrains Mono |
| Deploy | Site estático (`next build` → `out/`) servido por Nginx num VPS · CI/CD via GitHub Actions |

## 🚀 Rodando localmente

> Requer **Node 22+**.

```bash
# entre na aplicação
cd frontend

# instale as dependências
npm install

# suba o ambiente de desenvolvimento
npm run dev
```

Abra **http://localhost:3000** no navegador.

## 📦 Build de produção

```bash
cd frontend
npm run build                                       # gera o site estático em frontend/out/
python3 -m http.server 3000 --directory out         # opcional: conferir o resultado localmente
```

## 📁 Estrutura

```
gloubapp/
├─ frontend/                    # a aplicação (o site)
│  ├─ src/app/                  # rotas — App Router (+ OG image, robots, sitemap)
│  ├─ src/components/studio/    # seções do site (Hero, BuildSimulation, ...)
│  ├─ src/data/portfolio.ts     # conteúdo: serviços + stack de tecnologias
│  ├─ src/data/contato.ts       # links de contato e URL do site
│  └─ public/tech/              # ícones das tecnologias (SVG locais)
├─ deploy/                      # Nginx do VPS + passo a passo do deploy
└─ .github/workflows/ci.yml     # lint, tipos, formatação, testes, build e deploy
```

> ℹ️ Para editar o conteúdo (serviços e tecnologias), altere [`frontend/src/data/portfolio.ts`](frontend/src/data/portfolio.ts). Ao adicionar uma tecnologia, coloque o ícone em `frontend/public/tech/` — o teste `npm test` falha se algum ícone estiver faltando.

## ✅ Qualidade

```bash
cd frontend
npm run lint          # ESLint
npm run typecheck     # TypeScript
npm run format:check  # Prettier (npm run format para corrigir)
npm test              # Vitest
```

O mesmo conjunto roda no GitHub Actions a cada push e pull request.

## ☁️ Deploy

O site é **100% estático**: `next build` (com `output: "export"`) gera `frontend/out/`, servido pelo **Nginx** num VPS da Hostinger, com HTTPS do Let's Encrypt e DNS no Cloudflare (sem proxy). Não há processo Node em produção.

Cada push na `main` passa pelo CI e, se tudo estiver verde, o GitHub Actions envia o `out/` para o VPS por `rsync`, com um usuário que só consegue escrever na pasta do site. Configuração do Nginx, virada do DNS, rollback e deploy manual: [`deploy/README.md`](deploy/README.md).

## 📫 Contato

- 💬 **WhatsApp** — [wa.me/5532998359433](https://wa.me/5532998359433)
- 💼 **LinkedIn** — [Guilherme Louback](https://www.linkedin.com/in/guilherme-louback-45b530218/)
- 🐙 **GitHub** — [@GuilhermeLouback](https://github.com/GuilhermeLouback)

---

<div align="center">
<sub>Feito com Next.js &amp; café · © 2026 Guilherme Louback</sub>
</div>
