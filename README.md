# Musée 2046 — Souvenirs du Futur 🌙

> La Nuit de l'Info 2026 · Sujet 1 : **le musée des réussites de l'Humanité (2006 → 2046)**, réalisé depuis la Tunisie 🇹🇳

Un prompt tapé au hasard dans une obscure IA nous a projetés en 2046. Nous en sommes revenus avec des souvenirs du futur… qui s'effacent déjà. Ce musée bilingue (français / arabe) les expose avant qu'ils ne disparaissent.

## Fonctionnalités
- **7 salles thématiques** dont **Tunisie 2046**, 24 expositions (réelles 2006–2026, imaginées 2027–2046)
- **Souvenirs qui s'effacent** : les œuvres se floutent avec le temps ; survol / focus / toucher les restaure (compteur dans l'en-tête)
- **Frise interactive** 2006 → 2046, filtrable par salle, navigable au clavier
- **Visites guidées** étape par étape
- **Livre d'or** et **compteur de vues** (Supabase)
- **Accessibilité** : FR/AR avec RTL, contraste élevé, texte agrandi, police Atkinson Hyperlegible, réduction des animations, lecture audio, lien d'évitement, navigation clavier

## Stack
Next.js 16 (App Router) · TypeScript · Tailwind CSS 4 · Supabase · Vercel (région `cdg1` Paris)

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

## Structure
```
src/
  app/[lang]/        pages localisées (fr | ar)
  app/actions.ts     server actions (vues, livre d'or)
  components/        UI (Header, FadingMemory, Timeline, ReadAloud…)
  data/museum.ts     contenus du musée (source du seed)
  i18n/dict.ts       textes de l'interface FR/AR
  lib/museum.ts      accès aux données (Supabase avec repli local)
supabase/schema.sql  tables + RLS
```

Équipe et défis : voir [CONTRIBUTING.md](CONTRIBUTING.md).
