# Registre des activités de traitement - Musée 2046

**Version :** 2.0 - 4 décembre 2026  
**Périmètre :** branche main et fonctions présentes dans le code à cette date.  
**Statut :** registre projet préparatoire. Les identités, bases légales, prestataires, lieux de traitement et formalités doivent être validés par le responsable avant de le présenter comme définitif.

## Responsable et contact

- Responsable : à renseigner via MUSEE_PUBLISHER_NAME.
- Statut / forme : MUSEE_PUBLISHER_STATUS.
- Adresse : MUSEE_PUBLISHER_ADDRESS.
- Contact droits et signalements : NEXT_PUBLIC_MUSEE_CONTACT_EMAIL.
- DPO : aucun DPO n'est identifié dans le dépôt ; confirmer si une désignation est requise.

## Activités de traitement

| Traitement | Personnes et données | Finalité et base à valider | Destinataires | Conservation prévue |
|---|---|---|---|---|
| Consultation et journaux techniques | Visiteurs ; données de requête et de sécurité potentiellement traitées par l'hébergeur (IP, user-agent, en-têtes, heure) | Délivrance du site, sécurité et diagnostic ; base à qualifier | Vercel, Supabase si concerné, personnes habilitées | Selon les contrats et réglages fournisseurs ; à relever par l'équipe |
| Comptes et authentification | Utilisateurs ; e-mail, mot de passe géré par Supabase Auth, session, TOTP éventuel | Fournir les fonctions nécessitant un compte ; base à documenter | Supabase, équipe habilitée | Jusqu'à suppression du compte ; suppression en cascade des données liées |
| Profil et progression | Utilisateurs ; nom d'affichage, avatar, rôle, souvenirs/étapes, jetons, date de mise à jour | Afficher et synchroniser profil et progression | Supabase, équipe habilitée, titulaire du compte | Jusqu'à suppression du compte |
| Boutique virtuelle | Utilisateurs ; compte, identifiant d'article, coût en jetons, date | Enregistrer les échanges de jetons sans valeur monétaire | Supabase, équipe habilitée | Jusqu'à suppression du compte |
| Livre d'or | Membres ; pseudonyme, message, compte, date, choix de publication, horodatage et version de politique | Publication volontaire ; consentement explicite à confirmer au regard du droit tunisien | Supabase, visiteurs (contenu public), équipe de modération | 12 mois maximum ; suppression en cascade si compte associé supprimé |
| Scores Cyber Escape | Participants ; pseudo, niveau, score, durée, indices, erreurs, run_id technique, date | Afficher un classement volontaire ; base à documenter | Supabase, visiteurs du classement | 12 mois maximum |
| Mesure d'audience | Visiteurs ayant accepté ; identifiant d'exposition et date/heure ; preuve séparée (ID aléatoire, choix, version, date) | Mesurer les fiches consultées ; consentement préalable | Supabase ; statistiques agrégées accessibles via accès jury protégé | Événements : 13 mois ; preuves : 25 mois |
| Assistant du conservateur | Utilisateurs de l'assistant ; question et fiche d'exposition concernée | Répondre à une question sur une exposition ; base à documenter | Google Gemini API, Vercel | Durée et usage par Google à vérifier dans ses conditions et le contrat |
| Partage social | Visiteurs qui cliquent ; URL publique et données techniques du réseau | Partager volontairement une exposition | Facebook ou LinkedIn uniquement après clic | Selon les services tiers ; aucun SDK de partage au chargement |

## Mesures de sécurité dans le code

- Authentification via Supabase Auth ; pas de mot de passe en clair dans les tables applicatives.
- Clé SUPABASE_SERVICE_ROLE_KEY réservée au serveur, jamais préfixée NEXT_PUBLIC_.
- Mesure de fréquentation conditionnée par un cookie HttpOnly versionné et une preuve serveur ; insertion brute via clé de service uniquement.
- Accès public aux événements bruts de vues révoqué ; seule la vue agrégée top_vues est publiée.
- Tableau de fréquentation protégé par MUSEE_STATS_ACCESS_TOKEN ; réponse limitée à des agrégats et une dernière consultation.
- Purge planifiée par Vercel Cron, authentifiée par CRON_SECRET.
- Fonctions d'administration utilisant comptes et TOTP selon les règles de l'application.

## Sous-traitants et transferts à vérifier

| Prestataire | Fonction | Points à confirmer |
|---|---|---|
| Vercel | Hébergement et fonctions serveur | Région réelle, adresse contractuelle, journaux, sous-traitants, support, contrat et transferts |
| Supabase | Authentification et base de données | Région réelle, contrat, journaux, sauvegardes, support, sous-traitants et transferts |
| Google | Gemini API si l'assistant est utilisé | Conditions, utilisation/conservation des requêtes, région, sous-traitants et transferts |
| Facebook / LinkedIn | Réception des partages initiés par clic | Informations et politique de chaque réseau au moment du clic |

## Actions de validation restantes

1. Renseigner l'identité, le statut, l'adresse et le contact officiel ; confirmer qui assume juridiquement l'édition et les traitements.
2. Vérifier région Supabase, contrats, sous-traitants, journaux, support et transferts ; documenter les formalités tunisiennes applicables auprès de l'INPDP.
3. Valider la base juridique de chaque activité, le régime relatif aux mineurs et l'information sur les données envoyées à Gemini.
4. Exécuter la migration 202612040008_consent_and_retention.sql ; configurer CRON_SECRET et MUSEE_STATS_ACCESS_TOKEN dans Vercel.
5. Tester dans un navigateur propre avant choix, après refus, après acceptation et après retrait ; vérifier qu'une vue n'est enregistrée qu'après accord.
6. Transmettre le jeton jury par canal privé ; ne jamais le déposer dans Git, dans une URL ou dans le PDF.
