// Génère la feuille de prompts Gemini : docs/images-a-generer.html
// Usage : npx tsx scripts/image-prompts.ts
import { writeFileSync, existsSync } from "node:fs";
import { exhibits, salles } from "../src/data/museum";
import { stages } from "../src/data/escape";

const STYLE =
  "Editorial museum poster illustration, retro-futurist style, deep night-navy background (#0b1630) with warm moon-gold accents (#f6c945), soft cinematic lighting, subtle Tunisian zellige geometric star pattern in the background, clean composition with the main subject centered, 16:9 landscape. No text, no letters, no logos, no watermark, no real person's face.";

const SUBJECTS: Record<string, string> = {
  // Salles
  "salle-sante": "a glowing DNA double helix intertwined with a growing green plant inside a glass museum display case",
  "salle-climat": "a calm ocean wave curling around a small healthy planet Earth, with coral and leaves",
  "salle-espace": "a vintage brass telescope pointing at a spiral galaxy, a crescent moon and stars",
  "salle-ia": "a friendly abstract neural network made of golden light threads shaping a brain above an open book",
  "salle-energie": "solar panels, wind turbines and a small glowing fusion sphere on a desert horizon at dawn",
  "salle-societe": "many diverse hands holding together a glowing lantern, with books and speech bubbles shapes (no text)",
  "salle-tunisie": "the blue doors and white walls of Sidi Bou Said blending into a starry sky with a satellite and a crescent moon, Carthage columns",
  // Expositions
  "vaccin-hpv": "a single vaccine vial glowing softly, protecting a stylized flower shield",
  crispr: "golden molecular scissors cutting a glowing DNA strand",
  "arnm": "an mRNA strand ribbon flowing into a vaccine syringe, surrounded by protective light particles",
  "organes-imprimes": "a futuristic bio-printer printing a glowing translucent kidney",
  phages: "tiny geometric bacteriophage robots landing on a red bacterium, microscopic world",
  "fin-paludisme": "an African village at sunset with a mosquito net glowing like a shield, children playing safely",
  "accord-paris": "a round diplomatic table seen from above with a green leaf in the middle, many chairs",
  "couche-ozone": "Earth seen from space with a healing glowing blue atmospheric layer above Antarctica",
  "loi-restauration-nature": "a river flowing freely again through a restored green valley, a dam being removed",
  "algues-co2": "an underwater forest of giant kelp absorbing CO2 bubbles, sunlight rays",
  recifs: "divers replanting colorful coral fragments on an underwater reef",
  philae: "a small robotic lander touching down on a dark rocky comet with a dust tail",
  "ondes-gravitationnelles": "two black holes spiraling into each other, sending ripples through a grid of spacetime",
  "trou-noir": "a glowing orange ring of light around a black hole shadow",
  jwst: "a golden hexagonal-mirror space telescope unfolding in deep space",
  "vol-mars": "a spacecraft flying around the red planet Mars, Earth tiny in the distance",
  "base-lunaire": "a dome-shaped lunar base built with 3D-printed regolith at the Moon's south pole, Earth rising",
  smartphone: "a glowing smartphone held in a hand, its light connecting a remote mountain village to the world",
  alphago: "a Go game board with black and white stones, one golden stone glowing as the decisive move",
  alphafold: "a colorful folded protein 3D structure floating like a sculpture in a museum",
  "ia-conversationnelle": "speech bubble shapes made of light flowing between a person silhouette and a friendly abstract AI orb (no text)",
  "ia-frugale": "a simple phone powered by a tiny solar panel, showing a friendly AI tutor glow, in a rural classroom",
  "solaire-pas-cher": "vast fields of solar panels in the Sahara desert at golden hour",
  fusion: "192 laser beams converging on a tiny glowing fuel capsule inside a spherical chamber",
  "renouvelables-charbon": "a coal power plant chimney turning into a wind turbine, symbolic transition",
  "batterie-sel": "a futuristic battery made of sea-salt crystals glowing blue next to the sea",
  "centrale-fusion": "a futuristic tokamak fusion power plant glowing at night connected to city lights",
  microcredit: "a woman entrepreneur's hands receiving a small glowing seed coin that grows into a market stall",
  "open-source": "a giant open book whose pages turn into code blocks and puzzle pieces shared by many hands",
  accessibilite: "a universal accessibility symbol made of light opening a door to a digital world",
  "semaine-4-jours": "a calendar with three free days blooming into family, music and gardening scenes (no text)",
  "langues-sauvees": "an elder and a child sharing glowing ancient Amazigh-inspired symbols floating between them",
  "quartet-nobel": "four hands joining around a white dove and an olive branch, Tunisian flag colors subtly",
  "constitution-2014": "an open book with a glowing seal under the arches of a Tunisian assembly hall",
  "challenge-one": "a small cubesat satellite orbiting Earth above the Mediterranean and Tunisia",
  "loi-anti-discrimination": "many hands of different skin tones forming a circle around a balance scale",
  "ecole-kairouan": "students coding on laptops in a courtyard inspired by the Great Mosque of Kairouan architecture, at night",
  "oasis-tozeur": "a palm grove oasis in Tozeur with smart drip irrigation sensors glowing, desert dunes",
  "dessalement-carthage": "a solar-powered desalination plant on the coast near Carthage ruins, clear water",
  "tunisat-2045": "a constellation of small satellites forming a crescent above North Africa at night",
};

