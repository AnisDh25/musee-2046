export const legalConfig = {
  publisherName: process.env.MUSEE_PUBLISHER_NAME?.trim() || null,
  publisherStatus: process.env.MUSEE_PUBLISHER_STATUS?.trim() || null,
  publisherAddress: process.env.MUSEE_PUBLISHER_ADDRESS?.trim() || null,
  publicationDirector: process.env.MUSEE_PUBLICATION_DIRECTOR?.trim() || null,
  contactEmail: process.env.NEXT_PUBLIC_MUSEE_CONTACT_EMAIL?.trim() || null,
  domainRegistrar: process.env.MUSEE_DOMAIN_REGISTRAR?.trim() || null,
  domainRegistrant: process.env.MUSEE_DOMAIN_REGISTRANT?.trim() || null,
  supabaseRegion: process.env.MUSEE_SUPABASE_REGION?.trim() || null,
  hostingProvider: process.env.MUSEE_HOSTING_PROVIDER?.trim() || "Vercel Inc.",
  hostingAddress: process.env.MUSEE_HOSTING_ADDRESS?.trim() || null,
  hostingPhone: process.env.MUSEE_HOSTING_PHONE?.trim() || null,
} as const;

export const PRIVACY_POLICY_VERSION = "2.0";
