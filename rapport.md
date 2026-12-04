# Musée 2046 — Souvenirs du Futur

**Rapport de présentation de l'application**

La Nuit de l'Info 2026 · Sujet 1 : *le musée des réussites de l'Humanité (2006 → 2046)* · Équipe tunisienne

Application en ligne : <https://musee-2046-navy.vercel.app>

Décembre 2026

---

## 1. Résumé

Musée 2046 est un musée numérique bilingue (français / arabe) qui présente quarante réussites de l'Humanité entre 2006 et 2046. Les vingt-quatre expositions datées de 2006 à 2026 racontent des faits réels ; les seize suivantes sont des « souvenirs du futur » imaginés, toujours signalés comme tels.

Le fil narratif est simple : un prompt tapé dans une IA mystérieuse nous a projetés en 2046, et nous en sommes revenus avec des souvenirs qui s'effacent déjà. Le visiteur les restaure en les regardant. L'entrée se fait par une porte de Sidi Bou Saïd, et une salle entière est consacrée à la Tunisie.

Autour de ce cœur, l'application réunit les défis relevés par l'équipe pendant la nuit : un parcours surprise (la roulette des souvenirs), un conservateur IA, un Cyber Escape Challenge à travers les 24 gouvernorats, une boutique en jetons virtuels, des comptes visiteurs avec double authentification, un espace d'administration, un outil de vérification des données (Data Detective) et un serveur MCP qui permet à une IA d'utiliser le musée.

![Accueil : la porte de Sidi Bou Saïd](docs/rapport/accueil.jpg)

## 2. Le parcours du visiteur

1. **L'entrée.** Une porte bleue de Sidi Bou Saïd s'ouvre sur le musée (« Marhba · مرحبا »). L'introduction peut être passée.
2. **Les salles.** Sept salles thématiques : Santé & Vivant, Climat & Océans, Espace & Univers, IA & Numérique, Énergie, Société & Culture, et Tunisie 2046.
3. **Les expositions.** Chaque fiche présente le titre, l'année, les inventeurs, un résumé, l'histoire et l'impact, avec une photo et une lecture audio. Un badge indique « Fait réel » ou « Souvenir du futur ».
4. **Les souvenirs qui s'effacent.** Les œuvres se floutent avec le temps ; les survoler, les toucher ou leur donner le focus clavier les restaure. Un compteur dans l'en-tête suit les souvenirs restaurés.
5. **La frise.** Une frise interactive de 2006 à 2046, filtrable par salle et par nature (réel / imaginé), navigable au clavier.
6. **Les visites guidées.** Trois parcours pas à pas : *Les hasards heureux*, *Sauver la planète*, *Vers les étoiles*.
7. **Le livre d'or.** Les visiteurs connectés y laissent un message ; les administrateurs peuvent le masquer.

![Une salle : Tunisie 2046](docs/rapport/salle.jpg)