// Cyber Escape Challenge : photos-souvenirs des 24 étapes (niveaux Normal et Avancé) + fond de la page du jeu.
const ESCAPE_STYLE =
  "Photorealistic travel photograph of Tunisia, wide 16:9 landscape, golden hour or blue hour light, rich warm colors with a hint of deep night-blue sky and moon-gold highlights, sharp detail, natural composition. No text, no letters, no logos, no watermark, no recognizable faces (people only as small distant silhouettes, if any).";

const ESCAPE_SUBJECTS: Record<string, string> = {
  "page-escape": "the inside of an old museum archive room at night in Tunis: tall wooden shelves of manuscripts and boxes, a brass lamp, an arched window with Tunisian blue shutters, dust in a beam of moonlight",
  tataouine: "the multi-storey ksar granaries (ghorfas) of Ksar Ouled Soltane near Tataouine, earthen vaulted rooms stacked around a courtyard",
  medenine: "the island of Djerba: a white-domed traditional menzel house and palm trees by the turquoise sea",
  gabes: "the maritime oasis of Gabes where a dense palm grove meets the Mediterranean shore",
  kebili: "the golden Sahara dunes at Douz with a camel caravan as small silhouettes at sunset",
  tozeur: "the palm grove oasis of Tozeur with traditional yellow-brick architecture and geometric brick patterns",
  gafsa: "the ancient Roman pools of Gafsa, clear green water in stone basins surrounded by old walls",
  "sidi-bouzid": "endless rows of olive trees in the plains of Sidi Bouzid under a vast sky",
  sfax: "the walled medina of Sfax with its crenellated ramparts and a busy gate at dusk",
  mahdia: "the Skifa Kahla, the massive dark stone gate of the old city of Mahdia",
  monastir: "the Ribat of Monastir, a sand-colored fortress with a round watchtower by the sea",
  sousse: "the white medina of Sousse with the ribat tower and the Great Mosque walls",
  kairouan: "the courtyard and square minaret of the Great Mosque of Kairouan, marble paving, arcades",
  kasserine: "the Roman temples (Capitol) of Sbeitla, three temples facing a forum",
  siliana: "the Roman ruins of Makthar (Mactaris) on a green plateau, triumphal arch and columns",
  "le-kef": "the Kasbah fortress of Le Kef perched on a rocky hill above the town",
  jendouba: "the underground Roman villas of Bulla Regia with intact floor mosaics seen from above",
  beja: "the Roman Capitol and theater of Dougga on a hillside of olive trees",
  zaghouan: "the Roman Temple of Waters (Nymphaeum) of Zaghouan with its semicircular colonnade under the mountain",
  nabeul: "colorful hand-painted Nabeul pottery and ceramics displayed in a sunlit workshop",
  "ben-arous": "the twin-peaked Boukornine mountain overlooking the Gulf of Tunis",
  tunis: "the Zitouna Mosque minaret rising above the covered souks of the medina of Tunis",
  manouba: "an old Beylical palace with arcades and a garden of roses in La Manouba",
  ariana: "a garden full of blooming pink roses of Ariana, with a white Tunisian house in the background",
  bizerte: "the Old Port of Bizerte with colorful fishing boats, the kasbah walls and reflections in the water",
};

const escapeItems = [
  { file: "page-escape", label: "Cyber Escape — fond de la page", key: "page-escape" },
  ...stages.map((st) => ({
    file: `escape-${st.slug}`,
    label: `Cyber Escape — étape ${st.id} · ${st.governorate.fr} (${st.place.fr})`,
    key: st.slug,
  })),
];
for (const i of escapeItems) {
  if (!ESCAPE_SUBJECTS[i.key]) {
    console.error("Sujet manquant (Cyber Escape) :", i.key);
    process.exit(1);
  }
}

