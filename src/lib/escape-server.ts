import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Réponses des grandes énigmes du Cyber Escape Challenge.
// Ce module ne s'exécute que sur le serveur : les réponses n'arrivent jamais dans le navigateur.
export type EnigmaId = "forensics" | "crypto" | "web";

const ANSWERS: Record<EnigmaId, string> = {
  forensics: "OLIVIER",
  crypto: "MIRAGE",
  web: "BIZERTE-2046",
};

// Secret HS256 du jeton de « mirage » (énigme 3). Il n'est pas censé être trouvé :
// la faille à exploiter est l'acceptation de l'algorithme « none ».
const JWT_SECRET = "4zpZXaF6mKNsL00mWK4FB3eoUt1a-GE6";

/** Insensible à la casse, aux accents et aux espaces au début ou à la fin. */
export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toUpperCase();

export function checkAnswer(enigma: EnigmaId, answer: string) {
  return normalize(answer) === ANSWERS[enigma];
}

export type TokenResult =
  | { ok: true; code: string }
  | { ok: false; reason: "decode" }
  | { ok: false; reason: "signature" }
  | { ok: false; reason: "alg"; alg: string | null }
  | { ok: false; reason: "role"; role: string | null };

/** Décode une partie Base64 ou Base64url (avec ou sans « = ») contenant un objet JSON. */
function decodePart(part: string): Record<string, unknown> | null {
  let b64 = part.replace(/-/g, "+").replace(/_/g, "/");
  if (!b64 || !/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) return null;
  b64 = b64.replace(/=+$/, "");
  if (b64.length % 4 === 1) return null;
  b64 += "=".repeat((4 - (b64.length % 4)) % 4);
  try {
    const data: unknown = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(Buffer.from(b64, "base64")));
    return data && typeof data === "object" && !Array.isArray(data) ? (data as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

const sign = (input: string) => createHmac("sha256", JWT_SECRET).update(input).digest();

export type Level = "debutant" | "normal" | "avance";

/**
 * Énigme 3, selon le niveau :
 * - Débutant : un seul bloc Base64 contenant du JSON (jeton ni signé ni structuré).
 * - Normal : un JWT « en-tête.contenu.signature » dont la signature n'est pas vérifiée (alg: none).
 * - Avancé : un JWT HS256 ; toute modification du contenu est détectée, mais un en-tête
 *   « alg: none » fait sauter la vérification (faille volontaire et documentée).
 * Dans tous les cas, le rôle doit valoir « conservateur ».
 */
export function checkToken(raw: string, level: Level): TokenResult {
  const parts = raw.replace(/\s+/g, "").split(".");
  let payload: Record<string, unknown> | null;

  if (level === "debutant" && parts.length === 1) {
    payload = decodePart(parts[0]);
    if (!payload) return { ok: false, reason: "decode" };
  } else {
    if (parts.length < 2 || parts.length > 3) return { ok: false, reason: "decode" };
    const [h, p, s = ""] = parts;
    const header = decodePart(h);
    payload = decodePart(p);
    if (!header || !payload) return { ok: false, reason: "decode" };

    if (level === "avance") {
      const alg = typeof header.alg === "string" ? header.alg : null;
      if (alg === "HS256") {
        const expected = sign(`${h}.${p}`);
        const given = Buffer.from(s.replace(/-/g, "+").replace(/_/g, "/"), "base64");
        if (given.length !== expected.length || !timingSafeEqual(given, expected)) return { ok: false, reason: "signature" };
      } else if (!alg || normalize(alg) !== "NONE") {
        return { ok: false, reason: "alg", alg: alg?.slice(0, 20) ?? null };
      }
    }
  }

  const role = payload.role;
  if (typeof role === "string" && normalize(role) === "CONSERVATEUR") {
    return { ok: true, code: ANSWERS.web };
  }
  return { ok: false, reason: "role", role: typeof role === "string" ? role.slice(0, 40) : null };
}
