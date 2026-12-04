"use client";

import { useRef, useState, type FormEvent, type ReactNode } from "react";
import {
  chapterColor,
  chapterOf,
  chapterPassword,
  characters,
  enigmas,
  enigmaStageId,
  evidence,
  quickStagesOf,
  stages,
  type CharacterId,
  type EnigmaId,
  type EscapeDict,
  type Level,
} from "@/data/escape";
import type { Locale } from "@/data/museum";
import { addError, b64decode, b64encode, hexDecode, normalize, shake, verify, vigenereDecrypt, writeSave, type Save } from "@/lib/escape";
import { MemoryChipReward } from "./MemoryChipReward";
import { Timer } from "./Timer";

const field =
  "w-full rounded-xl border border-white/15 bg-nuit-2 px-4 py-3 text-sable placeholder:text-brume/60 focus:outline-none focus:ring-2 focus:ring-lune";
const btnPrimary =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-lune px-7 py-3 text-lg font-bold text-nuit hover:brightness-110 disabled:opacity-60";
const btnSecondary =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-white/20 bg-nuit/60 px-5 py-2.5 text-sable hover:border-lune hover:text-lune";
const card = "rounded-3xl border border-white/10 bg-nuit-2/70 p-6";

type Feedback = { kind: "ok" | "error"; text: string } | null;

function FeedbackLine({ feedback }: { feedback: Feedback }) {
  return (
    <p aria-live="polite" className="min-h-6 font-semibold">
      {feedback && (
        <span className={feedback.kind === "ok" ? "text-lune" : "text-[#ff9b8a]"}>
          <span aria-hidden="true">{feedback.kind === "ok" ? "✔ " : "✖ "}</span>
          {feedback.text}
        </span>
      )}
    </p>
  );
}

export function Enigma({
  id,
  lang,
  t,
  save,
  onBack,
  onContinue,
}: {
  id: EnigmaId;
  lang: Locale;
  t: EscapeDict;
  save: Save;
  onBack: () => void;
  onContinue: () => void;
}) {
  const en = enigmas[id];
  const chapter = chapterOf[id];
  const stage = stages[enigmaStageId[id] - 1];
  const solved = save.solved[id];
  const gateOpen = save.gates.includes(id) || Boolean(solved);
  const level: Level = save.level ?? "avance";

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" onClick={onBack} className={btnSecondary}>
          <span aria-hidden="true" className="me-2 inline-block rtl:rotate-180">
            ←
          </span>
          {t.back}
        </button>
        <Timer save={save} label={t.timer} />
      </div>

      <header className="mt-6">
        <p className="flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full border px-3 py-1" style={{ borderColor: chapterColor[chapter], color: chapterColor[chapter] }}>
            {t.chapter} {chapter} · {en.domain[lang]}
          </span>
          <span className="text-brume">
            {t.step} {stage.id} {t.of} 24 · {stage.governorate[lang]} — {stage.place[lang]}
          </span>
        </p>
        <h2 id="escape-screen-title" tabIndex={-1} className="mt-3 font-display text-3xl font-bold sm:text-4xl">
          <span aria-hidden="true">{stage.icon} </span>
          {en.title[lang]}
        </h2>
        <p className="mt-3 max-w-3xl text-lg leading-relaxed text-brume">{en.levels[level].intro[lang]}</p>
      </header>

      {!gateOpen ? (
        <Gate id={id} lang={lang} t={t} save={save} />
      ) : (
        <Puzzle id={id} lang={lang} t={t} save={save} onContinue={onContinue} />
      )}
    </section>
  );
}

