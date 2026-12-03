import { ComingSoon } from "@/components/ComingSoon";

export default function Page({ params }: PageProps<"/[lang]/temoin">) {
  return <ComingSoon params={params} title={{ fr: "Page témoin", ar: "صفحة الشاهد" }} owner="Conforme by design" />;
}
