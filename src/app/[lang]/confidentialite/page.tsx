import { ComingSoon } from "@/components/ComingSoon";

// Brouillon — à compléter par le défi « Conforme by design ».
export default function Page({ params }: PageProps<"/[lang]/confidentialite">) {
  return (
    <ComingSoon params={params} title={{ fr: "Politique de confidentialité", ar: "سياسة الخصوصية" }} owner="Conforme by design">
      <div className="mt-8 space-y-3 rounded-lg border border-stone-200 bg-white p-6 text-start text-sm leading-relaxed text-charcoal/80">
        <p lang="fr">
          Cadre applicable : Règlement général sur la protection des données (RGPD, UE 2016/679) et loi organique
          tunisienne n° 2004-63 du 27 juillet 2004 relative à la protection des données à caractère personnel
          (autorité de contrôle : INPDP).
        </p>
        <p lang="fr">
          Données traitées à ce jour : messages du livre d&apos;or (pseudo + message, publiés volontairement) et
          compteur de vues anonyme par exposition (aucune adresse IP ni cookie). Les préférences d&apos;accessibilité
          sont stockées uniquement dans votre navigateur.
        </p>
      </div>
    </ComingSoon>
  );
}