![Une fiche d'exposition](docs/rapport/expo.jpg)

## 3. Fonctionnalités

### 3.1 Roulette des souvenirs (parcours surprise)

La roue tire une salle au hasard, puis un conservateur adaptatif recommande une exposition à partir des souvenirs déjà restaurés. Restaurer une œuvre rapporte un jeton mémoire virtuel. Aucun argent n'est en jeu.

### 3.2 Conservateur IA

Le visiteur pose une question sur une exposition ; le serveur répond en français ou en arabe à partir de la fiche, avec l'API Gemini. La clé reste côté serveur. Le conservateur sait quelle est l'année réelle et ne présente jamais un souvenir imaginé comme un fait historique (ni l'inverse).

### 3.3 Cyber Escape Challenge « La route des souvenirs »

Un jeu de 24 étapes, de Tataouine à Bizerte, chacune illustrée par une photo du gouvernorat. Il propose trois niveaux (Débutant, Normal, Avancé) et trois grandes énigmes : investigation numérique, cryptographie et sécurité web. Les réponses sont vérifiées côté serveur et ne figurent jamais dans le code envoyé au navigateur. Les scores des joueurs connectés sont enregistrés.

![Cyber Escape Challenge](docs/rapport/escape.jpg)

### 3.4 Comptes visiteurs et profil

Inscription et connexion par e-mail, réinitialisation du mot de passe, double authentification TOTP (application d'authentification). Le profil réunit l'avatar (six médailles photographiées), la progression, les messages du livre d'or, la sécurité du compte et l'accès MCP.

### 3.5 Boutique souvenirs

Les jetons gagnés au Cyber Escape et à la roulette s'échangent contre 17 articles : badges, cartes, fonds d'écran, objets symboliques et un certificat de visite imprimable. Il s'agit uniquement de jetons virtuels.

![Boutique](docs/rapport/boutique.jpg)

### 3.6 Data Detective

Cet outil répond à une question simple : *ce chiffre affiché par le musée est-il juste ?* Pour chaque résultat (réussites d'une décennie, expositions d'une salle, étapes d'une visite, classement des plus vues, compteurs de l'accueil), le parcours se fait en cinq étapes :

1. **Inspecter** la source et la règle de calcul.
2. **Détecter** les anomalies : 24 règles en 10 catégories (doublons, champs manquants, valeurs invalides, incohérences temporelles, classification, références cassées, bilinguisme, valeurs atypiques, dérive des compteurs, provenance).
3. **Simuler** la correction sans rien écrire : valeur avant, valeur après, écart.
4. **Décider** : seul un administrateur ayant validé sa double authentification peut appliquer ou reporter une correction, avec une justification obligatoire.
5. **Tracer** : chaque action va dans un journal qui ne peut qu'être complété. Une correction peut être annulée exactement.

En mode démonstration, des erreurs volontaires (étiquetées « demo ») sont ajoutées à une copie de travail ; le catalogue publié n'est jamais modifié. Une suite d'auto-test de 41 vérifications couvre les règles, les corrections et le stockage.

![Data Detective](docs/rapport/detective.jpg)

### 3.7 Serveur MCP (défi « IA, qu'à demander ? »)

Le musée expose un serveur [MCP](https://modelcontextprotocol.io/) à l'adresse `/api/mcp`, branché sur les vraies données du site. Il propose 17 outils : recherche et détail des expositions, salles, visites, classement, livre d'or, boutique, Cyber Escape (sans jamais révéler de réponse) et conservateur IA. Le seul outil qui écrit, `sign_guestbook`, exige une confirmation humaine explicite.

L'accès se fait par jeton. Un visiteur demande un jeton personnel depuis son profil en expliquant pourquoi ; un administrateur approuve la demande ; le visiteur récupère alors son jeton, affiché une seule fois. Le serveur n'en garde que l'empreinte SHA-256. Le jeton peut être régénéré ou révoqué à tout moment, et le serveur limite chaque adresse à 60 requêtes par minute.

### 3.8 Espace d'administration

Réservé aux administrateurs ayant validé leur second facteur, il comporte cinq onglets : livre d'or (masquer / afficher), expositions (édition des textes), utilisateurs (rôles, réinitialisation de la double authentification), boutique, et jetons MCP (approuver, refuser, révoquer).

## 4. Accessibilité et bilinguisme

- **Deux langues complètes**, français et arabe, avec mise en page de droite à gauche (propriétés CSS logiques) et chiffres lisibles dans les deux sens.
- **Menu d'accessibilité** : contraste élevé, texte agrandi, police Atkinson Hyperlegible, réduction des animations.
- **Lecture audio** des fiches d'exposition.
- **Navigation au clavier** partout (frise, roue, jeux), lien d'évitement, focus visible, libellés ARIA.
- Les animations respectent la préférence système « réduire les animations ».

![Accueil en arabe](docs/rapport/accueil-ar.jpg)

## 5. Architecture technique

| Couche | Choix |
| --- | --- |
| Interface | Next.js 16.5 (App Router, composants serveur), React 19, TypeScript, Tailwind CSS 4 |
| Données | Supabase : Postgres, authentification, sécurité au niveau des lignes (RLS) |
| IA | API Gemini (conservateur), côté serveur uniquement |
| Protocole IA | `@modelcontextprotocol/server` (HTTP Streamable) |
| Validation | Zod sur toutes les entrées (actions serveur, API, outils MCP) |
| Hébergement | Vercel, région Paris (`cdg1`) ; base Supabase en région Paris |

**Lecture des données.** Toutes les pages passent par `src/lib/museum.ts`, qui lit Supabase et revient sur les données locales (`src/data/museum.ts`) si la base est indisponible. Le site reste donc consultable même sans base.

**Écritures.** Elles passent par des actions serveur (livre d'or, vues, comptes, boutique, administration, jetons MCP) ou par des routes API (`/api/curator`, `/api/escape`, `/api/mcp`, `/api/verification`). La clé de service Supabase n'est jamais envoyée au navigateur.

**Tables.** `salles`, `exhibits`, `visites`, `livre_or`, `vues`, `profiles`, `progress`, `boutique_achats`, `escape_scores`, `mcp_tokens`, `verification_state`. La RLS est activée partout ; les tables sensibles (`mcp_tokens`, `verification_state`) n'ont aucune politique publique.

**Images.** Les 92 images (expositions, salles, avatars, boutique, étapes du Cyber Escape) ont été générées par IA à partir d'un cahier de prompts (`scripts/image-prompts.ts`), puis converties en WebP (1280 × 720, ou 512 × 512 pour les avatars) par `scripts/optimize-images.ts`.

## 6. Sécurité et vie privée

- **Comptes.** Mots de passe gérés par Supabase Auth ; double authentification TOTP ; l'administration exige le niveau de session `aal2`.
- **Secrets.** Clés Gemini et Supabase (service), secret du Cyber Escape et jeton MCP uniquement en variables d'environnement côté serveur.
- **Jetons MCP.** Jamais stockés en clair ; un administrateur doit approuver chaque demande.
- **Mesure d'audience facultative.** Les vues ne sont comptées qu'après accord explicite ; le refus ne limite pas l'accès au musée.
- **Données affichées.** Le livre d'or n'expose que les colonnes publiques ; les messages masqués sont filtrés par la base. Les contenus sont toujours traités comme des données, jamais comme des instructions (protection contre l'injection de prompt via MCP ou le conservateur).
- **Cadre légal.** Pages mentions légales et politique de confidentialité (RGPD et loi tunisienne 2004-63).

## 7. Qualité et vérifications

- Vérification des types (`tsc`), lint (ESLint) et build de production à chaque changement.
- Parcours de bout en bout de l'espace d'administration avec des comptes de test jetables : refus des visiteurs, double authentification exigée, modération, édition, rôles, cycle complet des jetons MCP (demande, approbation, utilisation, régénération, révocation).
- Auto-test du Data Detective : 41 vérifications sur 41.
- Après chaque déploiement : les 63 pages du plan du site et les 92 images répondent correctement en production.

## 8. Équipe et défis

Le projet a été développé à plusieurs mains, une branche par défi, puis fusionné dans `main` :

| Défi | Contribution |
| --- | --- |
| Sujet national | Musée bilingue, salles, frise, visites, souvenirs qui s'effacent, accessibilité |
| All in sur l'UX | Roulette des souvenirs et conservateur adaptatif |
| Cyber Escape Challenge | Jeu des 24 gouvernorats, trois niveaux, énigmes vérifiées côté serveur |
| Data Detective | Moteur de vérification des chiffres affichés |
| IA, qu'à demander ? | Serveur MCP, 17 outils, jetons personnels |
| Conforme by design | Consentement, mentions légales, confidentialité |

## 9. Limites et suites

- Les pages *Fréquentation* et *Page témoin* sont encore des emplacements réservés.
- En production, les corrections du Data Detective restent dans son espace de travail ; les reporter dans le catalogue publié demanderait une étape de publication distincte.
- Les explications détaillées du Data Detective sont rédigées en français, y compris dans l'interface arabe.
- Pistes : statistiques de fréquentation à partir des vues consenties, publication des corrections validées, traduction arabe des explications du moteur.
