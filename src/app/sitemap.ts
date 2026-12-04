import type { MetadataRoute } from "next";
import { cacheLife } from "next/cache";
import { getExhibits, getSalles, getVisites } from "@/lib/museum";
import { SITE_URL } from "@/lib/site";

const PAGES = [
  "",
  "/salles",
  "/frise",
  "/visites",
  "/archives",
  "/detective",
  "/roue",
  "/boutique",
  "/livre-or",
  "/frequentation",
  "/temoin",
  "/a-propos",
  "/confidentialite",
  "/mentions-legales",
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  "use cache";
  cacheLife("days");
  const [salles, exhibits, visites] = await Promise.all([getSalles(), getExhibits(), getVisites()]);
  const paths = [
    ...PAGES,
    ...salles.map((s) => `/salles/${s.slug}`),
    ...exhibits.map((e) => `/expo/${e.id}`),
    ...visites.map((v) => `/visites/${v.slug}`),
  ];
  return paths.map((p) => ({
    url: `${SITE_URL}/fr${p}`,
    alternates: { languages: { fr: `${SITE_URL}/fr${p}`, ar: `${SITE_URL}/ar${p}` } },
  }));
}
