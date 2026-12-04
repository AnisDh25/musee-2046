import "server-only";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import { evidence, scoreBreakdown } from "@/data/escape";

// Réponses des grandes énigmes du Cyber Escape Challenge.
// Ce module ne s'exécute que sur le serveur : les réponses n'arrivent jamais dans le navigateur.
export type EnigmaId = "forensics" | "crypto" | "web";

const ANSWERS: Record<EnigmaId, string> = {
  forensics: "OLIVIER",
  crypto: "MIRAGE",
  web: "BIZERTE-2046",
};

// Démonstration de sécurité uniquement : ce endpoint de jeu n'authentifie aucun compte.
// Le seul HS256 accepté est le jeton public de démonstration, à l'identique.
// Aucun secret de signature n'est conservé dans le dépôt ou requis en production.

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

export type Level = "debutant" | "normal" | "avance";

/**
 * Énigme 3, selon le niveau :
 * - Débutant : un seul bloc Base64 contenant du JSON (jeton ni signé ni structuré).
 * - Normal : un JWT « en-tête.contenu.signature » dont la signature n'est pas vérifiée (alg: none).
 * - Avancé : seul le jeton HS256 public de démonstration, inchangé, est accepté.
 *   Modifier son contenu échoue ; « alg: none » est volontairement accepté pour illustrer
 *   une mauvaise configuration JWT. Ce mécanisme est une simulation de jeu, jamais une auth réelle.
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
        const [fixtureHeader, fixturePayload, fixtureSignature] = evidence.avance.token.split(".");
        if (h !== fixtureHeader || p !== fixturePayload || s !== fixtureSignature) {
          return { ok: false, reason: "signature" };
        }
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

// ——— Chronomètre et score (classement)
// Le serveur signe le départ (« run ») puis l'arrivée (« finish ») : le temps ne peut pas être falsifié.
const RUN_SECRET = process.env.ESCAPE_SECRET || "dev-escape-2046-Lx9vQm3TfA7pR2sK";

export type RunData = { id: string; level: Level; start: number };
export type FinishData = RunData & { end: number };

const b64u = (s: string) => Buffer.from(s, "utf8").toString("base64url");
const hmac = (s: string) => createHmac("sha256", RUN_SECRET).update(s).digest("base64url");

function signData(data: object) {
  const body = b64u(JSON.stringify(data));
  return `${body}.${hmac(body)}`;
}

function readSigned<X>(token: string): X | null {
  const [body, sig, extra] = token.split(".");
  if (!body || !sig || extra !== undefined) return null;
  const expected = Buffer.from(hmac(body));
  const given = Buffer.from(sig);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  try {
    return JSON.parse(Buffer.from(body, "base64url").toString("utf8")) as X;
  } catch {
    return null;
  }
}

const LEVEL_SET = new Set<Level>(["debutant", "normal", "avance"]);

export function startRun(level: Level) {
  const data: RunData = { id: randomUUID(), level, start: Date.now() };
  return { run: signData(data), startedAt: data.start };
}

/** Appelé quand l'énigme 3 est résolue : fige l'heure d'arrivée. */
export function finishRun(run: string) {
  const data = readSigned<RunData>(run);
  if (!data || !LEVEL_SET.has(data.level)) return null;
  const fin: FinishData = { ...data, end: Date.now() };
  return { finish: signData(fin), finishedAt: fin.end };
}

/**
 * Temps minimum plausible pour 21 questions et 3 énigmes (attentes comprises) : en dessous,
 * la partie a été scriptée et n'entre pas au classement.
 */
export const MIN_SECONDS: Record<Level, number> = { debutant: 120, normal: 180, avance: 240 };

export function readFinish(finish: string): FinishData | null {
  const data = readSigned<FinishData>(finish);
  if (!data || !LEVEL_SET.has(data.level) || !(data.end >= data.start)) return null;
  return data;
}

/** Score final : même formule que l'affichage du navigateur (scoreBreakdown, src/data/escape.ts). */
export function computeScore(level: Level, seconds: number, hints: number, errors: number) {
  return scoreBreakdown(level, seconds, hints, errors).total;
}

// Pseudo : 2 à 20 caractères (lettres de toutes langues, chiffres, espace, - et _), sans mots grossiers courants.
const BLOCKED = ["merde", "putain", "connard", "salope", "encule", "fuck", "shit", "bitch", "nazi", "hitler", "admin"];
export function cleanPseudo(raw: string): string | null {
  const p = raw.normalize("NFC").replace(/\s+/g, " ").trim();
  if (p.length < 2 || p.length > 20) return null;
  if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]*$/u.test(p)) return null;
  const flat = normalize(p).toLowerCase().replace(/[^a-z]/g, "");
  if (BLOCKED.some((w) => flat.includes(w))) return null;
  return p;
}
