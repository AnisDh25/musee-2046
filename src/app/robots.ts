import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      // Espaces personnels et techniques : rien à indexer.
      disallow: ["/fr/admin", "/ar/admin", "/fr/profil", "/ar/profil", "/fr/connexion", "/ar/connexion", "/api/"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
