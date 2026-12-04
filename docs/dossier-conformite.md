# Dossier de conformité - Musée 2046

**Document préparatoire de quatre pages maximum - 4 décembre 2026**  
**Site :** https://musee-2046-navy.vercel.app  
**Dépôt audité :** MortadhaBoufaied/musee-2046, branche main.

## 1. Présentation et périmètre

Musée 2046 est un musée numérique bilingue français/arabe. Le site comporte des pages d'exposition, des comptes pour certaines fonctions, une progression synchronisée, une boutique de jetons virtuels, un livre d'or, un classement Cyber Escape, un assistant Gemini et une mesure facultative des consultations.

Ce dossier décrit les fonctionnalités prévues par le code source. Il ne certifie ni les réglages réels des prestataires ni la conformité juridique. L'identité, le statut, l'adresse et le contact du responsable doivent être confirmés par l'équipe.

**Références à examiner :** loi organique tunisienne n° 2004-63 ; RGPD si son champ territorial s'applique (notamment articles 3, 5, 6, 13 et 30) ; règles françaises relatives aux traceurs et recommandations CNIL lorsque pertinentes.

## 2. Accès aux statistiques en lecture seule

**URL jury :** https://musee-2046-navy.vercel.app/fr/frequentation

Le tableau de bord demande un jeton Bearer dédié, stocké côté serveur dans MUSEE_STATS_ACCESS_TOKEN. Il expose le nombre total de consultations, les totaux agrégés par exposition et la dernière exposition comptabilisée. Le navigateur ne conserve pas le jeton ; l'API n'expose aucune fonction d'écriture.

Le jeton n'est volontairement pas inclus dans ce dossier ni dans Git. L'équipe doit le générer, le configurer dans Vercel, le transmettre au jury par un canal privé et le renouveler après l'évaluation. Tant que cette variable n'est pas configurée, l'accès reste fermé.

## 3. Registre et mesure d'audience

Le registre projet détaillé est conservé dans docs/registre-traitements.md. Il couvre les comptes/profils/progression, la boutique virtuelle, le livre d'or, le classement Cyber Escape, la mesure d'audience, l'assistant Gemini, les journaux d'hébergement et le partage initié par clic.

La mesure d'audience :
- est désactivée par défaut et exige une action positive ;
- affiche « Autoriser » et « Refuser » au même niveau et permet de changer le choix dans la page de confidentialité ;
- enregistre uniquement l'identifiant de l'exposition et l'horodatage dans la table vues ;
- lie la décision à une version de politique et à un identifiant aléatoire conservé dans analytics_consent_logs ; le cookie est HttpOnly ;
- vérifie côté serveur la preuve avant l'écriture d'une vue ; les clés publiques ne peuvent pas lire ni écrire les événements bruts ;
- prévoit la suppression des événements après 13 mois et des preuves après 25 mois.

**Test de preuve attendu :** en navigation privée, refuser et visiter une exposition (aucune nouvelle ligne de vue ne doit être insérée) ; effacer les données, accepter, visiter une exposition précise et vérifier que l'identifiant et son horodatage apparaissent dans les statistiques ; retirer ensuite le choix et vérifier qu'aucune nouvelle vue n'est enregistrée.

## 4. Partage social, prestataires et éléments à compléter

Deux boutons sont présents sur chaque fiche d'exposition : Facebook et LinkedIn. Ce sont des liens ouverts après clic ; aucun SDK ou widget social n'est chargé lors de l'affichage de la page. Le lien transmis est l'URL publique de la fiche, sans identifiant de compte.

Prestataires repérés dans le code : Vercel (hébergement), Supabase (authentification et base) et Google Gemini API (questions envoyées à l'assistant lorsqu'il est utilisé). La région Vercel configurée dans le dépôt est cdg1 (Paris). La région Supabase, les contrats, les journaux, les sous-traitants et les transferts doivent être vérifiés dans les consoles et documents contractuels.

**Avant remise au jury :** appliquer la migration 202612040008_consent_and_retention.sql sur Supabase ; configurer MUSEE_STATS_ACCESS_TOKEN et CRON_SECRET dans Vercel ; confirmer l'identité et le contact officiels ; exécuter les tests de consentement sur le déploiement réel ; vérifier région Supabase et contrats ; transmettre le jeton au jury séparément.

Ce document est un dossier préparatoire technique et ne remplace pas la validation juridique par le responsable du traitement.
