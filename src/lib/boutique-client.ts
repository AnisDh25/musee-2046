// Côté navigateur de la Boutique des souvenirs : identifiant anonyme du visiteur,
// cache local des achats et fabrication des cartes postales.
import type { Achat } from "@/app/boutique-actions";

const VISITOR_KEY = "musee2046-visitor";
const ACHATS_KEY = "musee2046-boutique";
const NAME_KEY = "musee2046-certificat-nom";
const EVENT = "musee2046:boutique";

/** Identifiant aléatoire, sans aucune donnée personnelle. */
export function getVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export const EMPTY_ACHATS = "[]";

export function getAchatsSnapshot() {
  try {
    return localStorage.getItem(ACHATS_KEY) ?? EMPTY_ACHATS;
  } catch {
    return EMPTY_ACHATS;
  }
}

export function parseAchats(snapshot: string): Achat[] {
  try {
    const v = JSON.parse(snapshot) as unknown;
    if (!Array.isArray(v)) return [];
    return v.filter(
      (a): a is Achat => !!a && typeof a.itemId === "string" && Number.isInteger(a.cost) && a.cost > 0,
    );
  } catch {
    return [];
  }
}

export function saveAchats(achats: Achat[]) {
  try {
    localStorage.setItem(ACHATS_KEY, JSON.stringify(achats));
    window.dispatchEvent(new Event(EVENT));
  } catch {}
}

export function subscribeAchats(callback: () => void) {
  const onStorage = (e: StorageEvent) => {
    if (e.key === ACHATS_KEY || e.key === null) callback();
  };
  window.addEventListener(EVENT, callback);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener(EVENT, callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function getCertificateName() {
  try {
    return localStorage.getItem(NAME_KEY) ?? "";
  } catch {
    return "";
  }
}

export function setCertificateName(name: string) {
  try {
    localStorage.setItem(NAME_KEY, name.slice(0, 40));
  } catch {}
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/** Dessine une carte postale 1600×1000 (photo, bordure crème, légende) et la télécharge. */
export async function downloadPostcard(photo: string, caption: string, filename: string, rtl: boolean) {
  const img = await loadImage(photo);
  const W = 1600, H = 1000, M = 48, CAPTION = 150;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  g.fillStyle = "#faf9f6";
  g.fillRect(0, 0, W, H);
  // Photo recadrée façon « object-cover »
  const bw = W - 2 * M, bh = H - 2 * M - CAPTION;
  const scale = Math.max(bw / img.width, bh / img.height);
  const sw = bw / scale, sh = bh / scale;
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, M, M, bw, bh);
  const css = getComputedStyle(document.documentElement);
  const serif = css.getPropertyValue("--font-display").trim() || "Georgia, serif";
  const mono = css.getPropertyValue("--font-mono").trim() || "monospace";
  g.direction = rtl ? "rtl" : "ltr";
  g.textBaseline = "middle";
  const y = H - M - CAPTION / 2;
  g.fillStyle = "#101d2a";
  g.font = `600 56px ${serif}`;
  g.textAlign = rtl ? "right" : "left";
  g.fillText(caption, rtl ? W - M : M, y);
  g.fillStyle = "#9c8152";
  g.font = `500 26px ${mono}`;
  g.textAlign = rtl ? "left" : "right";
  g.fillText("MUSÉE 2046", rtl ? M : W - M, y);
  const url = c.toDataURL("image/png");
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
}
