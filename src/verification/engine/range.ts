/** Vrai si l'année de l'enregistrement est un entier compris dans [from, to]. */
export const inRange = (r: { annee: unknown }, from: number, to: number): boolean =>
  typeof r.annee === "number" && Number.isInteger(r.annee) && r.annee >= from && r.annee <= to;
