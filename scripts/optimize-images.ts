// Convertit public/images/*.png|jpg|jpeg|webp (téléchargées depuis Gemini) en WebP 1280px
// et régénère src/data/images.ts (liste des images disponibles).
// Usage : npx tsx scripts/optimize-images.ts
import { readdirSync, readFileSync, writeFileSync, unlinkSync, mkdirSync } from "node:fs";
import path from "node:path";
import sharp from "sharp";

const SRC = "public/images";
const OUT = "public/images/opt";
mkdirSync(OUT, { recursive: true });

async function main() {
  const files = readdirSync(SRC).filter((f) => /\.(png|jpe?g|webp)$/i.test(f));
  for (const f of files) {
    const id = path.parse(f).name.toLowerCase();
    // Lecture en mémoire : sous Windows, sharp garde sinon le fichier ouvert et empêche sa suppression.
    await sharp(readFileSync(path.join(SRC, f)))
      // Avatars : carrés 512 px ; autres images : 16:9 en 1280 px.
      .resize(id.startsWith("avatar-") ? { width: 512, height: 512, fit: "cover" } : { width: 1280, height: 720, fit: "cover" })
      .webp({ quality: 78 })
      .toFile(path.join(OUT, `${id}.webp`));
    unlinkSync(path.join(SRC, f)); // l'original n'est plus nécessaire
    console.log(`✓ ${id}.webp`);
  }
  const ids = readdirSync(OUT)
    .filter((f) => f.endsWith(".webp"))
    .map((f) => path.parse(f).name)
    .sort();
  writeFileSync(
    "src/data/images.ts",
    `// Généré par scripts/optimize-images.ts — ne pas modifier à la main.\nexport const imageIds = new Set<string>(${JSON.stringify(ids, null, 2)});\n\nexport const imageFor = (id: string) => (imageIds.has(id) ? \`/images/opt/\${id}.webp\` : null);\n`,
  );
  console.log(`✓ src/data/images.ts (${ids.length} images)`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
