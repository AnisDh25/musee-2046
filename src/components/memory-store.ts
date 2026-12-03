// Mémorise les souvenirs restaurés (par visiteur, dans le navigateur).
const KEY = "musee2046-restored";
export const RESTORED_EVENT = "musee2046:restored";

export function getRestored(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function markRestored(id: string) {
  const list = getRestored();
  if (list.includes(id)) return;
  list.push(id);
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {}
  window.dispatchEvent(new CustomEvent(RESTORED_EVENT, { detail: list.length }));
}
