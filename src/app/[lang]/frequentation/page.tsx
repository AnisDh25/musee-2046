import { ComingSoon } from "@/components/ComingSoon";

export default function Page({ params }: PageProps<"/[lang]/frequentation">) {
  return <ComingSoon params={params} title={{ fr: "Fréquentation du musée", ar: "إحصائيات زوّار المتحف" }} owner="Data Detective" />;
}
