import type { NextConfig } from "next"

// Site 100% estático: `next build` gera `out/` (HTML/CSS/JS puros), servido
// pelo Nginx no VPS. Sem servidor Node, não há otimizador de imagens; as poucas
// imagens de public/ já são leves e vão como estão.
const nextConfig: NextConfig = {
	output: "export",
	images: { unoptimized: true },
}

export default nextConfig
