/**
 * Anime le panorama de Sidi Bou Saïd (généré avec Gemini) : la mer ondule et le reflet de lune scintille.
 * Entrée : assets-src/sidi-panorama.jpg
 * Sorties : public/images/intro/sidi-sea.webp (animé, boucle), .gif (version GIF), -poster.webp (image fixe)
 * Usage : npx tsx scripts/animate-sea.ts
 */
import sharp from "sharp";
import { mkdirSync, statSync } from "node:fs";

const SRC = "assets-src/sidi-panorama.jpg";
const OUT = "public/images/intro";
const W = 1280;
const FRAMES = 20;
const DELAY = 110; // ms

async function main() {
  mkdirSync(OUT, { recursive: true });
  const { data, info } = await sharp(SRC).resize({ width: W }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const { width, height } = info;
  const ch = 3;

  // Géométrie (en fraction de l'image source 1376×768)
  const horizon = Math.round(height * 0.462);
  // côte : au-dessus de cette abscisse (à gauche) c'est la terre ; interpolation linéaire par morceaux
  const coast: [number, number][] = [
    [0.462, 0.35],
    [0.6, 0.43],
    [0.8, 0.5],
    [1.0, 0.58],
  ];
  const coastX = (y: number) => {
    const fy = y / height;
    for (let i = 0; i < coast.length - 1; i++) {
      const [y0, x0] = coast[i];
      const [y1, x1] = coast[i + 1];
      if (fy <= y1) return width * (x0 + ((fy - y0) / (y1 - y0)) * (x1 - x0));
    }
    return width * coast[coast.length - 1][1];
  };
  const moonL = width * 0.74;
  const moonR = width * 0.88;

  // phase pseudo-aléatoire (déterministe) par paire de rangées
  const phase = Array.from({ length: (height >> 1) + 1 }, (_, i) => {
    const v = Math.sin(i * 12.9898) * 43758.5453;
    return v - Math.floor(v);
  });

  const frames: Buffer[] = [];
  for (let f = 0; f < FRAMES; f++) {
    const t = f / FRAMES;
    const out = Buffer.from(data);
    for (let y = horizon + 2; y < height; y++) {
      const depth = (y - horizon) / (height - horizon); // 0 à l'horizon → 1 au premier plan
      const amp = 0.6 + depth * 3.2;
      const lambda = 5 + depth * 26;
      const dx = amp * Math.sin(2 * Math.PI * (y / lambda - t)) + 0.6 * amp * Math.sin(2 * Math.PI * (y / (lambda * 2.7) + t));
      const xStart = Math.ceil(coastX(y)) + 4;
      for (let x = xStart; x < width; x++) {
        // fondu près de la côte pour ne pas déformer la terre
        const fade = Math.min(1, (x - xStart) / 30);
        let sx = Math.round(x + dx * fade);
        if (sx < xStart) sx = xStart;
        if (sx >= width) sx = width - 1;
        const di = (y * width + x) * ch;
        const si = (y * width + sx) * ch;
        let r = data[si];
        let g = data[si + 1];
        let b = data[si + 2];
        // scintillement du reflet de lune : reflets horizontaux, phase aléatoire par rangée, bords adoucis
        if (x > moonL && x < moonR) {
          const lum = (r + g + b) / 3;
          if (lum > 90) {
            const edge = Math.min(1, (x - moonL) / 40, (moonR - x) / 40);
            const s = 1 + 0.16 * edge * Math.sin(2 * Math.PI * (t * 2 + phase[y >> 1]));
            r = Math.min(255, r * s);
            g = Math.min(255, g * s);
            b = Math.min(255, b * s);
          }
        }
        out[di] = r;
        out[di + 1] = g;
        out[di + 2] = b;
      }
    }
    frames.push(out);
  }

  const raw = { width, height: height * FRAMES, channels: ch as 3, pageHeight: height };
  const strip = Buffer.concat(frames);

  await sharp(strip, { raw })
    .webp({ quality: 62, effort: 5, loop: 0, delay: Array(FRAMES).fill(DELAY) })
    .toFile(`${OUT}/sidi-sea.webp`);
  await sharp(strip, { raw })
    .gif({ loop: 0, delay: Array(FRAMES).fill(DELAY), effort: 7, colours: 192, dither: 0.4 })
    .toFile(`${OUT}/sidi-sea.gif`);
  await sharp(data, { raw: { width, height, channels: ch as 3 } }).webp({ quality: 72 }).toFile(`${OUT}/sidi-sea-poster.webp`);

  for (const f of ["sidi-sea.webp", "sidi-sea.gif", "sidi-sea-poster.webp"]) {
    console.log(`✓ ${f} — ${Math.round(statSync(`${OUT}/${f}`).size / 1024)} Ko`);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
