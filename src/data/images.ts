// Généré par scripts/optimize-images.ts — ne pas modifier à la main.
export const imageIds = new Set<string>([]);

export const imageFor = (id: string) => (imageIds.has(id) ? `/images/opt/${id}.webp` : null);
