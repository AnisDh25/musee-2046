// Outils de comparaison de textes, sans dépendance.

const ARABIC_DIGITS = /[٠-٩۰-۹]/g;

/** Chiffres arabes-indiens (٠-٩, ۰-۹) → chiffres latins. */
export const latinDigits = (s: string) =>
  s.replace(ARABIC_DIGITS, (c) => String((c.charCodeAt(0) - (c.charCodeAt(0) >= 0x06f0 ? 0x06f0 : 0x0660)) % 10));

/** Minuscules, sans accents ni ponctuation, espaces réduits. */
export const normalize = (s: string | null | undefined) =>
  latinDigits(String(s ?? ""))
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();

/** Similarité 0–1 fondée sur la distance de Levenshtein. */
export function levenshteinRatio(a: string, b: string): number {
  if (a === b) return 1;
  const n = a.length, m = b.length;
  if (!n || !m) return 0;
  let prev = Array.from({ length: m + 1 }, (_, j) => j);
  for (let i = 1; i <= n; i++) {
    const cur = [i];
    for (let j = 1; j <= m; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return 1 - prev[m] / Math.max(n, m);
}

/** Indice de Jaccard sur les mots (textes déjà normalisés ou non). */
export function jaccard(a: string, b: string): number {
  const A = new Set(normalize(a).split(" ").filter(Boolean));
  const B = new Set(normalize(b).split(" ").filter(Boolean));
  if (!A.size && !B.size) return 1;
  let inter = 0;
  for (const w of A) if (B.has(w)) inter++;
  return inter / (A.size + B.size - inter);
}

/** Quantile par interpolation linéaire sur un tableau trié. */
export function quantile(sorted: number[], q: number): number {
  if (!sorted.length) return NaN;
  const pos = (sorted.length - 1) * q;
  const lo = Math.floor(pos), hi = Math.ceil(pos);
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

/** Identifiant conforme : minuscules, chiffres, tirets. */
export const slugify = (s: string) => normalize(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/** Clé de comparaison d'un tag : « Bio impression », « bio-impression » et « bioimpression » se confondent. */
export const tagKey = (t: string) => normalize(t).replace(/\s+/g, "");

/** Une année précédée de ces mots est une échéance visée (« d'ici 2030 »), pas un fait daté. */
const DEADLINE = /(d['’]ici|à l['’]horizon|horizon|jusqu['’]en|objectif|بحلول|بحدود|في أفق|آفاق)\s*$/iu;

/** Années (1900–2099) citées comme faits dans un texte (échéances exclues), uniques et triées. */
export function yearsIn(s: string | null | undefined): number[] {
  const text = latinDigits(String(s ?? ""));
  const out = new Set<number>();
  for (const m of text.matchAll(/(?<!\d)(19|20)\d{2}(?!\d)/g)) {
    if (!DEADLINE.test(text.slice(Math.max(0, m.index - 24), m.index))) out.add(Number(m[0]));
  }
  return [...out].sort((a, b) => a - b);
}
