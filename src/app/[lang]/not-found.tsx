import Link from "next/link";
import { getDict } from "@/i18n/dict";

export default function NotFound() {
  const t = getDict("fr");
  const ar = getDict("ar");
  return (
    <section>
      <div className="mx-auto max-w-2xl px-4 py-28 text-center sm:px-6">
        <p className="font-mono text-7xl text-brass-500" aria-hidden="true">
          404
        </p>
        <h1 className="mt-6 font-display text-4xl font-semibold">{t.notFound}</h1>
        <p className="mt-2 text-xl text-grey-500" lang="ar" dir="rtl">
          {ar.notFound}
        </p>
        <Link
          href="/"
          className="mt-10 inline-block rounded-full bg-navy-900 px-6 py-3 font-semibold text-stone-100 hover:bg-navy-700"
        >
          {t.backHome} · {ar.backHome}
        </Link>
      </div>
    </section>
  );
}
