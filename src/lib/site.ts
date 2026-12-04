// URL publique du site (sitemap, robots). VERCEL_PROJECT_PRODUCTION_URL est fourni par Vercel.
export const SITE_URL = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "https://musee-2046-navy.vercel.app";
