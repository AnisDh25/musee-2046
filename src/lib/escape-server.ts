import "server-only";

// Réponses des grandes énigmes du Cyber Escape Challenge.
// Ce module ne s'exécute que sur le serveur : les réponses n'arrivent jamais dans le navigateur.
export type EnigmaId = "forensics" | "crypto" | "web";

const ANSWERS: Record<EnigmaId, string> = {
  forensics: "OLIVIER",
  crypto: "MIRAGE",
  web: "BIZERTE-2046",
};

/** Insensible à la casse, aux accents et aux espaces au début ou à la fin. */
export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toUpperCase();

export function checkAnswer(enigma: EnigmaId, answer: string) {
  return normalize(answer) === ANSWERS[enigma];
}

export type TokenResult =
  | { ok: true; code: string }
  | { ok: false; reason: "decode" }
  | { ok: false; reason: "role"; role: string | null };

/**
 * Énigme 3 : la console accepte tout JSON valide encodé en Base64 (ou Base64url)
 * dont le champ `role` vaut « conservateur ». L'ordre des clés et les espaces sont libres.
 */
export function checkToken(raw: string): TokenResult {
  let b64 = raw.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (!b64 || !/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) return { ok: false, reason: "decode" };
  b64 = b64.replace(/=+$/, "");
  if (b64.length % 4 === 1) return { ok: false, reason: "decode" };
  b64 += "=".repeat((4 - (b64.length % 4)) % 4);

  let data: unknown;
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(Buffer.from(b64, "base64"));
    data = JSON.parse(text);
  } catch {
    return { ok: false, reason: "decode" };
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return { ok: false, reason: "decode" };

  const role = (data as Record<string, unknown>).role;
  if (typeof role === "string" && normalize(role) === "CONSERVATEUR") {
    return { ok: true, code: ANSWERS.web };
  }
  return { ok: false, reason: "role", role: typeof role === "string" ? role.slice(0, 40) : null };
}
