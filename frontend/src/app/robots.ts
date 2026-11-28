import type { MetadataRoute } from "next"
import { SITE_URL } from "@/data/contato"

// `output: "export"`: gerado uma vez no build.
export const dynamic = "force-static"

export default function robots(): MetadataRoute.Robots {
	return {
		rules: { userAgent: "*", allow: "/" },
		sitemap: `${SITE_URL}/sitemap.xml`,
	}
}
