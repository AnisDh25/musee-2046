"use client";

import { useState, type FormEvent } from "react";

type Stats = {
  totalViews: number;
  topViews: { exhibit_id: string; total: number }[];
  lastView: { exhibit_id: string; created_at: string } | null;
};

export function StatsDashboard({ lang }: { lang: "fr" | "ar" }) {
  const ar = lang === "ar";
  const [token, setToken] = useState("");
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const labels = ar
    ? { title:"إحصائيات الزيارات", description:"وصول للقراءة فقط. لا يتم حفظ رمز الوصول في المتصفح.", token:"رمز وصول لجنة التحكيم", submit:"عرض الإحصائيات", loading:"جارٍ التحميل…", total:"إجمالي الزيارات المسجلة", ranking:"المعارض الأكثر مشاهدة", last:"آخر زيارة مسجلة", none:"لا توجد زيارة مسجلة بعد.", invalid:"رمز الوصول غير صحيح.", unavailable:"لوحة الإحصائيات غير مهيأة. يجب إعداد MUSEE_STATS_ACCESS_TOKEN وتطبيق ترحيل قاعدة البيانات.", failed:"تعذر تحميل الإحصائيات. تحقق من إعدادات الخادم وقاعدة البيانات.", empty:"لا توجد بيانات بعد." }
    : { title:"Statistiques de fréquentation", description:"Accès en lecture seule. Le jeton n’est pas conservé dans le navigateur.", token:"Jeton d’accès jury", submit:"Afficher les statistiques", loading:"Chargement…", total:"Total des consultations enregistrées", ranking:"Expositions les plus consultées", last:"Dernière consultation enregistrée", none:"Aucune consultation enregistrée pour le moment.", invalid:"Jeton d’accès incorrect.", unavailable:"Le tableau de bord n’est pas configuré. Définissez MUSEE_STATS_ACCESS_TOKEN et appliquez la migration de base de données.", failed:"Impossible de charger les statistiques. Vérifiez la configuration du serveur et de la base de données.", empty:"Aucune donnée pour le moment." };

  async function load(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setStats(null);
    setLoading(true);
    try {
      const response = await fetch("/api/frequentation", {
        method: "GET", cache: "no-store",
        headers: { Authorization: "Bearer " + token.trim() },
      });
      if (response.status === 401) throw new Error("unauthorized");
      if (response.status === 503) throw new Error("not-configured");
      if (!response.ok) throw new Error("failed");
      setStats((await response.json()) as Stats);
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "failed";
      setError(message === "unauthorized" ? labels.invalid : message === "not-configured" ? labels.unavailable : labels.failed);
    } finally {
      setLoading(false);
    }
  }

  const formatter = new Intl.DateTimeFormat(ar ? "ar-TN" : "fr-FR", { dateStyle: "medium", timeStyle: "short" });
  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:py-16" dir={ar ? "rtl" : "ltr"}>
      <header className="mb-8 border-b border-stone-200 pb-6">
        <p className="eyebrow text-charcoal">Musée 2046</p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-navy-900">{labels.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-charcoal/75">{labels.description}</p>
      </header>
      <form onSubmit={load} className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6">
        <label htmlFor="stats-token" className="mb-2 block text-sm font-semibold text-charcoal">{labels.token}</label>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input id="stats-token" name="token" type="password" autoComplete="off" required value={token} onChange={(event) => setToken(event.target.value)} className="min-h-11 min-w-0 flex-1 rounded-md border border-stone-300 bg-white px-3 py-2 text-charcoal focus:border-museum-blue focus:outline-2 focus:outline-museum-blue" />
          <button type="submit" disabled={loading || !token.trim()} className="min-h-11 rounded-full bg-navy-900 px-6 py-2 font-semibold text-white hover:bg-navy-700 disabled:cursor-not-allowed disabled:opacity-50">{loading ? labels.loading : labels.submit}</button>
        </div>
        {error && <p role="alert" className="mt-4 text-sm text-red-700">{error}</p>}
      </form>
      {stats && <div className="mt-8 space-y-6">
        <section className="rounded-xl border border-stone-200 bg-white p-6">
          <p className="text-sm text-grey-500">{labels.total}</p>
          <p className="mt-2 font-mono text-4xl font-semibold text-navy-900">{stats.totalViews.toLocaleString(ar ? "ar-TN" : "fr-FR")}</p>
        </section>
        <section className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-display text-2xl font-semibold text-navy-900">{labels.ranking}</h2>
          {stats.topViews.length ? <ol className="mt-4 divide-y divide-stone-200">{stats.topViews.map(row => <li key={row.exhibit_id} className="flex items-center justify-between gap-4 py-3 text-sm"><code className="break-all text-charcoal">{row.exhibit_id}</code><strong className="shrink-0 font-mono">{row.total.toLocaleString(ar ? "ar-TN" : "fr-FR")}</strong></li>)}</ol> : <p className="mt-4 text-sm text-grey-500">{labels.empty}</p>}
        </section>
        <section className="rounded-xl border border-stone-200 bg-white p-6">
          <h2 className="font-display text-xl font-semibold text-navy-900">{labels.last}</h2>
          {stats.lastView ? <p className="mt-3 text-sm text-charcoal"><code>{stats.lastView.exhibit_id}</code><span className="mx-2 text-grey-400">·</span><time dateTime={stats.lastView.created_at}>{formatter.format(new Date(stats.lastView.created_at))}</time></p> : <p className="mt-3 text-sm text-grey-500">{labels.none}</p>}
        </section>
      </div>}
    </section>
  );
}
