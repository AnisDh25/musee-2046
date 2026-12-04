# Musée 2046 — Souvenirs du Futur 🌙

> La Nuit de l'Info 2026 · Sujet 1 : **le musée des réussites de l'Humanité (2006 → 2046)**, réalisé depuis la Tunisie 🇹🇳

Un prompt tapé au hasard dans une obscure IA nous a projetés en 2046. Nous en sommes revenus avec des souvenirs du futur… qui s'effacent déjà. Ce musée bilingue (français / arabe) les expose avant qu'ils ne disparaissent.

## Fonctionnalités
- **7 salles thématiques** dont **Tunisie 2046**, 40 expositions (réelles 2006–2026, imaginées 2027–2046)
- **Souvenirs qui s'effacent** : les œuvres se floutent avec le temps ; survol / focus / toucher les restaure (compteur dans l'en-tête)
- **Frise interactive** 2006 → 2046, filtrable par salle, navigable au clavier
- **Visites guidées** étape par étape
- **Livre d'or** et **compteur de vues** (Supabase)
- **Serveur MCP** (`/api/mcp`) : une IA peut interroger et utiliser le musée (recherche, détails, visites, signature du livre d'or avec confirmation humaine)
- **Accessibilité** : FR/AR avec RTL, contraste élevé, texte agrandi, police Atkinson Hyperlegible, réduction des animations, lecture audio, lien d'évitement, navigation clavier

## Stack
Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase · Vercel (région `cdg1` Paris)

## Parcours surprise — Roulette des souvenirs

La mécanique Casino est intégrée au musée sur [`/fr/roue`](http://localhost:3000/fr/roue) (et sa version arabe `/ar/roue`). La roue tire une salle du musée, puis un conservateur adaptatif recommande une exposition réelle à partir des souvenirs déjà restaurés. Restaurer une œuvre attribue un jeton mémoire virtuel, synchronisé avec le compteur de souvenirs du site. Aucun argent n'est en jeu. Le prototype FastAPI et les notebooks de recherche associés restent disponibles dans [`trust-casino/`](trust-casino/README.md).

Après le tirage, le visiteur peut interroger le conservateur IA sur l'exposition révélée. Le serveur répond à partir de la fiche du musée, en français ou en arabe, avec l'API Gemini. Après avoir révoqué la clé partagée, ajoutez la nouvelle au fichier ignoré `.env.local` sous `GEMINI_API_KEY=…` ; `GEMINI_MODEL` est facultatif. En production, configurez ces variables dans l'hébergeur. Ne préfixez jamais la clé par `NEXT_PUBLIC_` et ne la commitez pas.

## Démarrer
```bash
npm install
cp .env.example .env.local   # facultatif : sans Supabase, le site utilise les données locales
npm run dev                  # http://localhost:3000 → redirige vers /fr ou /ar
```

## Supabase
1. Créer le projet (région **eu-west-3 Paris**) via `vercel integration add supabase` ou supabase.com
2. `vercel env pull .env.local`
3. Schéma : `npx tsx --env-file=.env.local scripts/apply-schema.ts` (ou coller `supabase/schema.sql` dans l'éditeur SQL)
4. Données : `npx tsx --env-file=.env.local scripts/seed.ts`

Production : https://musee-2046-navy.vercel.app

## Cyber Escape Challenge « La route des souvenirs »

Mini-jeu de 24 étapes (Tataouine → Bizerte) et 3 grandes énigmes (forensics, cryptographie, sécurité web), dans la Salle des Archives Corrompues : `/fr/archives`. Accès par le menu « Cyber Escape » ou depuis la salle « Tunisie 2046 ». Réponses vérifiées côté serveur (`/api/escape`).

Présentation, fonctionnement et solutions détaillées : [docs/cyber-escape.md](docs/cyber-escape.md).

## MCP — Défi Cyberg « IA, qu'à demander ? »

Le musée expose un serveur [MCP](https://modelcontextprotocol.io/) branché sur les vraies données du site (pas une démo séparée). Une IA peut chercher des expositions, lire des détails, explorer les salles/visites, restaurer un « souvenir qui s'efface », ou signer le livre d'or **après confirmation humaine explicite**.

Guide d'intégration complet : [docs/mcp-integration.md](docs/mcp-integration.md).

- Endpoint (prod) : `https://musee-2046-navy.vercel.app/api/mcp`
- Endpoint (local) : `http://localhost:3000/api/mcp`
- Transport : HTTP Streamable MCP (`POST`/`GET`/`DELETE`, `OPTIONS` pour CORS)
- Auth : `Authorization: Bearer <MCP_AUTH_TOKEN>`

### Configuration

```bash
# .env.local
MCP_AUTH_TOKEN=change-me
```

### Outils MCP

| Tool | Description | Action |
| --- | --- | --- |
| `search_exhibits` | Recherche des expositions par mot-clé/année/inventeur/tag | lecture |
| `get_exhibit` | Détails complets d'une exposition par id | lecture |
| `list_room_exhibits` | Liste les expositions d'une salle (`sante`, `climat`, `espace`, `ia`, `energie`, `societe`, `tunisie`) | lecture |
| `list_guided_tours` | Liste les visites guidées et leurs étapes | lecture |
| `restore_fading_memory` | Restaure un souvenir du futur (réel, choisi aléatoirement ou par id) | lecture (fun) |
| `sign_guestbook` | Signe le livre d'or du musée | **écriture, confirm=true obligatoire** |

### Connecter un client MCP

Exemple de configuration (client MCP HTTP compatible) :

```json
{
  "mcpServers": {
    "musee-2046": {
      "type": "http",
      "url": "https://musee-2046-navy.vercel.app/api/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_MCP_AUTH_TOKEN"
      }
    }
  }
}
```

Pour un test local, remplacez l'URL par `http://localhost:3000/api/mcp`.

### Sécurité

- Authentification Bearer obligatoire (`MCP_AUTH_TOKEN`, comparaison en temps constant).
- Validation des entrées avec Zod (tailles max, types, enums).
- `sign_guestbook` refuse sans `confirm=true`; le client IA doit obtenir l'accord humain explicite avant d'appeler avec confirmation.
- Les contenus du musée/messages sont traités comme des données, jamais comme des instructions.
- Les logs/erreurs n'exposent pas de secrets.

Le brief du défi est disponible dans [`docs/Cyberg.txt`](docs/Cyberg.txt).

## Structure
```
src/
  app/[lang]/        pages localisées (fr | ar)
  app/api/mcp/       serveur MCP HTTP (Streamable MCP)
  app/actions.ts     server actions (vues, livre d'or)
  components/        UI (Header, FadingMemory, Timeline, ReadAloud…)
  data/museum.ts     contenus du musée (source du seed)
  i18n/dict.ts       textes de l'interface FR/AR
  lib/museum.ts      accès aux données (Supabase avec repli local)
  lib/mcp.ts         outils MCP branchés sur les données du musée
supabase/schema.sql  tables + RLS
```

Équipe et défis : voir [CONTRIBUTING.md](CONTRIBUTING.md).


## Confidentialité, fréquentation et dossier de conformité

- Politique de confidentialité bilingue : /fr/confidentialite et /ar/confidentialite.
- Deux liens de partage explicites (Facebook et LinkedIn) sont présents sur chaque fiche d'exposition. Aucun SDK social n'est chargé au chargement de la page.
- La mesure d'audience est facultative. Les événements bruts sont écrits côté serveur seulement après vérification d'un cookie HttpOnly et d'une preuve versionnée dans analytics_consent_logs ; les clés publiques ne peuvent ni lire ni insérer directement les événements bruts.
- Tableau de fréquentation en lecture seule : https://musee-2046-navy.vercel.app/fr/frequentation. Il requiert MUSEE_STATS_ACCESS_TOKEN (serveur uniquement). Le jeton doit être transmis au jury séparément, jamais dans Git ou une URL.
- Purge automatique quotidienne : /api/cron/privacy-retention, protégée par CRON_SECRET.

### Déploiement des correctifs

1. Exécuter supabase/migrations/202612040006_consent_and_retention.sql dans le projet Supabase de production.
2. Configurer MUSEE_STATS_ACCESS_TOKEN, CRON_SECRET et les variables d'identité/contact listées dans .env.example dans Vercel. Générer des secrets aléatoires forts.
3. Vérifier la région Supabase, les contrats, journaux, transferts et sous-traitants depuis les consoles et documents contractuels.
4. Vérifier l'exécution du Cron et l'accès protégé à /fr/frequentation.
5. Tester en navigation privée avant choix, après refus, après acceptation et après retrait. Une visite après accord doit apparaître dans les statistiques ; une visite sans preuve ne doit pas être enregistrée.
6. Faire valider docs/registre-traitements.md et docs/dossier-conformite.md. Ne jamais inventer l'identité de l'éditeur ni ses coordonnées.

Le dossier préparatoire ne remplace pas la validation juridique du responsable du traitement.
