-- Musée 2046 — signer le livre d'or et acheter en boutique exigent désormais un compte.
-- Les écritures passent uniquement par le serveur (clé service role) après vérification de la session :
-- on retire les droits d'écriture directs de la clé publique. La lecture publique du livre d'or est inchangée.

drop policy if exists "signature publique" on public.livre_or;
drop policy if exists "achat anonyme" on public.boutique_achats;

-- Fonction utilisée uniquement par l'ancien parcours d'achat anonyme.
revoke execute on function public.boutique_achats_de(uuid) from anon, authenticated;