// ——— Mot de passe du chapitre
function Gate({ id, t, save }: { id: EnigmaId; lang: Locale; t: EscapeDict; save: Save }) {
  const chapter = chapterOf[id];
  const password = chapterPassword(chapter);
  const quick = quickStagesOf(chapter);
  const [value, setValue] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const shakeRef = useRef<HTMLDivElement>(null);

  const submit = (ev: FormEvent) => {
    ev.preventDefault();
    if (normalize(value) === password) {
      writeSave((s) => ({ ...s, gates: [...new Set([...s.gates, id])] }));
    } else {
      setFeedback({ kind: "error", text: t.gateWrong });
      addError();
      shake(shakeRef.current);
    }
  };

  return (
    <form onSubmit={submit} className={`${card} mt-8 max-w-2xl`}>
      <h3 className="font-display text-2xl font-bold">
        <span aria-hidden="true">🔒 </span>
        {t.gateTitle}
      </h3>
      <p className="mt-2 text-brume">{t.gateHelp}</p>
      <p className="mt-4 flex flex-wrap gap-2" dir="ltr" aria-label={t.letters}>
        {quick.map((s) => {
          const has = save.done.includes(s.id);
          return (
            <span
              key={s.id}
              className={`grid h-11 w-11 place-items-center rounded-xl border font-display text-xl font-bold ${
                has ? "border-lune text-lune" : "border-white/15 text-brume/50"
              }`}
            >
              {has ? s.letter : "·"}
            </span>
          );
        })}
      </p>
      {save.jury && (
        <p className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-lune/10 px-4 py-3 text-lune">
          <span>
            {t.gateJury} <strong className="font-mono" dir="ltr">{password}</strong>
          </span>
          <button type="button" onClick={() => setValue(password)} className="rounded-full border border-lune px-3 py-1 text-sm hover:bg-lune hover:text-nuit">
            {t.fill}
          </button>
        </p>
      )}
      <label htmlFor={`gate-${id}`} className="mt-5 block font-semibold">
        {t.gateTitle}
      </label>
      <div ref={shakeRef} className="mt-2 flex flex-col gap-3 sm:flex-row">
        <input
          id={`gate-${id}`}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          dir="ltr"
          className={`${field} font-mono uppercase tracking-widest`}
        />
        <button type="submit" className={btnPrimary}>
          {t.unlock}
        </button>
      </div>
      <div className="mt-3">
        <FeedbackLine feedback={feedback} />
      </div>
    </form>
  );
}

// ——— Énigme ouverte : pièce à conviction, outil, réponse, indices
function Puzzle({ id, lang, t, save, onContinue }: { id: EnigmaId; lang: Locale; t: EscapeDict; save: Save; onContinue: () => void }) {
  const en = enigmas[id];
  const level: Level = save.level ?? "avance";
  const solved = save.solved[id];
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [busy, setBusy] = useState(false);
  const shakeRef = useRef<HTMLDivElement>(null);

  const submit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!answer.trim()) return;
    setBusy(true);
    try {
      // L'énigme 3 termine la partie : le serveur fige alors le chronomètre (jeton « finish » signé).
      const run = id === "web" ? (save.run?.token ?? undefined) : undefined;
      const res = (await verify({ kind: "answer", enigma: id, answer, run })) as { ok: boolean; finish?: string; finishedAt?: number };
      if (res.ok) {
        const stageId = enigmaStageId[id];
        writeSave((s) => ({
          ...s,
          solved: { ...s.solved, [id]: normalize(answer) },
          gates: [...new Set([...s.gates, id])],
          done: [...new Set([...s.done, stageId])].sort((a, b) => a - b),
          finish:
            id !== "web" || s.finish
              ? s.finish
              : res.finish && res.finishedAt
                ? { token: res.finish, finishedAt: res.finishedAt }
                : { token: null, finishedAt: Date.now() },
        }));
        setFeedback(null);
      } else {
        setFeedback({ kind: "error", text: t.wrong });
        addError();
        shake(shakeRef.current);
      }
    } catch {
      setFeedback({ kind: "error", text: t.network });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="space-y-6">
        {id === "forensics" && <Forensics t={t} level={level} />}
        {id === "crypto" && <Crypto t={t} lang={lang} level={level} />}
        {id === "web" && <WebConsole t={t} save={save} level={level} />}

        {solved ? (
          <div className={`${card} border-lune/60`}>
            <p className="font-display text-2xl font-bold text-lune" aria-live="polite">
              <span aria-hidden="true">✔ </span>
              {t.success}
            </p>
            <MemoryChipReward stageId={enigmaStageId[id]} lang={lang} copy={t} />
            <p className="mt-2">
              {t.solvedWith}{" "}
              <strong className="font-mono text-lune" dir="ltr">
                {solved}
              </strong>
            </p>
            <h3 className="mt-6 font-display text-xl font-bold">
              <span aria-hidden="true">🛡️ </span>
              {t.protectTitle}
            </h3>
            <p className="mt-2 leading-relaxed text-sable/90">{en.levels[level].protection[lang]}</p>
            <button type="button" onClick={onContinue} className={`${btnPrimary} mt-6`}>
              {t.continue}
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className={card}>
            <label htmlFor={`answer-${id}`} className="block font-display text-xl font-bold">
              {en.answerLabel[lang]}
            </label>
            <div ref={shakeRef} className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                id={`answer-${id}`}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder={t.answer}
                autoComplete="off"
                spellCheck={false}
                dir="ltr"
                className={`${field} font-mono`}
              />
              <button type="submit" disabled={busy} className={btnPrimary}>
                {busy ? t.checking : t.check}
              </button>
            </div>
            <div className="mt-3">
              <FeedbackLine feedback={feedback} />
            </div>
          </form>
        )}
      </div>

      <Hints id={id} lang={lang} t={t} save={save} />
    </div>
  );
}

