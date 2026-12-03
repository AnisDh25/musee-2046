import { ComingSoon } from "@/components/ComingSoon";

export default function Page({ params }: PageProps<"/[lang]/archives">) {
  return <ComingSoon params={params} title={{ fr: "La Salle des Archives Corrompues", ar: "قاعة الأرشيف التالف" }} owner="Cyber Escape Challenge" />;
}
