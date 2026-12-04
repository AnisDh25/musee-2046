// Génère la feuille de prompts Gemini : docs/images-a-generer.html
// Usage : npx tsx scripts/image-prompts.ts
import { writeFileSync, existsSync } from "node:fs";
import { exhibits, salles } from "../src/data/museum";
import { stages } from "../src/data/escape";

const STYLE =
  "Photorealistic editorial photograph for a premium contemporary museum, natural soft light, real materials and textures, calm and restrained colour palette, shallow depth of field, shot on a full-frame camera with a 35mm lens, 16:9 landscape. No text, no letters, no numbers, no logos, no watermark, no identifiable real person's face, not an illustration, not 3D render, not sci-fi poster.";

// Les « souvenirs du futur » sont photographiés comme des scènes plausibles et réalistes.
const SUBJECTS: Record<string, string> = {
  // Pages
  "home-hero":
    "a whitewashed traditional entrance in Sidi Bou Said, Tunisia, with a large arched studded blue wooden door framed by carved sandstone, pink bougainvillea above, a glimpse of the Mediterranean sea and white houses on the left, bright natural Mediterranean afternoon light",
  "page-frise": "the curved horizon of planet Earth seen from orbit at dawn, thin blue atmosphere, dark space above, understated and calm",
  "page-livre-or": "an open cream-paper museum guestbook on a dark wooden desk with a fountain pen, warm window light, handwriting blurred and illegible",
  "page-escape": "a quiet museum archive room at night with tall wooden shelves of boxes and an illuminated glass display case holding an old brass lock mechanism, cool blue light, mysterious but calm",
  "page-a-propos": "contemporary Mediterranean museum architecture in Tunisia, white stone building with arches and a reflecting pool, palm trees, blue sky, golden hour",
  "tour-hasards-heureux": "two old ivory dice on a linen tablecloth photographed in still-life style, warm soft light",
  "tour-sauver-la-planete": "a young green seedling growing in rich soil inside a glass sphere on a wooden table, soft daylight",
  "tour-vers-les-etoiles": "a rocket launch at dusk seen from far away, bright exhaust plume rising into a deep blue sky with first stars",
  // Boutique
  "boutique-hero": "the interior of an elegant small museum gift shop in Tunisia with white arches, wooden shelves of ceramics, postcards and books, warm soft light",
  "boutique-mug": "a blue ceramic mug on a light stone table in a museum shop, soft daylight, product photograph",
  "boutique-tote": "a natural canvas tote bag with a small brass-coloured arch printed on it, hanging on a wooden peg against a whitewashed wall, product photograph",
  "boutique-affiche": "a large framed timeline poster leaning against a white wall in a museum shop, the poster design blurred and unreadable, soft light",
  "boutique-porte-cles": "a small enamel keyring shaped like a studded blue Tunisian door, on a linen cloth, macro product photograph",
  "boutique-carnet": "a linen-bound notebook and a brass pen on a wooden desk, soft window light, product photograph",
  "boutique-zellige": "a single hand-painted Tunisian ceramic tile with a blue and ochre star pattern on a stone surface, top view, product photograph",
  // Salles
  "salle-sante": "a modern biomedical laboratory with a microscope, pipettes and glass vials on a clean bench, blue-white natural light",
  "salle-climat": "a sea turtle swimming over a healthy coral reef in clear turquoise water, sun rays from the surface",
  "salle-espace": "planet Earth from space with city lights and the thin atmosphere at the terminator line",
  "salle-ia": "a modern data center aisle with server racks and soft blue indicator lights, realistic, calm",
  "salle-energie": "wind turbines on a hill at sunset with solar panels in the foreground, warm light",
  "salle-societe": "a bright public library reading room full of people of all ages reading and studying, faces not recognisable, warm light",
  "salle-tunisie": "the white and blue streets of Sidi Bou Said, Tunisia, with palm trees and the sea in the distance, morning light",
  // Expositions
  "vaccin-hpv": "a single glass vaccine vial and a syringe on a sterile blue tray in a clinic, macro photo",
  crispr: "a scientist's gloved hand with a micropipette loading a gel electrophoresis plate in a genetics laboratory",
  arnm: "glass vials of mRNA vaccine lined up on a production line in a pharmaceutical plant",
  "organes-imprimes": "a bioprinter in a hospital research lab printing a small translucent pink tissue structure in a petri dish",
  phages: "a scientist looking at petri dishes with bacterial cultures and clear plaques under a lamp in a microbiology lab",
  "fin-paludisme": "a rural health clinic in sub-Saharan Africa at sunset, a nurse with a cooler of vaccines, children in the background seen from behind",
  "accord-paris": "a large round conference hall with empty delegate seats and microphones after a climate summit, soft light",
  "couche-ozone": "a scientific weather balloon being launched over the snowy Antarctic ice, clear blue sky",
  "loi-restauration-nature": "a wild meandering river flowing through a restored green floodplain meadow with wildflowers",
  "algues-co2": "an underwater forest of giant kelp with sunlight rays, clear water",
  recifs: "a scuba diver attaching coral fragments to an underwater nursery frame on a reef",
  philae: "a museum display of a scale model of a small robotic space lander on a dark rocky surface, spotlight",
  "ondes-gravitationnelles": "the long concrete arm of a gravitational-wave observatory stretching across flat land at dawn",
  "trou-noir": "a large radio telescope dish pointed at the night sky over a high desert with the Milky Way",
  jwst: "a gold hexagonal telescope mirror segment in a clean room, technicians in white suits blurred in background",
  "vol-mars": "the red rocky surface of Mars at sunset with a distant crewed lander, realistic NASA-style photograph",
  "base-lunaire": "a habitat dome on the grey lunar surface with the Earth rising over the horizon, realistic photograph",
  smartphone: "a hand holding a smartphone on a mountain village terrace with mountains behind, screen glow, early evening",
  alphago: "a wooden Go board with black and white stones mid-game, close-up, soft daylight",
  alphafold: "a physical 3D-printed protein structure model on a museum plinth under a spotlight",
  "ia-conversationnelle": "a person seen from behind typing on a laptop at a cafe table, screen blurred, warm afternoon light",
  "ia-frugale": "a rural classroom in North Africa with a small solar panel on the window and students using tablets, seen from behind",
  "solaire-pas-cher": "a vast solar farm in the Sahara desert at golden hour, rows of panels to the horizon",
  fusion: "the inside of a large laser fusion target chamber with metallic ports and cables, cool light",
  "renouvelables-charbon": "an old coal power plant chimney in the distance with modern wind turbines in the foreground",
  "batterie-sel": "salt flats with crystalline sea salt and an industrial battery container on the shore, overcast light",
  "centrale-fusion": "a large tokamak fusion reactor hall with technicians on a gantry seen from afar",
  microcredit: "a woman's hands arranging colourful spices at her small market stall in a North African souk, face not visible",
  "open-source": "many laptops on a long shared table at a hackathon, people seen from behind collaborating",
  accessibilite: "a modern building entrance with a wheelchair ramp, tactile paving and an automatic glass door, daylight",
  "semaine-4-jours": "a family picnic in a sunny park seen from behind, relaxed weekend atmosphere",
  "langues-sauvees": "an elderly woman's hands and a child's hands holding an old book with Amazigh Tifinagh-like patterns, warm light, faces not shown",
  "quartet-nobel": "a white dove resting on an olive branch in front of a Tunisian building facade, soft light",
  "constitution-2014": "the empty assembly hall of a parliament with arched windows and red seats, natural light",
  "challenge-one": "a small cubesat satellite on a clean-room workbench with engineers' gloved hands",
  "loi-anti-discrimination": "a diverse crowd seen from behind holding hands in a sunny city square, faces not visible",
  "ecole-kairouan": "students seen from behind coding on laptops in the arcaded courtyard of a traditional Tunisian building in Kairouan, evening light",
  "oasis-tozeur": "a palm grove oasis in Tozeur with drip irrigation pipes on the ground and desert dunes behind",
  "dessalement-carthage": "a modern solar-powered desalination plant on the Mediterranean coast near ancient Roman ruins",
  "tunisat-2045": "a ground station antenna in the Tunisian desert under a starry night sky with satellite trails",
};

