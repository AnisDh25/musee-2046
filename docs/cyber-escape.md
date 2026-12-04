# Cyber Escape Challenge — « La route des souvenirs »

Défi de la Nuit de l'Info 2026, intégré au **Musée 2046** dans la **Salle des Archives Corrompues**.

- Page du jeu : `/fr/archives` (et `/ar/archives` en arabe)
- Accès : lien **« Cyber Escape »** dans le menu principal, et carte en haut de la salle **« Tunisie 2046 »** (`/fr/salles/tunisie`)
- Aucun compte n'est nécessaire. La progression est enregistrée dans le navigateur (`localStorage`, clé `escape2046`).

> ⚠️ **Ce document contient toutes les solutions.**

## 1. Histoire

Les souvenirs de la salle « Tunisie 2046 » s'effacent, sabotés par un faussaire numérique, **L'Effaceur**. Le joueur traverse les **24 gouvernorats**, de Tataouine à Bizerte, pour les restaurer.

| Personnage | Style | Bonus |
|---|---|---|
| **Élissa**, fondatrice de Carthage | Calme, stratégique | 1 indice gratuit par grande énigme, centré sur les messages |
| **Hannibal**, général | Direct, tacticien | 1 indice gratuit par grande énigme, centré sur les traces |

La mission est la même pour les deux. Seuls le portrait, les dialogues et la formulation de l'indice gratuit changent.

## 2. Règles

1. **Choisir un niveau**, puis un personnage. La carte s'ouvre avec seulement l'étape 1 débloquée. Le niveau vaut pour toute la partie ; pour en changer, il faut recommencer.

   | | Débutant ★☆☆ | Normal ★★☆ | Avancé ★★★ |
   |---|---|---|---|
   | Questions | Bons réflexes | Pièges plausibles, petits calculs | Investigation, crypto et failles web réelles |
   | Choix par question | 3 | 3 (ch. 1), 4 (ch. 2 et 3) | 4 |
   | Attente après une erreur (ch. 1 / 2 / 3) | 0 / 0 / 2 s | 3 / 5 / 8 s | 5 / 8 / 12 s |
   | Grandes énigmes | 1 étape | 2 couches | Plusieurs étapes et une vraie faille |
   | Indice offert par le personnage | Oui | Oui | Non |
   | Photos-souvenirs de la Tunisie | Non (icônes) | Oui | Oui |