function Hints({ id, lang, t, save }: { id: EnigmaId; lang: Locale; t: EscapeDict; save: Save }) {
  const content = enigmas[id].levels[save.level ?? "avance"];
  const character: CharacterId = save.character ?? "elissa";
  const shown = save.hints[id] ?? 0; // nombre d'indices dévoilés : celui du personnage (s'il existe), puis les 3 indices
  const items: { label: string; text: string; free?: boolean }[] = [
    ...(content.free ? [{ label: `${t.freeHint} (${characters[character].name[lang]})`, text: content.free[character][lang], free: true }] : []),
    ...content.hints.map((h, i) => ({ label: `${t.hint} ${i + 1}`, text: h[lang] })),
  ];
  const used = items.slice(0, shown).filter((h) => !h.free).length;

  return (
    <aside className={`${card} h-fit`} aria-labelledby={`hints-${id}`}>
      <h3 id={`hints-${id}`} className="font-display text-xl font-bold">
        <span aria-hidden="true">💡 </span>
        {t.hints}
      </h3>
      <ol className="mt-4 space-y-3" aria-live="polite">
        {items.slice(0, shown).map((h) => (
          <li key={h.label} className={`rounded-2xl border p-3 ${h.free ? "border-lune/50 bg-lune/5" : "border-white/10"}`}>
            <p className="text-xs font-semibold uppercase tracking-wide text-brume">{h.label}</p>
            <p className="mt-1">{h.text}</p>
          </li>
        ))}
      </ol>
      {shown < items.length && (
        <button
          type="button"
          onClick={() => writeSave((s) => ({ ...s, hints: { ...s.hints, [id]: Math.min(items.length, (s.hints[id] ?? 0) + 1) } }))}
          className={`${btnSecondary} mt-4 w-full`}
        >
          {shown === 0 && content.free ? t.freeHint : t.showHint}
        </button>
      )}
      <p className="mt-3 text-sm text-brume">
        {used} / 3 {t.hintsUsed}
      </p>
      {!content.free && <p className="mt-2 text-sm text-brume">{t.noFreeHint}</p>}
    </aside>
  );
}

// ——— Outils
function Panel({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className={card}>
      <h3 className="font-display text-xl font-bold">{title}</h3>
      <div className="mt-4">{children}</div>
    </div>
  );
}

