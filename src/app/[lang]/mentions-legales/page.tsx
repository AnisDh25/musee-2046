import { ComingSoon } from "@/components/ComingSoon";

// Brouillon — à compléter par le défi « Conforme by design ».
export default function Page({ params }: PageProps<"/[lang]/mentions-legales">) {
  return (
    <ComingSoon params={params} title={{ fr: "Mentions légales", ar: "البيانات القانونية" }} owner="Conforme by design">
      <div className="mt-8 rounded-lg border border-stone-200 bg-white p-6 text-start text-sm leading-relaxed text-charcoal/80">
        <p lang="fr">
          Éditeur : équipe Musée 2046 (Tunisie), projet étudiant réalisé pour La Nuit de l&apos;Info 2026.
          Hébergement : Vercel Inc. (fonctions en région Paris, cdg1) ; base de données : Supabase (région
          eu-west-3, Paris).
        </p>
      </div>
    </ComingSoon>
  );
}
