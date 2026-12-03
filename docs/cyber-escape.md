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

1. Choisir un personnage. La carte s'ouvre avec seulement l'étape 1 débloquée.
2. **Étape rapide** (21 étapes) : une question à 3 choix, affichés dans un ordre mélangé. Une bonne réponse restaure le souvenir (l'image floue devient nette), donne **une lettre** et débloque l'étape suivante. Après une mauvaise réponse, on peut réessayer.
3. **Grande énigme** (étapes 8, 16 et 24) : les 7 lettres du chapitre forment le **mot de passe** qui l'ouvre. On y trouve une pièce à conviction, un outil intégré, un champ de réponse et 3 indices progressifs (plus l'indice gratuit du personnage). Les indices n'empêchent jamais de continuer.
4. Les réponses ne tiennent pas compte de la casse, des accents ni des espaces au début ou à la fin.
5. **Victoire** après l'étape 24 : carte entièrement dorée, récapitulatif et fiches « Comment se protéger ».
6. **Mode jury** (bouton sur l'accueil) : il débloque directement les étapes 8, 16 et 24 et affiche le mot de passe de chaque chapitre, avec un bouton « Remplir ».

## 3. Solutions des étapes rapides

| # | Gouvernorat | Question | Bonne réponse | Lettre |
|---|---|---|---|---|
| 1 | Tataouine | Mot de passe le plus solide ? | Une longue phrase unique | M |
| 2 | Médenine | E-mail urgent qui demande le mot de passe ? | Ne pas répondre et le signaler | E |
| 3 | Gabès | MFA ? | Authentification à plusieurs facteurs | M |
| 4 | Kébili | Pourquoi les mises à jour ? | Elles corrigent des failles | O |
| 5 | Tozeur | Clé USB trouvée ? | La remettre au service informatique sans la brancher | I |
| 6 | Gafsa | Que protège HTTPS ? | Les données en transit | R |
| 7 | Sidi Bouzid | Défense contre un rançongiciel ? | Des sauvegardes déconnectées et testées | E |
| 9 | Mahdia | Base64 est… | Un encodage réversible | J |
| 10 | Monastir | César +3 : A devient… | D | A |
| 11 | Sousse | Une empreinte (hash) sert à… | Vérifier qu'une donnée n'a pas changé | S |
| 12 | Kairouan | Vigenère nécessite… | Un mot-clé | M |
| 13 | Kasserine | Les métadonnées EXIF peuvent contenir… | La date et le lieu de prise de vue | I |
| 14 | Siliana | Chiffrement symétrique | La même clé chiffre et déchiffre | N |
| 15 | Le Kef | Que stocker à la place du mot de passe ? | Une empreinte salée et lente à calculer | S |
| 17 | Béja | Qui vérifie les droits ? | Le serveur | L |
| 18 | Zaghouan | L'injection SQL vise… | La base de données | U |
| 19 | Nabeul | XSS permet d'injecter… | Un script dans une page web | M |
| 20 | Ben Arous | Un pare-feu sert à… | Filtrer le trafic réseau | I |
| 21 | Tunis | Sur un Wi-Fi public… | Éviter les opérations sensibles ou utiliser un VPN | E |
| 22 | Manouba | Moindre privilège | Donner seulement les droits nécessaires | R |
| 23 | Ariana | Le cadenas HTTPS garantit l'honnêteté ? | Non, il protège surtout la connexion | E |

Mots de passe des chapitres : **`MEMOIRE`** (étapes 1 à 7), **`JASMINS`** (9 à 15), **`LUMIERE`** (17 à 23).

## 4. Solutions des grandes énigmes

### Énigme 1 — Sfax (étape 8) — Digital Forensics
- **Ouverture** : `MEMOIRE`
- **Pièce à conviction** : la copie numérique de l'œuvre « Tunisie 2046 ». Le bouton « Inspecter le fichier » affiche ses métadonnées.
- **Résolution**
  1. `DateTimeOriginal: 2051:03:14 02:46:00` : la date est impossible, puisque le musée est en 2046. Le fichier a été falsifié (`Software: Effaceur v1`).
  2. `UserComment: T0xJVklFUg==` : les `==` à la fin signalent du **Base64**.
  3. Décodé avec l'outil intégré, il donne `OLIVIER`.
- **Réponse : `OLIVIER`** (elle sert de clé pour l'énigme 2)
- **Comment se protéger** : vérifier et nettoyer les métadonnées avant de publier, et ne jamais les prendre pour une preuve, car elles se falsifient facilement.

### Énigme 2 — Jendouba / Bulla Regia (étape 16) — Cryptographie
- **Ouverture** : `JASMINS`
- **Message intercepté** : `ZP KJUTKS OC AIYJGLQMM IJH XQMIKV`
- **Méthode** : chiffre de **Vigenère**, alphabet A–Z, clé **`OLIVIER`** (réponse de l'énigme 1). Les espaces ne consomment pas la clé.
- **Déchiffrement** : chaque lettre recule d'autant de positions que la lettre de clé correspondante (O=14, L=11, I=8, V=21, I=8, E=4, R=17, puis on recommence).
  - `Z`−`O` = `L`, `P`−`L` = `E` → `LE`
  - `KJUTKS` avec `IVIERO` → `COMPTE`
  - … texte clair complet : `LE COMPTE DU FAUSSAIRE EST MIRAGE`
- **Réponse : `MIRAGE`**
- **Comment se protéger** : le chiffre de Vigenère se casse en quelques minutes. Il faut utiliser des algorithmes modernes et éprouvés (AES, ChaCha20).

### Énigme 3 — Bizerte / Vieux Port (étape 24) — Sécurité web
- **Ouverture** : `LUMIERE`
- **Pièce à conviction** : une console du conservateur, **simulée**. Elle montre le jeton de session de `mirage` et refuse d'ouvrir le coffre (« rôle : visiteur ; rôle requis : conservateur »).
  `eyJ1dGlsaXNhdGV1ciI6Im1pcmFnZSIsInJvbGUiOiJ2aXNpdGV1ciJ9`
- **Résolution**
  1. Décoder le jeton en Base64 → `{"utilisateur":"mirage","role":"visiteur"}`. Il n'est **ni chiffré ni signé**.
  2. Remplacer `visiteur` par `conservateur`, puis réencoder :
     `eyJ1dGlsaXNhdGV1ciI6Im1pcmFnZSIsInJvbGUiOiJjb25zZXJ2YXRldXIifQ==`
  3. Présenter ce jeton à la console, qui répond `ACCÈS ACCORDÉ — code de restauration : BIZERTE-2046`.
  4. Saisir ce code comme réponse.
- La console accepte **tout JSON valide** dont `role` vaut `conservateur`, quels que soient l'ordre des clés et les espaces, en Base64 comme en Base64url.
- **Réponse : `BIZERTE-2046`**
- **Comment se protéger** : signer les jetons (JWT signé, HMAC) et toujours vérifier les droits côté serveur.

## 5. Choix techniques

| Élément | Fichier |
|---|---|
| Page | `src/app/[lang]/archives/page.tsx` |
| Jeu (écrans, carte, étapes) | `src/components/escape/EscapeGame.tsx` |
| Grandes énigmes et outils (Base64, Vigenère, console) | `src/components/escape/Enigma.tsx` |
| Carte SVG + encart « Grand Tunis » | `src/components/escape/TunisiaMap.tsx` |
| Portraits SVG originaux | `src/components/escape/Portrait.tsx` |
| Contenus FR/AR (étapes, indices, textes) | `src/data/escape.ts` |
| Outils navigateur et sauvegarde | `src/lib/escape.ts` |
| **Vérification côté serveur** | `src/lib/escape-server.ts`, `src/app/api/escape/route.ts` |

- **Les réponses des grandes énigmes ne sont jamais envoyées au navigateur.** L'API `POST /api/escape` vérifie `{kind:"answer", enigma, answer}` et `{kind:"token", token}`, et c'est elle seule qui délivre `BIZERTE-2046`. Les mots de passe de chapitre, eux, sont publics par construction (ce sont les lettres gagnées) ; le mode jury les affiche volontairement.
- Accessibilité : chaque étape a un bouton dans une liste utilisable au clavier, en plus de la carte. Les résultats sont annoncés avec `aria-live`, succès et erreur portent toujours une icône et un texte, le focus est placé sur le titre à chaque changement d'écran, et `prefers-reduced-motion` ainsi que l'option « Réduire les animations » du site sont respectés. Testé sans défilement horizontal à 360 px, en français et en arabe (RTL ; jetons et messages chiffrés en `dir="ltr"`).
- Carte : silhouette stylisée de la Tunisie dessinée par l'équipe à partir de coordonnées approximatives (aucune donnée cartographique tierce). Les portraits et l'œuvre sont des SVG originaux.
- Limite connue : les bonnes réponses des **étapes rapides** sont dans le code du navigateur, car ce sont des questions de sensibilisation et non des épreuves.
