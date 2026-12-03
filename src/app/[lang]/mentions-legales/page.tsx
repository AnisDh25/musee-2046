import { ComingSoon } from "@/components/ComingSoon";

// Brouillon — à compléter par le défi « Conforme by design ».
export default function Page({ params }: PageProps<"/[lang]/mentions-legales">) {
  return (
    <ComingSoon params={params} title={{ fr: "Mentions légales", ar: "البيانات القانونية" }} owner="Conforme by design">
      <div className="mt-8 rounded-3xl border border-white/10 bg-nuit-2 p-6 text-start text-sm leading-relaxed text-brume">
        <p lang="fr">
          Éditeur : équipe Musée 2046 (Tunisie), projet étudiant réalisé pour La Nuit de l&apos;Info 2026.
          Hébergement : Vercel Inc. (fonctions en région Paris, cdg1) ; base de données : Supabase (région
          eu-west-3, Paris).
        </p>
      </div>
    </ComingSoon>
  );
}