2. **Étape rapide** (21 étapes) : une question à choix multiples, affichés dans un ordre mélangé. Une bonne réponse restaure le souvenir (la photo ou l'icône floue devient nette), donne **une lettre** et débloque l'étape suivante. Une mauvaise réponse est barrée et ne peut pas être rejouée ; les autres choix sont bloqués pendant l'attente.
3. **Grande énigme** (étapes 8, 16 et 24) : les 7 lettres du chapitre forment le **mot de passe** qui l'ouvre. On y trouve une pièce à conviction, une boîte à outils (Base64, hexadécimal, Vigenère selon l'énigme), un champ de réponse et 3 indices progressifs. Les indices n'empêchent jamais de continuer.
4. Les lettres, les mots de passe des chapitres et les réponses finales sont **les mêmes dans les 3 niveaux**. Les réponses ne tiennent pas compte de la casse, des accents ni des espaces au début ou à la fin.
5. **Victoire** après l'étape 24 : carte entièrement dorée, récapitulatif et fiches « Comment se protéger ».
6. **Mode jury** (bouton sur l'accueil) : après le choix du niveau, il débloque directement les étapes 8, 16 et 24 et affiche le mot de passe de chaque chapitre, avec un bouton « Remplir ».

## 3. Solutions des étapes rapides

Mots de passe des chapitres, identiques dans les 3 niveaux : **`MEMOIRE`** (étapes 1 à 7), **`JASMINS`** (9 à 15), **`LUMIERE`** (17 à 23).

### Niveau Débutant

| # | Gouvernorat | Question | Bonne réponse | Lettre |
|---|---|---|---|---|
| 1 | Tataouine | Quel mot de passe est le plus solide ? | Une longue phrase unique | M |
| 2 | Médenine | Un e-mail urgent demande votre mot de passe. Que faire ? | Ne pas répondre et le signaler | E |
| 3 | Gabès | Que signifie MFA ? | Authentification à plusieurs facteurs | M |
| 4 | Kébili | Pourquoi installer les mises à jour ? | Elles corrigent des failles | O |
| 5 | Tozeur | Une clé USB trouvée par terre : que faire ? | La remettre au service informatique sans la brancher | I |
| 6 | Gafsa | Que protège le HTTPS ? | Les données en transit | R |
| 7 | Sidi Bouzid | La meilleure défense contre un rançongiciel ? | Des sauvegardes déconnectées et testées | E |
| 9 | Mahdia | Base64 est… | Un encodage réversible | J |
| 10 | Monastir | Dans le chiffre de César, avec un décalage de 3, A devient… | D | A |
| 11 | Sousse | Une empreinte (hash) sert surtout à… | Vérifier qu'une donnée n'a pas changé | S |
| 12 | Kairouan | Pour la méthode de Vigenère, il faut… | Un mot-clé | M |
| 13 | Kasserine | Les métadonnées EXIF d'une photo peuvent contenir… | La date et le lieu de prise de vue | I |
| 14 | Siliana | Chiffrement symétrique : | La même clé chiffre et déchiffre | N |
| 15 | Le Kef | Que doit stocker un site à la place d'un mot de passe en clair ? | Une empreinte salée et lente à calculer | S |
| 17 | Béja | Qui doit vérifier les droits d'un utilisateur ? | Le serveur | L |
| 18 | Zaghouan | Une injection SQL vise surtout… | La base de données | U |
| 19 | Nabeul | Une faille XSS permet d'injecter… | Un script dans une page web | M |
| 20 | Ben Arous | Un pare-feu sert à… | Filtrer le trafic réseau | I |
| 21 | Tunis | Sur un Wi-Fi public, il vaut mieux… | Éviter les opérations sensibles ou utiliser un VPN | E |
| 22 | Manouba | Le principe du moindre privilège : | Donner seulement les droits nécessaires | R |
| 23 | Ariana | Un cadenas HTTPS garantit-il qu'un site est honnête ? | Non, il protège surtout la connexion | E |

### Niveau Normal

| # | Gouvernorat | Question | Bonne réponse | Lettre |
|---|---|---|---|---|
| 1 | Tataouine | Quel mot de passe résiste le mieux à une attaque par force brute ? | Une phrase de passe de 5 mots tirés au hasard | M |
| 2 | Médenine | Un e-mail « urgent » de support@banque-tn-securite.com demande de confirmer votre compte. Quel indice trahit le mieux le phishing ? | Le domaine de l'expéditeur n'est pas celui de la banque | E |
| 3 | Gabès | Quel second facteur résiste le mieux au phishing ? | Une clé de sécurité physique (FIDO2) | M |
| 4 | Kébili | Une faille « zero-day », c'est… | Une faille exploitée avant qu'un correctif existe | O |
| 5 | Tozeur | Pourquoi une clé USB inconnue est-elle dangereuse, même sans ouvrir aucun fichier ? | Elle peut se faire passer pour un clavier et taper des commandes | I |
| 6 | Gafsa | Sur un site en HTTPS, qu'est-ce que votre fournisseur d'accès peut encore voir ? | Le nom du site visité | R |
| 7 | Sidi Bouzid | La règle de sauvegarde « 3-2-1 » signifie… | 3 copies, sur 2 supports différents, dont 1 hors site | E |
| 9 | Mahdia | « TXVzw6ll » est un texte encodé en Base64 (UTF-8). Que contient-il ? | Musée | J |
| 10 | Monastir | Chiffre de César, décalage de 3 : que donne le déchiffrement de « ULEDW » ? | RIBAT | A |
| 11 | Sousse | Deux fichiers différents produisent la même empreinte. Comment appelle-t-on ce phénomène ? | Une collision | S |
| 12 | Kairouan | Vigenère (A=0 … Z=25) : chiffrez « BAB » avec la clé « BA ». | CAC | M |
| 13 | Kasserine | Quels champs EXIF peuvent révéler le domicile d'un photographe ? | GPSLatitude / GPSLongitude | I |
| 14 | Siliana | Chiffrement asymétrique : pour envoyer un secret à Leïla, vous chiffrez avec… | La clé publique de Leïla | N |
| 15 | Le Kef | Pourquoi ajoute-t-on un « sel » unique avant de hacher un mot de passe ? | Pour que deux mots de passe identiques aient des empreintes différentes | S |
| 17 | Béja | Un formulaire vérifie l'âge du visiteur uniquement en JavaScript, dans le navigateur. Est-ce suffisant ? | Non, le serveur doit refaire la vérification | L |
| 18 | Zaghouan | Taper une apostrophe dans un champ de recherche affiche « Erreur SQL près de ''' ». Que suggère ce message ? | Une injection SQL est probablement possible | U |
| 19 | Nabeul | Un commentaire contenant une balise <script> s'exécute chez tous les visiteurs suivants. Quelle faille ? | Une faille XSS stockée | M |
| 20 | Ben Arous | Une caméra connectée garde l'identifiant d'usine « admin / admin ». Quel est le risque ? | N'importe qui peut en prendre le contrôle | I |
| 21 | Tunis | Sur un Wi-Fi public ouvert, un attaquant connecté au même réseau peut… | Intercepter le trafic qui n'est pas chiffré | E |
| 22 | Manouba | Un stagiaire doit seulement publier des articles sur le site. Quels droits lui donner ? | Uniquement la publication d'articles | R |
| 23 | Ariana | Un site de phishing affiche un cadenas HTTPS. Comment est-ce possible ? | Le cadenas protège la connexion, pas l'honnêteté du site | E |

### Niveau Avancé

| # | Gouvernorat | Question | Bonne réponse | Lettre |
|---|---|---|---|---|
| 1 | Tataouine | Un fichier « photo.jpg » commence par les octets 50 4B 03 04. Que contient-il vraiment ? | Une archive ZIP | M |
| 2 | Médenine | Pourquoi calcule-t-on l'empreinte SHA-256 d'un disque saisi avant de l'analyser ? | Pour prouver ensuite qu'il n'a pas été modifié (chaîne de preuve) | E |
| 3 | Gabès | Pour analyser un disque sans l'altérer, on utilise… | Un bloqueur d'écriture et une copie bit à bit | M |
| 4 | Kébili | Un fichier a une date de modification antérieure à sa date de création. Qu'est-ce que cela peut indiquer ? | Une copie du fichier, ou des dates falsifiées (timestomping) | O |
| 5 | Tozeur | Sur un disque dur classique, supprimer un fichier puis vider la corbeille… | Libère la place, mais les données restent souvent récupérables | I |
| 6 | Gafsa | Pourquoi copie-t-on la mémoire vive (RAM) d'une machine suspecte avant de l'éteindre ? | Elle contient processus, connexions et clés qui disparaissent à l'extinction | R |
| 7 | Sidi Bouzid | Journal d'accès : 500 échecs de connexion en 2 minutes depuis la même IP, puis un succès. Que s'est-il probablement passé ? | Une attaque par force brute qui a réussi | E |
| 9 | Mahdia | Décodez le Base64 « Q2FydGhhZ2U= ». | Carthage | J |
| 10 | Monastir | ROT13 (César, décalage 13) : déchiffrez « ZBANFGVE ». | MONASTIR | A |
| 11 | Sousse | Opération XOR bit à bit : 1010 ⊕ 0110 = ? | 1100 | S |
| 12 | Kairouan | Vigenère (A=0 … Z=25), clé « CLE », les espaces ne consomment pas la clé : chiffrez « AAA BBB ». | CLE DMF | M |
| 13 | Kasserine | Pourquoi le mode de chiffrement ECB est-il déconseillé ? | Deux blocs identiques donnent le même chiffré : des motifs restent visibles | I |
| 14 | Siliana | Quelle est la différence entre un hash et un HMAC ? | Le HMAC utilise une clé secrète : seul qui la connaît peut le produire | N |
| 15 | Le Kef | Quel algorithme choisir pour stocker des mots de passe ? | Argon2id / bcrypt | S |
| 17 | Béja | Un site cache le bouton « Supprimer » aux non-admins, mais l'API accepte la requête de n'importe qui. Quelle faille ? | Un contrôle d'accès défaillant | L |
| 18 | Zaghouan | Quelle est la défense principale contre l'injection SQL ? | Les requêtes paramétrées | U |
| 19 | Nabeul | Quel en-tête HTTP limite le plus l'impact d'une faille XSS ? | Content-Security-Policy | M |
| 20 | Ben Arous | Quel attribut empêche un script JavaScript de lire le cookie de session ? | HttpOnly | I |
| 21 | Tunis | Une attaque CSRF pousse le navigateur de la victime à… | Envoyer à son insu une requête authentifiée vers un site où elle est connectée | E |
| 22 | Manouba | Un jeton JWT signé en HS256 : que garantit sa signature ? | Que le contenu n'a pas été modifié par quelqu'un qui ignore le secret | R |
| 23 | Ariana | Un serveur télécharge l'image dont l'utilisateur fournit l'URL. Un attaquant donne l'adresse d'un service interne. Quelle faille ? | SSRF (falsification de requête côté serveur) | E |

## 4. Solutions des grandes énigmes

Réponses identiques dans les 3 niveaux : **`OLIVIER`**, **`MIRAGE`**, **`BIZERTE-2046`**. Seul le chemin pour les trouver change.

### Énigme 1 — Sfax (étape 8) — Digital Forensics — ouverture `MEMOIRE`
La pièce à conviction est la copie numérique de l'œuvre « Tunisie 2046 ». « Inspecter le fichier » affiche ses métadonnées ; chaque champ peut être copié dans la boîte à outils. Dans tous les niveaux, `DateTimeOriginal: 2051:03:14` (date impossible) et `Software: Effaceur v1` montrent la falsification.
- **Débutant** : `UserComment: T0xJVklFUg==` → Base64 → `OLIVIER`.
- **Normal** : `UserComment: Q2hlcmNoZSBhaWxsZXVycy4=` est un leurre (« Cherche ailleurs. ») ; `MakerNote: T0xJVklFUg==` → Base64 → `OLIVIER`.
- **Avancé** : même leurre ; `MakerNote: 54 30 78 4a 56 6b 6c 46 55 67 3d 3d` → hexadécimal → `T0xJVklFUg==` → Base64 → `OLIVIER`.
- **Comment se protéger** : vérifier et nettoyer les métadonnées avant de publier, et ne jamais les prendre pour une preuve.

### Énigme 2 — Jendouba / Bulla Regia (étape 16) — Cryptographie — ouverture `JASMINS`
Texte clair dans tous les niveaux : `LE COMPTE DU FAUSSAIRE EST MIRAGE` (Vigenère, alphabet A–Z, les espaces ne consomment pas la clé).
- **Débutant** : message `ZP KJUTKS OC AIYJGLQMM IJH XQMIKV`, déjà dans le déchiffreur ; clé `OLIVIER` (réponse de l'énigme 1).
- **Normal** : message `WlAgS0pVVEtTIE9DIEFJWUpHTFFNTSBJSkggWFFNSUtW` → Base64 → `ZP KJUTKS…` ; clé `OLIVIER` (note : « Le mot caché de Sfax »).
- **Avancé** : message `Q0kgS0pVQUhWIEhDIEFJRkdKRVFNTSBQR0sgUVFNSVJT` → Base64 → `CI KJUAHV HC AIFGJEQMM PGK QQMIRS` ; clé `REIVILO`, OLIVIER « reflété dans l'eau des citernes » (avec OLIVIER, on obtient un texte sans sens).
- **Réponse : `MIRAGE`**. **Comment se protéger** : Vigenère se casse en minutes et Base64 ne cache rien ; utiliser AES ou ChaCha20.

### Énigme 3 — Bizerte / Vieux Port (étape 24) — Sécurité web — ouverture `LUMIERE`
Une console **simulée** montre le jeton de session de `mirage` (rôle `visiteur`) et refuse d'ouvrir le coffre. Il faut présenter un jeton dont `role` vaut `conservateur` ; la console répond alors `ACCÈS ACCORDÉ — code de restauration : BIZERTE-2046`, à saisir comme réponse. Le serveur accepte le Base64 comme le Base64url, avec ou sans `=`.
- **Débutant** : le jeton fourni est un unique bloc Base64 qui se décode en `{"utilisateur":"mirage","role":"visiteur"}`. Remplacer le rôle par `conservateur`, puis réencoder l'objet avec Base64.
- **Normal** : le JWT est non signé (`alg: none`). Décoder son en-tête et son contenu ; remplacer le rôle par `conservateur`, réencoder le contenu et conserver l'en-tête, avec une signature vide.
- **Avancé** : jeton de démonstration HS256 public, accepté uniquement à l'identique. Changer son contenu donne « Signature invalide ». La console affiche `jwt.algorithms = ["HS256", "none"]   # TODO retirer « none » (debug)` : passer l'en-tête à `{"alg":"none","typ":"JWT"}`, le contenu à `conservateur`, et envoyer sans signature — le même jeton que la solution Normal ci-dessus. Un `alg` autre que `HS256` ou `none` est refusé. La vérification exacte du jeton est une simulation pédagogique, pas une authentification réelle.
- **Comment se protéger** : signer les jetons, imposer l'algorithme attendu côté serveur (jamais `none`), toujours vérifier la signature et les droits à chaque requête.

## 4 bis. Photos-souvenirs (Gemini)

En Normal et Avancé, chaque étape affiche une photo de son gouvernorat, floue puis nette après la bonne réponse. Les photos sont générées avec Gemini, selon la méthode de l'équipe :

1. `npx tsx scripts/image-prompts.ts` produit `docs/images-a-generer.html`. Les prompts du jeu sont les fiches « Cyber Escape » (`escape-<lieu>` pour les 24 étapes, `page-escape` pour le fond de la page).
2. Générer chaque image sur gemini.google.com, la télécharger et la déposer sous le nom indiqué dans `public/images/`.
3. `npx tsx scripts/optimize-images.ts` la convertit en WebP 1280×720 dans `public/images/opt/` et met à jour `src/data/images.ts`.

Tant qu'une photo manque, l'étape affiche son icône : le jeu fonctionne sans aucune photo.

## 4 ter. Chronomètre, score et classement

- **Chronomètre** : il démarre au départ en mission et s'arrête quand l'énigme 3 est résolue. C'est le **temps réel**, qui continue même si la page est fermée. Il s'affiche en haut de la carte et des énigmes. Le départ et l'arrivée sont **signés par le serveur** (jetons HMAC) : le temps ne peut pas être modifié dans le navigateur.
- **Score** (même formule côté serveur et dans l'affichage : `scoreBreakdown`, `src/data/escape.ts`) :

  | Élément | Points |
  |---|---|
  | Base du niveau | Débutant 1000 · Normal 2000 · Avancé 3000 |
  | Bonus de temps | `round(1500 × (1 − secondes / 3600))`, soit 0 après une heure |
  | Indice utilisé (hors indice offert par le personnage) | −50 |
  | Erreur (étape rapide, mot de passe de chapitre, grande énigme) | −20 |

  Le total ne descend pas sous 0.
- **Page de score** (écran de victoire) : détail du calcul, temps final, publication avec un pseudo (2 à 20 caractères : lettres, chiffres, espace, `-`, `_`, mots grossiers refusés), puis rang et top 10 du niveau.
- **Écran « Classement »** (bouton sur l'accueil) : top 10 de chaque niveau, en onglets. En cas d'égalité, le temps le plus court passe devant.
- **Anti-triche** (`POST /api/escape`, `kind: "score"`). Le serveur :
  - vérifie la signature de la partie ;
  - revérifie les 3 réponses ;
  - refuse une partie publiée deux fois (`run_id` unique) ;
  - refuse une partie plus rapide que le minimum plausible : 2 min en Débutant, 3 min en Normal, 4 min en Avancé.

  Le mode jury et les parties dont le chronomètre n'a pas pu être signé sont **hors classement**. **Limite connue** : le nombre d'indices et d'erreurs est déclaré par le navigateur (borné de 0 à 200).
- **Stockage** : table `escape_scores` (`supabase/schema.sql`). La lecture est publique. **Aucune insertion publique** : seul le serveur écrit, avec la clé de service. Sans Supabase configuré (développement local), le classement est gardé en mémoire tant que le serveur tourne.
- **Mise en production** :
  1. appliquer le schéma : `npx tsx --env-file=.env.local scripts/apply-schema.ts` ;
  2. dans Vercel, définir `SUPABASE_SERVICE_ROLE_KEY` (écriture des scores) et `ESCAPE_SECRET` (signature des chronomètres ; une longue chaîne aléatoire).

## 5. Choix techniques

| Élément | Fichier |
|---|---|
| Page | `src/app/[lang]/archives/page.tsx` |
| Jeu (écrans, carte, étapes) | `src/components/escape/EscapeGame.tsx` |
| Grandes énigmes et outils (Base64, Vigenère, console) | `src/components/escape/Enigma.tsx` |
| Photos-souvenirs (prompts Gemini) | `scripts/image-prompts.ts`, `scripts/optimize-images.ts`, `src/data/images.ts` |
| Carte SVG + encart « Grand Tunis » | `src/components/escape/TunisiaMap.tsx` |
| Portraits SVG originaux | `src/components/escape/Portrait.tsx` |
| Contenus FR/AR par niveau (questions, énigmes, indices, textes) | `src/data/escape.ts` |
| Outils navigateur et sauvegarde | `src/lib/escape.ts` |
| Chronomètre (affichage) | `src/components/escape/Timer.tsx` |
| Classement (Supabase ou mémoire) | `src/lib/escape-scores.ts`, `supabase/schema.sql` |
| **Vérification côté serveur** | `src/lib/escape-server.ts`, `src/app/api/escape/route.ts` |

- **Les réponses des grandes énigmes restent côté serveur.** L'API `POST /api/escape` vérifie `{kind:"answer", enigma, answer}` et `{kind:"token", token}`. Le jeton HS256 est un fixture public de démonstration ; l'acceptation de `alg: none` est une faille volontaire du jeu. Cet endpoint ne doit jamais servir à authentifier de vrais utilisateurs et ne protège aucune donnée réelle. Les mots de passe de chapitre, eux, sont publics par construction (ce sont les lettres gagnées) ; le mode jury les affiche volontairement.
- Accessibilité : chaque étape a un bouton dans une liste utilisable au clavier, en plus de la carte. Les résultats sont annoncés avec `aria-live`, succès et erreur portent toujours une icône et un texte, le focus est placé sur le titre à chaque changement d'écran, et `prefers-reduced-motion` ainsi que l'option « Réduire les animations » du site sont respectés. Testé sans défilement horizontal à 360 px, en français et en arabe (RTL ; jetons et messages chiffrés en `dir="ltr"`).
- Carte : silhouette stylisée de la Tunisie dessinée par l'équipe à partir de coordonnées approximatives (aucune donnée cartographique tierce). Les portraits et l'œuvre sont des SVG originaux.
- Limite connue : les bonnes réponses des **étapes rapides** sont dans le code du navigateur, car ce sont des questions de sensibilisation et non des épreuves.
