import type { MetadataRoute } from "next"
import { SITE_URL } from "@/data/contato"

// `output: "export"`: gerado uma vez no build.
export const dynamic = "force-static"

export default function sitemap(): MetadataRoute.Sitemap {
	return [{ url: SITE_URL, changeFrequency: "monthly", priority: 1 }]
}
