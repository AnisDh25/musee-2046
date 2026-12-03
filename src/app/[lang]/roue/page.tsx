import { ComingSoon } from "@/components/ComingSoon";

export default function Page({ params }: PageProps<"/[lang]/roue">) {
  return <ComingSoon params={params} title={{ fr: "La Roue des Inventions", ar: "عجلة الاختراعات" }} owner="All in sur l'expérience utilisateur (CGI)" />;
}
