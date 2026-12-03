import Link from "next/link";
import { getDict } from "@/i18n/dict";

export default function NotFound() {
  const t = getDict("fr");
  const ar = getDict("ar");
  return (
    <section className="bg-zellige">
      <div className="mx-auto max-w-2xl px-4 py-28 text-center sm:px-6">
        <p className="glitch font-display text-8xl font-bold text-lune" data-text="404" aria-hidden="true">
          404
        </p>
        <h1 className="mt-6 font-display text-3xl font-bold">{t.notFound}</h1>
        <p className="mt-2 text-xl text-brume" lang="ar" dir="rtl">
          {ar.notFound}
        </p>
        <Link
          href="/"
          className="mt-10 inline-block rounded-full bg-lune px-6 py-3 font-bold text-nuit hover:brightness-110"
        >
          {t.backHome} · {ar.backHome}
        </Link>
      </div>
    </section>
  );
}