// Cyber Escape Challenge : photos-souvenirs des 24 étapes (niveaux Normal et Avancé) + fond de la page du jeu.
const ESCAPE_STYLE =
  "Photorealistic travel photograph of Tunisia, wide 16:9 landscape, golden hour or blue hour light, rich warm colors with a hint of deep night-blue sky and moon-gold highlights, sharp detail, natural composition. No text, no letters, no logos, no watermark, no recognizable faces (people only as small distant silhouettes, if any).";

const ESCAPE_SUBJECTS: Record<string, string> = {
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

// Avatars du profil (et badges de la boutique) : médailles photographiées, format carré.
const AVATAR_STYLE =
  "Photorealistic macro product photograph of a single round enamelled brass museum medal, perfectly centred and filling most of the frame, seen straight on, deep navy blue velvet background, soft studio light with gentle highlights on the brass rim, 1:1 square format. No text, no letters, no numbers, no logos, no watermark, not an illustration, not a 3D render.";
const AVATAR_SUBJECTS: Record<string, string> = {
  explorateur: "the medal shows an engraved compass rose with a navy blue enamel background",
  climat: "the medal shows a green enamel leaf above a stylised turquoise sea wave",
  etoiles: "the medal shows a small constellation of raised brass stars joined by fine lines on dark blue enamel",
  porte: "the medal shows a studded arched blue door of Sidi Bou Said in blue enamel framed by a white arch",
  savoir: "the medal shows an open book in cream enamel with fine brass page lines",
  energie: "the medal shows a radiant sun with straight rays in warm yellow and orange enamel",
};
const avatarItems = Object.keys(AVATAR_SUBJECTS).map((k) => ({ file: `avatar-${k}`, label: `Avatar — ${k}`, key: k }));

const escapeItems = [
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
  ...["home-hero", "page-frise", "page-livre-or", "page-escape", "page-a-propos", "tour-hasards-heureux", "tour-sauver-la-planete", "tour-vers-les-etoiles", "boutique-hero", "boutique-mug", "boutique-tote", "boutique-affiche", "boutique-porte-cles", "boutique-carnet", "boutique-zellige"].map((k) => ({ file: k, label: k, key: k })),
  ...salles.map((s) => ({ file: `salle-${s.slug}`, label: `Salle — ${s.nom.fr}`, key: `salle-${s.slug}` })),
  ...exhibits
    .slice()
    .sort((a, b) => a.annee - b.annee)
    .map((e) => ({ file: e.id, label: `${e.annee} — ${e.titre.fr}`, key: e.id })),
];

const missing = items.filter((i) => !SUBJECTS[i.key]).map((i) => i.key);
if (missing.length) {
  console.error("Sujets manquants :", missing.join(", "));
  process.exit(1);
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
const all = [
  ...items.map((i) => ({ ...i, prompt: `${SUBJECTS[i.key]}. ${STYLE}` })),
  ...escapeItems.map((i) => ({ ...i, prompt: `${ESCAPE_SUBJECTS[i.key]}. ${ESCAPE_STYLE}` })),
  ...avatarItems.map((i) => ({ ...i, prompt: `${AVATAR_SUBJECTS[i.key]}. ${AVATAR_STYLE}` })),
];
const rows = all
  .map((i, n) => {
    const prompt = i.prompt;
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
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(items.map((i) => [i.file, `${SUBJECTS[i.key]}. ${STYLE}`])));
console.log(`✓ docs/images-a-generer.html (${all.length} prompts, dont ${escapeItems.length} pour le Cyber Escape)`);
