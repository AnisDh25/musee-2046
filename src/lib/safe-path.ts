/** Chemin de retour interne uniquement (/fr/... ou /ar/...), pour éviter toute redirection ouverte. */
export const safePath = (value: unknown, fallback: string) =>
  typeof value === "string" && /^\/(fr|ar)(\/[a-z0-9\-/]*)?$/.test(value) ? value : fallback;
