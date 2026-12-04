"use client";

import Link from "next/link";
import { enregistrerChoixAudience } from "@/app/actions";
import { useEffect, useState } from "react";
import type { Locale } from "@/data/museum";
import {
  ANALYTICS_CONSENT_EVENT,
  readAnalyticsChoice,
  saveAnalyticsChoice,
  type AnalyticsChoice,
} from "@/lib/analytics-consent";

const labels = {
  fr: {
    title: "Mesure d’audience facultative",
    text: "Avec votre accord, nous comptons les consultations des fiches d’exposition afin d’identifier les œuvres les plus vues. Vous pouvez refuser sans limiter l’accès au musée.",
    privacy: "En savoir plus",
    accept: "Autoriser",
    reject: "Refuser",
    statusAccepted: "Vous avez autorisé la mesure d’audience.",
    statusRejected: "La mesure d’audience est désactivée.",
    statusUnset: "Vous n’avez pas encore choisi.",
    change: "Votre choix est enregistré sur cet appareil. Vous pouvez le modifier à tout moment.",
  },
  ar: {
    title: "قياس الزيارات اختياري",
    text: "بموافقتك، نحصي زيارات صفحات المعارض لمعرفة الأعمال الأكثر مشاهدة. يمكنك الرفض دون أن يؤثر ذلك على إمكانية استخدام المتحف.",
    privacy: "معرفة المزيد",
    accept: "موافقة",
    reject: "رفض",
    statusAccepted: "لقد وافقت على قياس الزيارات.",
    statusRejected: "قياس الزيارات معطّل.",
    statusUnset: "لم تختر بعد.",
    change: "يُحفظ اختيارك على هذا الجهاز ويمكنك تغييره في أي وقت.",
  },
} as const;

export function AnalyticsConsentBanner({ lang }: { lang: Locale }) {
  const t = labels[lang];
  const [choice, setChoice] = useState<AnalyticsChoice | null | undefined>(undefined);

  useEffect(() => {
    const sync = () => setChoice(readAnalyticsChoice());
    sync();
    window.addEventListener(ANALYTICS_CONSENT_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(ANALYTICS_CONSENT_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const [saving, setSaving] = useState(false);

  const choose = async (next: AnalyticsChoice) => {
    setSaving(true);
    try {
      const serverSaved = await enregistrerChoixAudience(next);
      if (!serverSaved) throw new Error("Consent preference could not be saved on the server");
      const localSaved = saveAnalyticsChoice(next);
      setChoice(localSaved ? next : "rejected");
    } catch {
      // Fail closed: a missing server proof must never enable audience measurement.
      saveAnalyticsChoice("rejected");
      setChoice("rejected");
    } finally {
      setSaving(false);
    }
  };

  if (choice !== null) return null;

  return (
    <aside
      aria-labelledby="analytics-consent-title"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-2xl rounded-xl border border-brass-500/50 bg-navy-900 p-4 text-stone-100 shadow-2xl sm:inset-x-6 sm:bottom-6 sm:p-5"
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <h2 id="analytics-consent-title" className="font-display text-xl font-semibold text-brass-400">
        {t.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-stone-200">{t.text}</p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <Link
          href={`/${lang}/confidentialite`}
          className="text-sm text-brass-300 underline underline-offset-4 hover:text-white"
        >
          {t.privacy}
        </Link>
        <span className="flex-1" />
        <button
          type="button"
          onClick={() => void choose("rejected")}
          disabled={saving}
          className="min-h-10 rounded-full border border-white/35 px-5 py-2 text-sm font-semibold hover:bg-white/10"
        >
          {t.reject}
        </button>
        <button
          type="button"
          onClick={() => void choose("accepted")}
          disabled={saving}
          className="min-h-10 rounded-full bg-brass-500 px-5 py-2 text-sm font-semibold text-navy-900 hover:bg-[#c7ad7d]"
        >
          {t.accept}
        </button>
      </div>
    </aside>
  );
}

export function AnalyticsPreferences({ lang }: { lang: Locale }) {
  const t = labels[lang];
  const [choice, setChoice] = useState<AnalyticsChoice | null | undefined>(undefined);

  useEffect(() => {
    const sync = () => setChoice(readAnalyticsChoice());
    sync();
    window.addEventListener(ANALYTICS_CONSENT_EVENT, sync);
    return () => window.removeEventListener(ANALYTICS_CONSENT_EVENT, sync);
  }, []);

  const [saving, setSaving] = useState(false);

  const choose = async (next: AnalyticsChoice) => {
    setSaving(true);
    try {
      const serverSaved = await enregistrerChoixAudience(next);
      if (!serverSaved) throw new Error("Consent preference could not be saved on the server");
      const localSaved = saveAnalyticsChoice(next);
      setChoice(localSaved ? next : "rejected");
    } catch {
      // Fail closed: a missing server proof must never enable audience measurement.
      saveAnalyticsChoice("rejected");
      setChoice("rejected");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section
      aria-labelledby="analytics-preferences-title"
      className="mt-12 rounded-xl border border-stone-300 bg-stone-100 p-5 text-charcoal sm:p-6"
      dir={lang === "ar" ? "rtl" : "ltr"}
    >
      <h2 id="analytics-preferences-title" className="font-display text-2xl font-semibold text-navy-900">
        {t.title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-charcoal/80">{t.text}</p>
      <p className="mt-3 text-sm font-semibold" role="status" aria-live="polite">
        {choice === "accepted" ? t.statusAccepted : choice === "rejected" ? t.statusRejected : t.statusUnset}
      </p>
      <p className="mt-1 text-xs text-grey-500">{t.change}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => void choose("rejected")}
          disabled={saving}
          aria-pressed={choice === "rejected"}
          className={`min-h-10 rounded-full border px-5 py-2 text-sm font-semibold ${choice === "rejected" ? "border-navy-900 bg-navy-900 text-white" : "border-stone-400 hover:bg-stone-200"}`}
        >
          {t.reject}
        </button>
        <button
          type="button"
          onClick={() => void choose("accepted")}
          disabled={saving}
          aria-pressed={choice === "accepted"}
          className={`min-h-10 rounded-full px-5 py-2 text-sm font-semibold ${choice === "accepted" ? "bg-brass-500 text-navy-900 ring-2 ring-navy-900" : "bg-brass-500 text-navy-900 hover:bg-[#c7ad7d]"}`}
        >
          {t.accept}
        </button>
      </div>
    </section>
  );
}
