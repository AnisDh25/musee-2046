// Outils côté navigateur du Cyber Escape Challenge : normalisation, Base64, Vigenère,
// mélange stable des choix et sauvegarde dans localStorage.
import type { CharacterId, EnigmaId, Level } from "@/data/escape";
import { awardEscapeStages } from "@/lib/memory-chips";

export const normalize = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").trim().toUpperCase();

// ——— Base64 (UTF-8, accepte aussi le Base64url et l'absence de « = »)
export function b64encode(text: string) {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  bytes.forEach((b) => (bin += String.fromCharCode(b)));
  return btoa(bin);
}
export function b64decode(input: string): string | null {
  let b64 = input.replace(/\s+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  if (!b64 || !/^[A-Za-z0-9+/]*={0,2}$/.test(b64)) return null;
  b64 = b64.replace(/=+$/, "");
  if (b64.length % 4 === 1) return null;
  b64 += "=".repeat((4 - (b64.length % 4)) % 4);
  try {
    const bin = atob(b64);
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

// ——— Hexadécimal → texte UTF-8 (accepte espaces, « 0x » et « : » comme séparateurs)
export function hexDecode(input: string): string | null {
  const hex = input.replace(/0x/gi, "").replace(/[\s:,-]+/g, "");
  if (!hex || hex.length % 2 !== 0 || !/^[0-9a-f]+$/i.test(hex)) return null;
  const bytes = Uint8Array.from(hex.match(/../g)!, (h) => parseInt(h, 16));
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

// ——— Vigenère (A–Z ; les caractères hors alphabet passent sans consommer la clé)
export function vigenereDecrypt(text: string, key: string) {
  const k = normalize(key).replace(/[^A-Z]/g, "");
  if (!k) return normalize(text);
  let i = 0;
  return normalize(text).replace(/[A-Z]/g, (c) => {
    const shift = k.charCodeAt(i++ % k.length) - 65;
    return String.fromCharCode(((c.charCodeAt(0) - 65 - shift + 26) % 26) + 65);
  });
}

// ——— Mélange stable (même ordre à chaque rendu pour une étape donnée)
export function stableShuffle<X>(items: X[], seed: number): X[] {
  const out = items.slice();
  let s = (seed * 2654435761) >>> 0;
  const rand = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// ——— Sauvegarde
export type Save = {
  v: 1;
  /** Niveau choisi au départ (null tant qu'il n'est pas choisi). */
  level: Level | null;
  character: CharacterId | null;
  /** Étapes terminées (1..24). */
  done: number[];
  /** Grandes énigmes dont le mot de passe de chapitre a été saisi. */
  gates: EnigmaId[];
  /** Indices dévoilés par grande énigme (0 à 3). */
  hints: Partial<Record<EnigmaId, number>>;
  /** Réponses trouvées, telles que saisies. */
  solved: Partial<Record<EnigmaId, string>>;
  /** Code renvoyé par la console de l'énigme 3. */
  consoleCode: string | null;
  jury: boolean;
  /** Chronomètre : départ signé par le serveur (null si le serveur n'a pas répondu). */
  run: { token: string | null; startedAt: number } | null;
  /** Arrivée signée par le serveur, à la résolution de l'énigme 3. */
  finish: { token: string | null; finishedAt: number } | null;
  /** Mauvaises réponses (étapes rapides, mots de passe de chapitre, grandes énigmes). */
  errors: number;
  /** Score publié au classement. */
  submitted: { pseudo: string; score: number; rank: number } | null;
};

const KEY = "escape2046";
const EVENT = "escape2046:change";
export const emptySave = (): Save => ({
  v: 1,
  level: null,
  character: null,
  done: [],
  gates: [],
  hints: {},
  solved: {},
  consoleCode: null,
  jury: false,
  run: null,
  finish: null,
  errors: 0,
  submitted: null,
});

let cache: Save | null = null;

export function readSave(): Save {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? "null");
    cache = raw && raw.v === 1 ? { ...emptySave(), ...raw } : emptySave();
    // Sauvegarde d'avant les niveaux : la partie en cours utilisait le contenu « Avancé ».
    if (raw && raw.v === 1 && !("level" in raw) && (raw.character || raw.done?.length)) cache!.level = "avance";
  } catch {
    cache = emptySave();
  }
  return cache!;
}

export function writeSave(next: Save | ((s: Save) => Save)) {
  const completedBefore = new Set(readSave().done);
  cache = typeof next === "function" ? next(readSave()) : next;
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {}
  awardEscapeStages(cache.done.filter((stageId) => !completedBefore.has(stageId)));
  window.dispatchEvent(new Event(EVENT));
}

export function clearSave() {
  try {
    localStorage.removeItem(KEY);
  } catch {}
  cache = emptySave();
  window.dispatchEvent(new Event(EVENT));
}

export function subscribeSave(cb: () => void) {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
}

const SERVER_SAVE = emptySave();
export const serverSave = () => SERVER_SAVE;

/** Compte une erreur (sert au score). */
export const addError = () => writeSave((s) => ({ ...s, errors: Math.min(200, (s.errors ?? 0) + 1) }));

// ——— Appel au serveur
export async function verify(
  body:
    | { kind: "answer"; enigma: EnigmaId; answer: string; run?: string }
    | { kind: "token"; token: string; level: Level }
    | { kind: "start"; level: Level }
    | { kind: "top"; level: Level }
    | {
        kind: "score";
        finish: string;
        pseudo: string;
        hints: number;
        errors: number;
        answers: Record<EnigmaId, string>;
      },
) {
  const res = await fetch("/api/escape", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// ——— Secousse en cas d'erreur (sans recréer les éléments : le focus clavier est conservé)
export function shake(el: HTMLElement | null) {
  if (!el || typeof el.animate !== "function") return;
  const reduced =
    window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    document.documentElement.classList.contains("a11y-motion");
  if (reduced) return;
  el.animate(
    [{ transform: "translateX(0)" }, { transform: "translateX(-6px)" }, { transform: "translateX(6px)" }, { transform: "translateX(0)" }],
    { duration: 300, easing: "ease" },
  );
}

/** Démarre le chronomètre (départ signé par le serveur ; sinon heure locale, hors classement). */
export async function startRun(level: Level) {
  try {
    const res = (await verify({ kind: "start", level })) as { run: string; startedAt: number };
    writeSave((s) => (s.run ? s : { ...s, run: { token: res.run, startedAt: res.startedAt } }));
  } catch {
    writeSave((s) => (s.run ? s : { ...s, run: { token: null, startedAt: Date.now() } }));
  }
}

/** « 1:05:09 » ou « 12:34 ». */
export function formatDuration(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const sec = total % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return h ? `${h}:${pad(m)}:${pad(sec)}` : `${pad(m)}:${pad(sec)}`;
}