const items = [
  ...salles.map((s) => ({ file: `salle-${s.slug}`, label: `Salle — ${s.nom.fr}`, key: `salle-${s.slug}` })),
  ...exhibits
    .slice()
    .sort((a, b) => a.annee - b.annee)
    .map((e) => ({ file: e.id, label: `${e.annee} — ${e.titre.fr}`, key: e.id })),
];

const missing = items.filter((i) => !SUBJECTS[i.key]).map((i) => i.key);
const all = [
  ...items.map((i) => ({ ...i, prompt: `${SUBJECTS[i.key]}. ${STYLE}` })),
  ...escapeItems.map((i) => ({ ...i, prompt: `${ESCAPE_SUBJECTS[i.key]}. ${ESCAPE_STYLE}` })),
];
if (missing.length) {
  console.error("Sujets manquants :", missing.join(", "));
  process.exit(1);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const rows = all
  .map((i, n) => {
    const prompt = i.prompt;
    // Fait : image déposée (png/jpg) ou déjà optimisée (opt/*.webp).
    const done = ["png", "jpg", "jpeg", "webp"].some((x) => existsSync(`public/images/${i.file}.${x}`)) || existsSync(`public/images/opt/${i.file}.webp`);
    return `<li class="${done ? "done" : ""}">
  <div class="head"><span class="n">${n + 1}</span><strong>${esc(i.label)}</strong>
  <code>public/images/${i.file}.png</code>${done ? '<span class="ok">✓ fait</span>' : ""}</div>
  <textarea readonly rows="3">${esc(prompt)}</textarea>
  <div class="actions"><button data-p="${esc(prompt)}">📋 Copier le prompt</button>
  <button class="name" data-p="${i.file}">📄 Copier le nom de fichier</button></div>
</li>`;
  })
  .join("\n");

const html = `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Images à générer — Musée 2046</title>
<style>
:root{color-scheme:dark}body{margin:0;background:#0b1630;color:#f4ead5;font:16px/1.5 system-ui,sans-serif}
main{max-width:900px;margin:auto;padding:24px 16px}h1{color:#f6c945;margin:0 0 8px}
ol{list-style:none;padding:0;display:grid;gap:14px}li{background:#13224a;border:1px solid #ffffff22;border-radius:16px;padding:14px}
li.done{opacity:.55}.head{display:flex;flex-wrap:wrap;gap:10px;align-items:center}.n{background:#f6c945;color:#0b1630;border-radius:99px;padding:0 9px;font-weight:700}
code{background:#0b1630;padding:2px 8px;border-radius:8px;color:#9fc4ff}.ok{color:#5be3a4;font-weight:700}
textarea{width:100%;box-sizing:border-box;margin-top:10px;background:#0b1630;color:#f4ead5;border:1px solid #ffffff22;border-radius:10px;padding:8px;font:13px/1.4 monospace}
.actions{display:flex;gap:8px;margin-top:8px}button{background:#f6c945;color:#0b1630;border:0;border-radius:99px;padding:8px 14px;font-weight:700;cursor:pointer}
button.name{background:transparent;color:#f6c945;border:1px solid #f6c945}button.copied{background:#5be3a4}
.steps{background:#13224a;border-radius:16px;padding:12px 20px}a{color:#f6c945}
</style></head><body><main>
<h1>Images à générer (${all.length})</h1>
<div class="steps"><ol style="list-style:decimal;display:block;padding-left:18px">
<li>Ouvrez <a href="https://gemini.google.com/" target="_blank" rel="noopener">Gemini</a> dans un autre onglet.</li>
<li>Cliquez « Copier le prompt », collez-le dans Gemini (<kbd>Ctrl+V</kbd>), envoyez.</li>
<li>Choisissez l'image, téléchargez-la, puis renommez-la avec le nom indiqué et placez-la dans <code>musee-2046/public/images/</code>.</li>
<li>Prévenez Claude : il optimise les images et les ajoute au site.</li></ol></div>
<ol>${rows}</ol></main>
<script>
document.querySelectorAll("button[data-p]").forEach(b=>b.addEventListener("click",async()=>{
try{await navigator.clipboard.writeText(b.dataset.p)}catch{const t=b.closest("li").querySelector("textarea");t.select();document.execCommand("copy")}
const o=b.textContent;b.textContent="✓ Copié";b.classList.add("copied");setTimeout(()=>{b.textContent=o;b.classList.remove("copied")},1500)}));
</script></body></html>`;

writeFileSync("docs/images-a-generer.html", html);
console.log(`✓ docs/images-a-generer.html (${all.length} prompts, dont ${escapeItems.length} pour le Cyber Escape)`);