function Base64Tool({ t, value, onChange }: { t: EscapeDict; value: string; onChange: (v: string) => void }) {
  const [out, setOut] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <Panel title={<><span aria-hidden="true">🧰 </span>{t.b64Tool}</>}>
      <label htmlFor="b64-input" className="block text-sm font-semibold text-brume">
        {t.b64Input}
      </label>
      <textarea
        id="b64-input"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        rows={3}
        dir="ltr"
        spellCheck={false}
        className={`${field} mt-1 font-mono text-sm break-all`}
      />
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          className={btnSecondary}
          onClick={() => {
            const d = b64decode(value);
            setOut(d === null ? { ok: false, text: t.b64Error } : { ok: true, text: d });
          }}
        >
          {t.decode}
        </button>
        <button type="button" className={btnSecondary} onClick={() => setOut({ ok: true, text: b64encode(value) })}>
          {t.encode}
        </button>
        <button
          type="button"
          className={btnSecondary}
          onClick={() => {
            const d = hexDecode(value);
            setOut(d === null ? { ok: false, text: t.hexError } : { ok: true, text: d });
          }}
        >
          {t.hexDecode}
        </button>
        {out?.ok && (
          <button type="button" className={btnSecondary} onClick={() => onChange(out.text)}>
            {t.copyHere} ↑
          </button>
        )}
      </div>
      <p className="mt-3 text-sm font-semibold text-brume">{t.result}</p>
      <output
        aria-live="polite"
        dir="ltr"
        className={`mt-1 block min-h-12 rounded-xl border border-white/10 bg-nuit px-4 py-3 font-mono text-sm break-all ${
          out && !out.ok ? "text-[#ff9b8a]" : "text-lune"
        }`}
      >
        {out?.text}
      </output>
    </Panel>
  );
}

function Artwork({ alt }: { alt: string }) {
  return (
    <svg viewBox="0 0 480 300" role="img" aria-label={alt} className="w-full rounded-2xl">
      <defs>
        <linearGradient id="art-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1630" />
          <stop offset="1" stopColor="#1c2f60" />
        </linearGradient>
      </defs>
      <rect width="480" height="300" fill="url(#art-sky)" />
      {[[40, 40], [90, 80], [150, 30], [220, 60], [300, 25], [420, 90], [60, 150], [440, 160]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="1.6" fill="#f4ead5" opacity=".8" />
      ))}
      <circle cx="360" cy="80" r="42" fill="#f6c945" />
      <circle cx="360" cy="80" r="60" fill="#f6c945" opacity=".12" />
      <path d="M0 250c80-20 160-24 240-16s160 6 240-12v78H0z" fill="#13224a" />
      {/* Olivier */}
      <path d="M214 262c6-30 2-54-8-74m14 74c2-26 8-46 22-62" stroke="#7a5124" strokeWidth="9" fill="none" strokeLinecap="round" />
      {[[190, 170, 34], [235, 150, 40], [270, 182, 30], [208, 140, 28], [160, 196, 24]].map(([x, y, r]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx={r} ry={r * 0.7} fill="#5f7a3a" opacity=".95" />
      ))}
      <text x="24" y="284" fontSize="20" fontWeight="700" fill="#f4ead5" fontFamily="system-ui">
        TUNISIE 2046
      </text>
      {/* Bande corrompue */}
      <g opacity=".85">
        {Array.from({ length: 24 }, (_, i) => (
          <rect key={i} x={i * 20} y={112 + ((i * 7) % 11)} width="20" height="9" fill={["#b0468c", "#5b9cf0", "#f4ead5"][i % 3]} opacity={0.25 + ((i * 13) % 5) / 10} />
        ))}
      </g>
    </svg>
  );
}

