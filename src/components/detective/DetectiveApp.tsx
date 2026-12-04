"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import type { Locale } from "@/data/museum";
import type { Dict } from "@/i18n/dict";
import { ApiError, call, type Anomaly, type History, type Inspection, type Simulation, type TargetInfo, type Value } from "./api";

type T = Dict["detective"];
type Notice = { kind: "ok" | "error"; text: string } | null;

const field =
  "w-full rounded-md border border-sand-400 bg-white px-3 py-2.5 text-charcoal placeholder:text-grey-500 focus:border-museum-blue focus:outline-none";
const btn = "rounded-full px-5 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50";
const primary = `${btn} bg-brass-500 text-navy-900 hover:bg-[#c7ad7d]`;
const secondary = `${btn} border border-navy-700 text-navy-900 hover:bg-stone-200`;

const SEV_STYLE: Record<Anomaly["severity"], string> = {
  confirmed: "bg-[#f6dcd9] text-[#8a2820]",
  potential: "bg-[#f5e6c4] text-[#6e4a00]",
  informational: "bg-stone-200 text-charcoal",
};

export function DetectiveApp({ t, lang }: { t: T; lang: Locale }) {
  const uid = useId();
  // Les explications du moteur sont en français : on les isole dans l'interface arabe.
  const eng = lang === "ar" ? ({ lang: "fr", dir: "ltr" } as const) : {};
  // Chiffres latins et sens gauche-droite : les horodatages arabes se mélangent sinon avec le texte RTL.
  const fmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "medium" });

  const [mode, setMode] = useState<"demo" | "production">("demo");
  const [targets, setTargets] = useState<TargetInfo[]>([]);
  const [targetId, setTargetId] = useState<string | null>(null);
  const [inspection, setInspection] = useState<Inspection | null>(null);
  const [anomalies, setAnomalies] = useState<Anomaly[] | null>(null);
  const [showSources, setShowSources] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [sim, setSim] = useState<Simulation | null>(null);
  const [justification, setJustification] = useState("");
  const [busy, setBusy] = useState<null | "load" | "sim" | "decide">(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [history, setHistory] = useState<History | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const token = useRef(0);

  const errText = useCallback((e: unknown) => {
    const code = e instanceof ApiError ? e.code : "INTERNAL";
    return (t.errors as Record<string, string>)[code] ?? t.errors.INTERNAL;
  }, [t]);

  const loadHistory = useCallback(async () => {
    try {
      setHistory(await call<History>("history"));
    } catch {
      /* l'historique est secondaire : on garde l'ancien */
    }
  }, []);

  const load = useCallback(async (id: string) => {
    const mine = ++token.current;
    setBusy("load");
    setTargetId(id);
    setOpenId(null);
    setSim(null);
    try {
      const insp = await call<Inspection>("inspect", { targetId: id });
      const val = await call<{ anomalies: Anomaly[] }>("validate", { targetId: id });
      if (mine !== token.current) return;
      setInspection(insp);
      setAnomalies(val.anomalies);
    } catch (e) {
      if (mine === token.current) setNotice({ kind: "error", text: errText(e) });
    } finally {
      if (mine === token.current) setBusy(null);
      void loadHistory();
    }
  }, [errText, loadHistory]);

  useEffect(() => {
    let alive = true;
    call<{ mode: "demo" | "production"; targets: TargetInfo[]; isAdmin: boolean }>("targets")
      .then((r) => {
        if (!alive) return;
        setMode(r.mode);
        setIsAdmin(r.isAdmin);
        setTargets(r.targets);
        if (r.targets[0]) void load(r.targets[0].id);
      })
      .catch((e) => alive && setNotice({ kind: "error", text: errText(e) }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const open = (a: Anomaly) => {
    setOpenId(openId === a.id ? null : a.id);
    setInput("");
    setSim(null);
    setJustification("");
    setNotice(null);
  };

  async function simulate(a: Anomaly) {
    setBusy("sim");
    setNotice(null);
    try {
      const r = await call<{ simulation: Simulation }>("simulate", { anomalyId: a.id, input: input.trim() || null });
      setSim(r.simulation);
    } catch (e) {
      setNotice({ kind: "error", text: errText(e) });
    } finally {
      setBusy(null);
      void loadHistory();
    }
  }

  async function decide(a: Anomaly, decision: "accept" | "defer") {
    if (!sim) return;
    setBusy("decide");
    setNotice(null);
    try {
      const r = await call<{ newValue: Value }>("decide", {
        anomalyId: a.id, decision, justification, fingerprint: sim.fingerprint, input: input.trim() || null,
      });
      setNotice({ kind: "ok", text: decision === "accept" ? `${t.accepted} ${r.newValue}${mode === "production" ? (lang === "ar" ? " — حُفظ التصحيح في مساحة العمل فقط." : " — correction enregistrée dans l’espace de travail uniquement.") : ""}` : t.deferred });
      if (targetId) await load(targetId);
    } catch (e) {
      setNotice({ kind: "error", text: errText(e) });
      if (e instanceof ApiError && e.code === "STALE_SIMULATION") setSim(null);
    } finally {
      setBusy(null);
    }
  }

  async function restore(decisionId: string) {
    try {
      await call("restore", { decisionId });
      setNotice({ kind: "ok", text: t.restoredDone });
      if (targetId) await load(targetId);
    } catch (e) {
      setNotice({ kind: "error", text: errText(e) });
    }
  }

  async function reset() {
    try {
      await call("reset", {});
      setNotice({ kind: "ok", text: t.resetDone });
      if (targetId) await load(targetId);
    } catch (e) {
      setNotice({ kind: "error", text: errText(e) });
    }
  }

  const label = (x: TargetInfo | Inspection["target"]) => x.label[lang];

  return (
    <div className="mx-auto max-w-[90rem] px-4 py-10 sm:px-6 lg:px-10">
      <section className="mb-6 rounded-lg border border-stone-200 bg-white p-5">
        <h2 className="font-display text-xl font-semibold">{lang === "ar" ? "مساعد مراقبة بيانات المتحف" : "Assistant de contrôle des données du musée"}</h2>
        <p className="mt-2 max-w-4xl text-sm leading-relaxed text-charcoal/80">
          {lang === "ar"
            ? "تساعدك هذه الصفحة على اكتشاف المعلومات الناقصة أو غير المتناسقة. ابدأ بالفحص الشامل، افتح كل تنبيه واقرأ سبب ظهوره، ثم جرّب التصحيح قبل اتخاذ القرار. لن تتغير البيانات إلا بعد موافقة مسؤول."
            : "Cette page vous aide à repérer les informations manquantes, incohérentes ou inhabituelles. Commencez par le contrôle global, ouvrez chaque signalement, lisez son explication, puis testez la correction. Les données ne changent qu’après validation d’un administrateur."}
        </p>
        {mode === "production" && (
          <p className="mt-3 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm leading-relaxed text-amber-900">
            {lang === "ar"
              ? "تنبيه مهم: تُحفظ التصحيحات المقبولة في مساحة عمل Data Detective على Supabase، ولا تغيّر مباشرةً كتالوج المتحف المنشور. يلزم إجراء نشر ومزامنة منفصل."
              : "Important : les corrections acceptées sont enregistrées dans l’espace de travail Data Detective sur Supabase. Elles ne modifient pas directement le catalogue public ; une étape distincte de publication/synchronisation reste nécessaire."}
          </p>
        )}
        <ol className="mt-4 grid gap-2 text-sm sm:grid-cols-3">
          {(lang === "ar"
            ? ["١. اختر البيانات المراد فحصها", "٢. اقرأ المشكلة وجرّب التصحيح", "٣. وافق أو أجّل مع ذكر السبب"]
            : ["1. Choisissez les données à vérifier", "2. Comprenez le signalement et simulez la correction", "3. Acceptez ou reportez avec une justification"]
          ).map((step) => <li key={step} className="rounded-md bg-stone-100 p-3">{step}</li>)}
        </ol>
        <p className="mt-3 text-xs leading-relaxed text-grey-500">
          {lang === "ar" ? "درجة المطابقة مؤشر إرشادي وليست احتمالًا إحصائيًا. التنبيه المحتمل يحتاج إلى مراجعة بشرية." : "Le score est un indicateur interne, pas une probabilité. Un signalement potentiel doit toujours être vérifié par une personne."}
        </p>
      </section>
      <div className="mb-8 flex flex-wrap items-start justify-between gap-4 rounded-lg border border-stone-200 bg-white p-5">
        <p className="max-w-3xl text-sm leading-relaxed text-charcoal/80">{mode === "demo" ? t.modeDemo : t.modeProd}</p>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className={isAdmin ? "text-emerald-700" : "text-grey-500"}>
            {isAdmin
              ? (lang === "ar" ? "تم التحقق من صلاحيات المسؤول عبر حساب المتحف وMFA." : "Administrateur authentifié via le compte du musée et la MFA.")
              : (lang === "ar" ? "سجّل الدخول بحساب مسؤول المتحف وفعّل المصادقة الثنائية لإجراء التعديلات." : "Connectez-vous avec un compte administrateur du musée et validez la MFA pour appliquer des décisions.")}
          </span>
        </div>
        {mode === "demo" && isAdmin && (
          <button type="button" onClick={reset} className={secondary}>
            {t.reset}
          </button>
        )}
      </div>

      <ol aria-label={t.stepsLabel} className="mb-8 flex flex-wrap gap-2">
        {t.steps.map((s, i) => (
          <li key={s} className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-4 py-1.5 text-sm">
            <span aria-hidden="true" className="grid h-5 w-5 place-items-center rounded-full bg-navy-900 font-mono text-xs text-stone-100">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>

      {lang === "ar" && t.engineNote && <p className="mb-6 text-sm text-grey-500">{t.engineNote}</p>}

      {/* Annonces pour les lecteurs d'écran */}
      <p role="status" aria-live="polite" className={notice ? `mb-6 rounded-md border px-4 py-3 text-sm ${notice.kind === "ok" ? "border-[#2f5a3d] bg-[#e4f0e8] text-[#1f4029]" : "border-[#a3322a] bg-[#f6dcd9] text-[#8a2820]"}` : "sr-only"}>
        {notice?.text}
      </p>

      <div className="grid gap-8 lg:grid-cols-[22rem_1fr]">
        <nav aria-label={t.targets} className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="mb-3 font-display text-2xl font-semibold">{t.targets}</h2>
          <ul className="space-y-2">
            {targets.map((x) => (
              <li key={x.id}>
                <button
                  type="button"
                  onClick={() => load(x.id)}
                  aria-current={x.id === targetId ? "true" : undefined}
                  className={`w-full rounded-lg border px-4 py-3 text-start text-sm transition ${x.id === targetId ? "border-navy-900 bg-navy-900 text-stone-100" : "border-stone-200 bg-white hover:border-museum-blue"}`}
                >
                  {label(x)}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0 space-y-8">
          {busy === "load" && !inspection && <div className="h-40 animate-pulse rounded-lg bg-stone-200" role="status" aria-label={t.loading} />}

          {inspection && (
            <section aria-labelledby={`${uid}-res`} className="rounded-lg border border-stone-200 bg-white p-6">
              <h2 id={`${uid}-res`} className="font-display text-2xl font-semibold">{label(inspection.target)}</h2>
              <p className="eyebrow mt-4 text-museum-blue">{t.value}</p>
              <p className="mt-1 font-mono text-3xl font-medium break-words [overflow-wrap:anywhere]" dir="ltr">{String(inspection.value)}</p>
              <p className="eyebrow mt-6 text-museum-blue">{t.rule}</p>
              <p className="mt-1 leading-relaxed text-charcoal/80">{inspection.target.rule[lang]}</p>
              <button type="button" onClick={() => setShowSources(!showSources)} aria-expanded={showSources} className="mt-5 text-sm font-semibold text-museum-blue underline underline-offset-4">
                {showSources ? t.sourcesHide : t.sourcesShow} ({inspection.sources.length})
              </button>
              {showSources && (
                <ul className="mt-3 max-h-72 space-y-1 overflow-auto rounded-md bg-stone-100 p-3 font-mono text-xs" dir="ltr">
                  {inspection.sources.map((s, i) => (
                    <li key={i} className="break-words">{Object.entries(s).filter(([, v]) => v !== null && typeof v !== "object").map(([k, v]) => `${k}=${v}`).join("  ")}</li>
                  ))}
                </ul>
              )}
            </section>
          )}

          <section aria-labelledby={`${uid}-an`} aria-busy={busy === "load"}>
            <h2 id={`${uid}-an`} className="mb-4 font-display text-2xl font-semibold">
              {t.anomalies}
              {anomalies && anomalies.length > 0 && <span className="ms-3 font-sans text-base font-normal text-grey-500">{anomalies.length} {t.anomaliesCount}</span>}
            </h2>
            {anomalies?.length === 0 && <p className="rounded-lg border border-stone-200 bg-white p-5 text-charcoal/80">{t.anomaliesNone}</p>}
            <ul className="space-y-4">
              {anomalies?.map((a) => {
                const isOpen = openId === a.id;
                const c = a.correction;
                const needsValue = Boolean(c?.needsInput);
                return (
                  <li key={a.id} className="rounded-lg border border-stone-200 bg-white p-5">
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <span className={`rounded-full px-2.5 py-1 font-semibold ${SEV_STYLE[a.severity]}`}>{t.severity[a.severity]}</span>
                      <span className="rounded-full bg-stone-200 px-2.5 py-1">{t.categories[a.category]}</span>
                      <span className="rounded-full bg-stone-200 px-2.5 py-1">{t.status[a.status]}</span>
                      <code className="font-mono text-grey-500" dir="ltr">{a.rule}</code>
                    </div>
                    <p className="eyebrow mt-4 text-museum-blue">{t.why}</p>
                    <ul className="mt-1 list-disc space-y-1 ps-5 leading-relaxed" {...eng}>
                      {a.reasons.map((r, i) => <li key={i}>{r}</li>)}
                    </ul>
                    <p className="mt-3 text-sm text-charcoal/80" {...eng}>
                      <strong>{t.proposal} :</strong> {c ? c.description : t.noCorrection}
                    </p>
                    <button type="button" onClick={() => open(a)} aria-expanded={isOpen} aria-controls={`${uid}-${a.id}`} className={`${secondary} mt-4`}>
                      {isOpen ? t.close : t.examine}
                    </button>

                    {isOpen && (
                      <div id={`${uid}-${a.id}`} className="mt-5 space-y-5 border-t border-stone-200 pt-5">
                        {needsValue && c && (
                          <div>
                            <label htmlFor={`${uid}-in`} className="mb-1.5 block text-sm font-semibold">{t.inputLabel}</label>
                            {c.options ? (
                              <select id={`${uid}-in`} value={input} onChange={(e) => { setInput(e.target.value); setSim(null); }} className={field}>
                                <option value="">{t.inputChoose}</option>
                                {c.options.map((o) => <option key={o} value={o}>{o}</option>)}
                              </select>
                            ) : (
                              <input id={`${uid}-in`} value={input} maxLength={1000} onChange={(e) => { setInput(e.target.value); setSim(null); }} className={field} {...eng} />
                            )}
                          </div>
                        )}
                        <button type="button" onClick={() => simulate(a)} disabled={busy !== null || (needsValue && !input.trim())} className={primary}>
                          {busy === "sim" ? t.simulating : t.simulate}
                        </button>
                        {needsValue && !input.trim() && !sim && <p className="text-sm text-grey-500">{t.simNeedsInput}</p>}

                        {sim && (
                          <div className="rounded-md bg-stone-100 p-4" aria-live="polite">
                            <h3 className="font-semibold">{t.simTitle}</h3>
                            {sim.status === "ready" ? (
                              <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-[auto_1fr]" dir="ltr">
                                <dt className="font-semibold">{t.simBefore}</dt><dd className="font-mono break-words">{String(sim.original)}</dd>
                                <dt className="font-semibold">{t.simAfter}</dt><dd className="font-mono break-words">{String(sim.simulated)}</dd>
                                {sim.delta !== null && (<><dt className="font-semibold">{t.simDelta}</dt><dd className="font-mono">{sim.delta > 0 ? `+${sim.delta}` : sim.delta}</dd></>)}
                              </dl>
                            ) : null}
                            <p className="mt-3 text-sm" {...eng}>{sim.status === "ready" && !sim.changesResult ? t.simNoChange : sim.message}</p>
                          </div>
                        )}

                        <div>
                          <label htmlFor={`${uid}-just`} className="mb-1.5 block text-sm font-semibold">{t.justification}</label>
                          <textarea id={`${uid}-just`} rows={3} maxLength={1000} value={justification} onChange={(e) => setJustification(e.target.value)} className={field} aria-describedby={`${uid}-jh`} />
                          <p id={`${uid}-jh`} className="mt-1 text-xs text-grey-500">{t.justificationHint}</p>
                        </div>
                        {!sim && <p className="text-sm text-grey-500">{t.simFirst}</p>}
                        <div className="flex flex-wrap gap-3">
                          <button type="button" onClick={() => decide(a, "accept")} disabled={!isAdmin || busy !== null || !sim || sim.status !== "ready" || justification.trim().length < 10} className={primary}>
                            {busy === "decide" ? t.deciding : t.accept}
                          </button>
                          <button type="button" onClick={() => decide(a, "defer")} disabled={!isAdmin || busy !== null || !sim || justification.trim().length < 10} className={secondary}>
                            {t.defer}
                          </button>
                        </div>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      <section aria-labelledby={`${uid}-hist`} className="mt-14 border-t border-stone-200 pt-10">
        <h2 id={`${uid}-hist`} className="mb-6 font-display text-3xl font-semibold">{t.history}</h2>
        <div className="grid gap-8 lg:grid-cols-2">
          <div>
            <h3 className="mb-3 text-lg font-semibold">{t.decisions}</h3>
            {history?.decisions.length ? (
              <ul className="space-y-3">
                {history.decisions.map((d) => (
                  <li key={d.id} className="rounded-lg border border-stone-200 bg-white p-4 text-sm">
                    <p className="flex flex-wrap items-baseline justify-between gap-2">
                      <strong>{d.decision === "accept" ? t.accept : t.defer}</strong>
                      <time dateTime={d.ts} dir="ltr" className="font-mono text-xs text-grey-500">{fmt.format(new Date(d.ts))}</time>
                    </p>
                    <p className="mt-1 break-words" {...eng}>{d.justification}</p>
                    <p className="mt-1 font-mono text-xs break-words text-grey-500" dir="ltr">{String(d.originalValue)} → {d.simulatedValue === null ? "—" : String(d.simulatedValue)}</p>
                    {d.restorable && (
                      d.restored
                        ? <p className="mt-2 text-xs font-semibold text-grey-500">{t.restored}</p>
                        : <button type="button" disabled={!isAdmin} onClick={() => restore(d.id)} className="mt-2 text-xs font-semibold text-museum-blue underline underline-offset-4">{t.restore}</button>
                    )}
                  </li>
                ))}
              </ul>
            ) : <p className="text-charcoal/75">{t.decisionsNone}</p>}
          </div>
          <div>
            <h3 className="mb-3 text-lg font-semibold">{t.audit}</h3>
            <ol className="max-h-[32rem] space-y-1 overflow-auto rounded-lg border border-stone-200 bg-white p-3 font-mono text-xs" dir="ltr" tabIndex={0} aria-label={t.audit}>
              {history?.audit.map((e) => (
                <li key={e.id} className="break-words"><time dateTime={e.ts} className="text-grey-500">{fmt.format(new Date(e.ts))}</time> · <strong>{e.action}</strong> · {e.actor}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>
    </div>
  );
}
