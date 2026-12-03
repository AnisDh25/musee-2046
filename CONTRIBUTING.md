# Contribuer (équipe Nuit de l'Info)

## Règles
1. **Une branche par défi**, créée depuis `main` : `git checkout -b defi/cgi`, `defi/conforme`, `defi/cyber-escape`, `defi/data-detective`, `defi/mcp`.
2. Petits commits, `git push` régulier, puis Pull Request vers `main`.
3. **Lire les contenus uniquement via `src/lib/museum.ts`** (`getExhibits`, `getExhibit`, `searchExhibits`, `getSalles`, `getVisites`, `getLivreOr`, `signerLivreOr`…). Ces fonctions lisent Supabase et basculent sur les données locales si besoin.
4. Toute page vit sous `src/app/[lang]/…` et doit fonctionner en **fr** et **ar** (textes dans `src/i18n/dict.ts`, propriétés CSS logiques `ms-/me-/ps-/pe-/start/end`).

## Emplacements réservés
| Défi | Où travailler |
|---|---|
| All in sur l'UX (CGI) | `src/app/[lang]/roue/page.tsx` (+ widget guide IA dans `#widget-slot` de `src/app/[lang]/layout.tsx`) |
| Cyber Escape Challenge | `src/app/[lang]/archives/page.tsx`, API dans `src/app/api/escape/` |
| Data Detective | `src/app/[lang]/frequentation/page.tsx` (tables `vues` et `livre_or` disponibles) |
| Conforme by design | `mentions-legales`, `confidentialite`, `temoin` (brouillons RGPD + loi tunisienne 2004-63 / INPDP déjà posés) |
| IA qu'à demander (MCP) | `src/app/api/mcp/[transport]/route.ts` — outils à brancher sur `src/lib/museum.ts` (ex. `signerLivreOr` comme action) |

Les routes `src/app/api/*` sont exclues de la redirection de langue (`src/proxy.ts`).

## Variables d'environnement
Voir `.env.example`. Ne jamais committer `.env.local`.