function Forensics({ t, level }: { t: EscapeDict; level: Level }) {
  const [meta, setMeta] = useState(false);
  const [tool, setTool] = useState("");
  return (
    <>
      <Panel title={<><span aria-hidden="true">🖼️ </span>{t.evidence} : tunisie-2046.jpg</>}>
        <Artwork alt={t.artworkAlt} />
        <button type="button" aria-expanded={meta} aria-controls="exif" onClick={() => setMeta((v) => !v)} className={`${btnSecondary} mt-4`}>
          <span aria-hidden="true" className="me-2">
            🔍
          </span>
          {meta ? t.hideMeta : t.inspect}
        </button>
        {meta && (
          <div id="exif" className="mt-4 overflow-x-auto rounded-2xl border border-white/10 bg-nuit" dir="ltr">
            <table className="w-full text-start font-mono text-sm">
              <caption className="px-4 pt-3 text-start font-sans font-semibold text-brume">{t.metaTitle}</caption>
              <tbody>
                {evidence[level].exif.map((f) => (
                  <tr key={f.key} className="border-t border-white/5">
                    <th scope="row" className="px-4 py-2 text-start font-normal text-brume">
                      {f.key}
                    </th>
                    <td className="px-4 py-2 break-all text-sable">
                      {f.value}
                      <button
                        type="button"
                        onClick={() => setTool(f.value)}
                        aria-label={`${t.copyHere} : ${f.key}`}
                        className="ms-3 rounded-full border border-lune/60 px-2 py-0.5 font-sans text-xs text-lune hover:bg-lune hover:text-nuit"
                      >
                        {t.copyHere}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
      <Base64Tool t={t} value={tool} onChange={setTool} />
    </>
  );
}

function Crypto({ t, lang, level }: { t: EscapeDict; lang: Locale; level: Level }) {
  const { intercepted, cryptoNote } = evidence[level];
  // Débutant : le message est directement chiffré (pas de couche Base64), il est prérempli dans le déchiffreur.
  const layered = level !== "debutant";
  const [text, setText] = useState(layered ? "" : intercepted);
  const [key, setKey] = useState("");
  const [tool, setTool] = useState("");
  return (
    <>
      <Panel title={<><span aria-hidden="true">📜 </span>{t.intercepted}</>}>
        <p dir="ltr" className="rounded-2xl border border-carthage/60 bg-nuit px-4 py-4 text-center font-mono text-base tracking-wider break-all text-sable sm:text-lg">
          {intercepted}
        </p>
        {cryptoNote && <p className="mt-3 italic text-brume">{cryptoNote[lang]}</p>}
        {layered && (
          <button type="button" onClick={() => setTool(intercepted)} className={`${btnSecondary} mt-4`}>
            {t.copyHere}
          </button>
        )}
      </Panel>
      {layered && <Base64Tool t={t} value={tool} onChange={setTool} />}
      <Panel title={<><span aria-hidden="true">🗝️ </span>{t.vigTool}</>}>
        <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
          <div>
            <label htmlFor="vig-text" className="block text-sm font-semibold text-brume">
              {t.vigText}
            </label>
            <input id="vig-text" value={text} onChange={(e) => setText(e.target.value)} dir="ltr" spellCheck={false} className={`${field} mt-1 font-mono`} />
          </div>
          <div>
            <label htmlFor="vig-key" className="block text-sm font-semibold text-brume">
              {t.vigKey}
            </label>
            <input id="vig-key" value={key} onChange={(e) => setKey(e.target.value)} dir="ltr" autoComplete="off" spellCheck={false} className={`${field} mt-1 font-mono uppercase`} />
          </div>
        </div>
        <p className="mt-2 text-sm text-brume">{t.vigNote}</p>
        <p className="mt-4 text-sm font-semibold text-brume">{t.vigOut}</p>
        <output aria-live="polite" dir="ltr" className="mt-1 block min-h-12 rounded-xl border border-white/10 bg-nuit px-4 py-3 font-mono tracking-widest text-lune">
          {key.trim() ? vigenereDecrypt(text, key) : "…"}
        </output>
      </Panel>
    </>
  );
}

function WebConsole({ t, save, level }: { t: EscapeDict; save: Save; level: Level }) {
  const { token: visitorToken, consoleConfig } = evidence[level];
  const [tool, setTool] = useState("");
  const [token, setToken] = useState("");
  const [busy, setBusy] = useState(false);
  const [log, setLog] = useState<{ text: string; tone: "ok" | "error" | "info" }[]>([]);

  const present = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!token.trim()) return;
    setBusy(true);
    const echo = { text: `$ open /coffre-souvenirs --token ${token.trim().slice(0, 80)}`, tone: "info" as const };
    try {
      const res = (await verify({ kind: "token", token, level })) as
        | { ok: true; code: string }
        | { ok: false; reason: "decode" }
        | { ok: false; reason: "signature" }
        | { ok: false; reason: "alg"; alg: string | null }
        | { ok: false; reason: "role"; role: string | null };
      if (res.ok) {
        writeSave((s) => ({ ...s, consoleCode: res.code }));
        setLog((l) => [...l, echo]);
      } else if (res.reason === "decode") {
        setLog((l) => [...l, echo, { text: `${t.tokenRefused} — ${t.tokenBad}`, tone: "error" }]);
      } else if (res.reason === "signature") {
        setLog((l) => [...l, echo, { text: `${t.tokenRefused} — ${t.tokenSig}`, tone: "error" }]);
      } else if (res.reason === "alg") {
        setLog((l) => [...l, echo, { text: `${t.tokenRefused} — ${t.tokenAlg} : ${res.alg ?? "∅"}`, tone: "error" }]);
      } else {
        setLog((l) => [...l, echo, { text: `${t.tokenRefused} (${t.roleIs} : ${res.role ?? "∅"} ; ${t.roleNeeded})`, tone: "error" }]);
      }
    } catch {
      setLog((l) => [...l, echo, { text: t.network, tone: "error" }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Panel title={<><span aria-hidden="true">🖥️ </span>{t.console}</>}>
        <div dir="ltr" className="rounded-2xl border border-white/10 bg-[#060c1c] p-4 font-mono text-sm leading-relaxed" aria-live="polite">
          <p className="text-brume">$ whoami</p>
          <p>mirage</p>
          <p className="mt-2 text-brume">$ cat session.token</p>
          <p className="break-all text-lune">{visitorToken}</p>
          {consoleConfig && (
            <>
              <p className="mt-2 text-brume">$ grep jwt /etc/coffre/serveur.conf</p>
              <p className="break-all">{consoleConfig}</p>
            </>
          )}
          <p className="mt-2 text-brume">$ open /coffre-souvenirs</p>
          <p className="text-[#ff9b8a]">
            {t.tokenRefused} ({t.roleIs} : visiteur ; {t.roleNeeded})
          </p>
          {log.map((l, i) => (
            <p key={i} className={`mt-2 break-all ${l.tone === "error" ? "text-[#ff9b8a]" : l.tone === "ok" ? "text-lune" : "text-brume"}`}>
              {l.text}
            </p>
          ))}
          {save.consoleCode && (
            <p className="mt-2 font-bold text-lune">
              {t.granted} {save.consoleCode}
            </p>
          )}
        </div>
        <button type="button" onClick={() => setTool(visitorToken)} className={`${btnSecondary} mt-4`}>
          {t.copyHere} (session.token)
        </button>
        <form onSubmit={present} className="mt-4">
          <label htmlFor="token" className="block text-sm font-semibold text-brume">
            {t.present}
          </label>
          <div className="mt-1 flex flex-col gap-3 sm:flex-row">
            <input id="token" value={token} onChange={(e) => setToken(e.target.value)} dir="ltr" autoComplete="off" spellCheck={false} className={`${field} font-mono text-sm`} />
            <button type="submit" disabled={busy} className={btnPrimary}>
              {busy ? t.checking : t.send}
            </button>
          </div>
        </form>
      </Panel>
      <Base64Tool t={t} value={tool} onChange={setTool} />
    </>
  );
}
