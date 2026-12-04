"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  chapterColor,
  chapterPassword,
  characters,
  cooldownSeconds,
  enigmas,
  enigmaStageId,
  escapeDict,
  LEVELS,
  levelInfo,
  quickStagesOf,
  stages,
  TOTAL_STAGES,
  type Chapter,
  type CharacterId,
  type EnigmaId,
  type EscapeDict,
  type Level,
  type QuickStage,
  type Stage,
} from "@/data/escape";
import type { Locale } from "@/data/museum";
import { clearSave, readSave, serverSave, shake, stableShuffle, subscribeSave, writeSave, type Save } from "@/lib/escape";
import { Enigma } from "./Enigma";
import { MemoryChipReward } from "./MemoryChipReward";
import { Portrait } from "./Portrait";
import { TunisiaMap, type StageState } from "./TunisiaMap";
import { imageFor } from "@/data/images";
import { awardEscapeStages } from "@/lib/memory-chips";
import type { Dict } from "@/i18n/dict";
import { useAccount } from "@/lib/use-account";
import { LoginRequired } from "../auth/LoginRequired";

const ARCHIVE_IMG = imageFor("page-escape");

type Screen = "home" | "level" | "characters" | "map" | "enigma" | "victory";

/** Photo-souvenir d'une étape (niveaux Normal et Avancé), si elle a été générée. */
const photoFor = (stage: Stage, level: Level) => (levelInfo[level].photos ? imageFor(`escape-${stage.slug}`) : null);

function Stars({ n }: { n: number }) {
  return (
    <span aria-hidden="true" className="tracking-widest text-lune">
      {"★".repeat(n)}
      <span className="text-brume/40">{"★".repeat(3 - n)}</span>
    </span>
  );
}

const btnPrimary =
  "inline-flex min-h-11 items-center justify-center rounded-full bg-lune px-7 py-3.5 text-lg font-bold text-nuit hover:brightness-110 disabled:opacity-50";
const btnSecondary =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-white/20 bg-nuit/60 px-6 py-3 text-sable hover:border-lune hover:text-lune";
const card = "rounded-3xl border border-white/10 bg-nuit-2/70 p-6";

export function EscapeGame({ lang, account: accountCopy }: { lang: Locale; account: Dict["compte"] }) {
  const account = useAccount();
  const t = escapeDict[lang];
  const save = useSyncExternalStore(subscribeSave, readSave, serverSave);
  const [screen, setScreen] = useState<Screen>("home");
  const [selected, setSelected] = useState<number | null>(null);
  const [enigma, setEnigma] = useState<EnigmaId>("forensics");

  const done = useMemo(() => new Set(save.done), [save.done]);
  // Jetons crédités uniquement avec un compte ; à la connexion, les étapes déjà réussies sont créditées.
  useEffect(() => {
    if (account.status === "user") awardEscapeStages(save.done);
  }, [save.done, account.status]);
  const nextId = stages.find((s) => !done.has(s.id))?.id ?? TOTAL_STAGES + 1;
  const stateOf = (id: number): StageState => {
    if (done.has(id)) return "done";
    if (id === nextId) return "active";
    if (save.jury && stages[id - 1].kind === "enigma") return "active";
    return "locked";
  };
  const current = selected ?? Math.min(nextId, TOTAL_STAGES);

  // À chaque changement d'écran (pas au chargement) : on remonte en haut et on place le focus sur le titre.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    document.getElementById("escape-screen-title")?.focus({ preventScroll: true });
  }, [screen]);

  const go = (s: Screen) => {
    // L'étape affichée reste fixe : elle ne saute pas à la suivante dès qu'on répond juste.
    if (s === "map") setSelected((sel) => sel ?? Math.min(nextId, TOTAL_STAGES));
    setScreen(s);
  };
  const openStage = (id: number) => {
    setSelected(id);
    const st = stages[id - 1];
    if (st.kind === "enigma") {
      setEnigma(st.enigma);
      go("enigma");
    }
  };
  const afterEnigma = () => {
    if (enigma === "web") go("victory");
    else {
      setSelected(enigmaStageId[enigma] + 1);
      go("map");
    }
  };
  const restart = () => {
    clearSave();
    setSelected(null);
    go("home");
  };

  return (
    <div className="dark-zone relative isolate min-h-[70vh] overflow-x-clip">
      {ARCHIVE_IMG && (
        <>
          {/* Salle d'archives du musée (photo) : fond discret, l'interface reste lisible */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={ARCHIVE_IMG} alt="" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] w-full object-cover opacity-35" />
          <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[42rem] bg-gradient-to-b from-navy-900/40 via-navy-900/80 to-navy-900" />
        </>
      )}
      {account.status === "guest" && (
        <div className="mx-auto max-w-5xl px-4 pt-6 sm:px-6">
          <LoginRequired lang={lang} copy={accountCopy} message={accountCopy.earnLater} tone="dark" />
        </div>
      )}
      {screen === "home" && (
        <Home
          t={t}
          save={save}
          onStart={() => go(!save.level ? "level" : save.character ? "map" : "characters")}
          onJury={() => {
            writeSave((s) => ({ ...s, jury: true }));
            go(!save.level ? "level" : save.character ? "map" : "characters");
          }}
          onRestart={restart}
        />
      )}
      {screen === "level" && <LevelScreen lang={lang} t={t} save={save} onGo={() => go(save.character ? "map" : "characters")} />}
      {screen === "characters" && <Characters lang={lang} t={t} save={save} onGo={() => go("map")} />}
      {screen === "map" && (
        <MapScreen
          lang={lang}
          t={t}
          save={save}
          stateOf={stateOf}
          current={current}
          onSelect={(id) => setSelected(id)}
          onOpen={openStage}
          onRestart={restart}
          onVictory={() => go("victory")}
        />
      )}
      {screen === "enigma" && (
        <Enigma id={enigma} lang={lang} t={t} save={save} onBack={() => go("map")} onContinue={afterEnigma} />
      )}
      {screen === "victory" && <Victory lang={lang} t={t} save={save} onReplay={restart} />}
    </div>
  );
}

// ——— A. Accueil
function Home({
  t,
  save,
  onStart,
  onJury,
  onRestart,
}: {
  t: EscapeDict;
  save: Save;
  onStart: () => void;
  onJury: () => void;
  onRestart: () => void;
}) {
  const [confirm, setConfirm] = useState(false);
  const hasSave = Boolean(save.character) || save.done.length > 0;
  return (
    <section className="relative mx-auto max-w-4xl px-4 py-16 sm:px-6 md:py-24">
      <p className="text-sm text-brume">{t.room}</p>
      <p className="mt-3 inline-block rounded-full border border-lune/70 px-4 py-1 text-sm font-semibold text-lune">{t.badge}</p>
      <h1 id="escape-screen-title" tabIndex={-1} className="mt-5 font-display text-4xl font-bold sm:text-5xl">
        {t.title}
      </h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-sable/90">{t.lead}</p>
      <ul className="mt-6 max-w-2xl space-y-2 text-brume">
        {t.rules.map((r) => (
          <li key={r} className="flex gap-3">
            <span aria-hidden="true" className="text-lune">
              ✦
            </span>
            <span>{r}</span>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-wrap gap-3">
        <button type="button" onClick={onStart} className={btnPrimary}>
          {hasSave ? t.resume : t.start}
        </button>
        <button type="button" onClick={onJury} className={btnSecondary}>
          <span aria-hidden="true" className="me-2">
            ⚖️
          </span>
          {t.jury}
        </button>
        {hasSave &&
          (confirm ? (
            <span className="flex flex-wrap items-center gap-2" role="group" aria-label={t.restartConfirm}>
              <span className="text-brume">{t.restartConfirm}</span>
              <button type="button" onClick={onRestart} className={btnSecondary}>
                {t.yes}
              </button>
              <button type="button" onClick={() => setConfirm(false)} className={btnSecondary}>
                {t.no}
              </button>
            </span>
          ) : (
            <button type="button" onClick={() => setConfirm(true)} className={btnSecondary}>
              {t.restart}
            </button>
          ))}
      </div>
      {hasSave && (
        <p className="mt-6 text-sm text-brume">
          {t.progress} : <strong className="text-lune">{save.done.length}</strong> / {TOTAL_STAGES} {t.restored}
        </p>
      )}
    </section>
  );
}

// ——— A bis. Choix du niveau
function LevelScreen({ lang, t, save, onGo }: { lang: Locale; t: EscapeDict; save: Save; onGo: () => void }) {
  return (
    <section className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <fieldset>
        <legend>
          <h2 id="escape-screen-title" tabIndex={-1} className="font-display text-3xl font-bold sm:text-4xl">
            {t.levelTitle}
          </h2>
        </legend>
        <p className="mt-2 text-brume">{t.levelHelp}</p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {LEVELS.map((id) => {
            const info = levelInfo[id];
            const checked = save.level === id;
            return (
              <label
                key={id}
                className={`relative block cursor-pointer rounded-3xl border bg-nuit-2/70 p-6 transition hover:-translate-y-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-lune ${
                  checked ? "border-lune" : "border-white/10 hover:border-lune/60"
                }`}
              >
                <input
                  type="radio"
                  name="level"
                  value={id}
                  checked={checked}
                  onChange={() => writeSave((s) => ({ ...s, level: id }))}
                  className="sr-only"
                />
                {checked && (
                  <span className="absolute end-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-lune font-bold text-nuit">
                    <span aria-hidden="true">✓</span>
                    <span className="sr-only">{t.chosen}</span>
                  </span>
                )}
                <p className="text-2xl">
                  <Stars n={info.stars} />
                  <span className="sr-only">{info.stars} / 3</span>
                </p>
                <p className="mt-3 font-display text-2xl font-bold">{info.name[lang]}</p>
                <p className="mt-2 leading-relaxed text-sable/90">{info.desc[lang]}</p>
                {info.photos && (
                  <p className="mt-4 rounded-2xl bg-white/5 px-4 py-2 text-sm text-lune">
                    <span aria-hidden="true">📷 </span>
                    {t.levelPhotos}
                  </p>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
      <button type="button" onClick={onGo} disabled={!save.level} className={`${btnPrimary} mt-8`}>
        {t.levelNext}
      </button>
    </section>
  );
}

// ——— B. Choix du personnage
function Characters({ lang, t, save, onGo }: { lang: Locale; t: EscapeDict; save: Save; onGo: () => void }) {
  return (
    <section className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <fieldset>
        <legend>
          <h2 id="escape-screen-title" tabIndex={-1} className="font-display text-3xl font-bold sm:text-4xl">
            {t.who}
          </h2>
        </legend>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {(Object.keys(characters) as CharacterId[]).map((id) => {
            const c = characters[id];
            const checked = save.character === id;
            return (
              <label
                key={id}
                className={`group relative block cursor-pointer rounded-3xl border bg-nuit-2/70 p-6 transition hover:-translate-y-1 has-[:focus-visible]:outline has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-lune ${
                  checked ? "border-lune" : "border-white/10 hover:border-lune/60"
                }`}
              >
                <input
                  type="radio"
                  name="character"
                  value={id}
                  checked={checked}
                  onChange={() => writeSave((s) => ({ ...s, character: id }))}
                  className="sr-only"
                />
                {checked && (
                  <span className="absolute end-5 top-5 grid h-9 w-9 place-items-center rounded-full bg-lune font-bold text-nuit">
                    <span aria-hidden="true">✓</span>
                    <span className="sr-only">{t.chosen}</span>
                  </span>
                )}
                <Portrait who={id} className="mx-auto h-44 w-44" />
                <p className="mt-4 text-center font-display text-2xl font-bold">{c.name[lang]}</p>
                <p className="text-center text-brume">{c.title[lang]}</p>
                <p className="mt-3 text-center text-lg italic">{c.quote[lang]}</p>
                <p className="mt-4 rounded-2xl bg-white/5 px-4 py-3 text-sm">
                  <strong className="text-lune">{t.bonus} :</strong> {c.bonus[lang]}
                </p>
              </label>
            );
          })}
        </div>
      </fieldset>
      <button type="button" onClick={onGo} disabled={!save.character} className={`${btnPrimary} mt-8`}>
        {t.go}
      </button>
    </section>
  );
}

// ——— C. Carte + panneau d'étape
function ChapterLetters({ chapter, save, t }: { chapter: Chapter; save: Save; t: EscapeDict }) {
  return (
    <div>
      <p className="text-xs text-brume">
        {t.letters} · {t.chapter} {chapter}
      </p>
      <p className="mt-1 flex gap-1.5" dir="ltr">
        {quickStagesOf(chapter).map((s) => {
          const has = save.done.includes(s.id);
          return (
            <span
              key={`${s.id}-${has}`}
              className={`grid h-9 w-8 place-items-center rounded-lg border font-display font-bold ${
                has ? "escape-pop border-lune text-lune" : "border-white/15 text-brume/40"
              }`}
            >
              {has ? s.letter : "·"}
            </span>
          );
        })}
      </p>
    </div>
  );
}

function MapScreen({
  lang,
  t,
  save,
  stateOf,
  current,
  onSelect,
  onOpen,
  onRestart,
  onVictory,
}: {
  lang: Locale;
  t: EscapeDict;
  save: Save;
  stateOf: (id: number) => StageState;
  current: number;
  onSelect: (id: number) => void;
  onOpen: (id: number) => void;
  onRestart: () => void;
  onVictory: () => void;
}) {
  const stage = stages[current - 1];
  const [lockedNote, setLockedNote] = useState<number | null>(null);
  const finished = save.done.includes(24);

  return (
    <section className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm text-brume">{t.badge}</p>
          <h2 id="escape-screen-title" tabIndex={-1} className="font-display text-3xl font-bold">
            {t.mapTitle}
          </h2>
          <p className="mt-1 text-lg" aria-live="polite">
            <strong className="text-lune">{save.done.length}</strong> / {TOTAL_STAGES} {t.restored}
          </p>
          {save.level && (
            <p className="mt-1 text-sm text-brume">
              {t.level} : <strong className="text-sable">{levelInfo[save.level].name[lang]}</strong> <Stars n={levelInfo[save.level].stars} />
            </p>
          )}
        </div>
        <ChapterLetters chapter={stage.chapter} save={save} t={t} />
      </div>

      {save.jury && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-2xl border border-lune/50 bg-lune/10 px-4 py-3">
          <p className="font-semibold text-lune">
            <span aria-hidden="true">⚖️ </span>
            {t.juryOn}
          </p>
          <p className="text-sm">{t.juryHelp}</p>
          <p className="font-mono text-sm text-lune" dir="ltr">
            {([1, 2, 3] as Chapter[]).map((c) => `${c}: ${chapterPassword(c)}`).join(" · ")}
          </p>
          <button
            type="button"
            onClick={() => writeSave((s) => ({ ...s, jury: false }))}
            className="ms-auto rounded-full border border-white/20 px-3 py-1 text-sm hover:border-lune"
          >
            {t.juryOff}
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,400px)_1fr]">
        <div>
          <TunisiaMap
            lang={lang}
            stateOf={stateOf}
            selected={current}
            onSelect={onSelect}
            label={`${t.mapTitle} : ${save.done.length} / ${TOTAL_STAGES} ${t.restored}`}
            insetLabel={t.greaterTunis}
          />
          <nav aria-labelledby="stages-list" className="mt-6">
            <h3 id="stages-list" className="font-display text-lg font-bold">
              {t.stagesList}
            </h3>
            {([1, 2, 3] as Chapter[]).map((c) => (
              <div key={c} className="mt-3">
                <p className="text-xs font-semibold" style={{ color: chapterColor[c] }}>
                  {t.chapter} {c} · {t.chapters[c]}
                </p>
                <ol className="mt-1 grid grid-cols-4 gap-1.5 sm:grid-cols-8">
                  {stages
                    .filter((s) => s.chapter === c)
                    .map((s) => {
                      const st = stateOf(s.id);
                      const status = st === "done" ? t.done : st === "active" ? t.active : t.locked;
                      return (
                        <li key={s.id}>
                          <button
                            type="button"
                            aria-disabled={st === "locked"}
                            aria-current={current === s.id ? "step" : undefined}
                            aria-label={`${t.step} ${s.id} ${t.of} ${TOTAL_STAGES}, ${s.governorate[lang]}${s.kind === "enigma" ? `, ${t.bigEnigma}` : ""} — ${status}`}
                            title={s.governorate[lang]}
                            onClick={() => {
                              if (st === "locked") setLockedNote(s.id);
                              else {
                                setLockedNote(null);
                                onSelect(s.id);
                              }
                            }}
                            className={`flex h-11 w-full items-center justify-center gap-1 rounded-xl border text-sm font-bold ${
                              current === s.id ? "ring-2 ring-sable" : ""
                            } ${
                              st === "done"
                                ? "border-lune bg-lune text-nuit"
                                : st === "active"
                                  ? "border-lune text-lune"
                                  : "border-white/10 text-brume/60"
                            }`}
                          >
                            <span aria-hidden="true">{st === "locked" ? "🔒" : s.kind === "enigma" ? "✷" : st === "done" ? "★" : ""}</span>
                            {s.id}
                          </button>
                        </li>
                      );
                    })}
                </ol>
              </div>
            ))}
            <p aria-live="polite" className="mt-2 min-h-6 text-sm text-[#ff9b8a]">
              {lockedNote && (
                <>
                  <span aria-hidden="true">🔒 </span>
                  {stages[lockedNote - 1].governorate[lang]} — {t.lockedMsg}
                </>
              )}
            </p>
          </nav>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          {finished && (
            <div className={`${card} mb-6 border-lune/60`}>
              <p className="font-display text-xl font-bold text-lune">{t.victoryTitle}</p>
              <button type="button" onClick={onVictory} className={`${btnPrimary} mt-4`}>
                {t.recap}
              </button>
            </div>
          )}
          {stage.kind === "quick" ? (
            <QuickPanel key={stage.id} stage={stage} lang={lang} t={t} save={save} onNext={() => onSelect(Math.min(stage.id + 1, TOTAL_STAGES))} />
          ) : (
            <EnigmaCard stage={stage} lang={lang} t={t} state={stateOf(stage.id)} save={save} onOpen={() => onOpen(stage.id)} />
          )}
          <p className="mt-6">
            <button type="button" onClick={onRestart} className="text-sm text-brume underline-offset-4 hover:text-lune hover:underline">
              {t.restart}
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}

function StageHeader({ stage, lang, t }: { stage: Stage; lang: Locale; t: EscapeDict }) {
  return (
    <>
      <p className="text-sm" style={{ color: chapterColor[stage.chapter] }}>
        {t.step} {stage.id} {t.of} {TOTAL_STAGES} · {t.chapter} {stage.chapter} — {t.chapters[stage.chapter]}
      </p>
      <h3 className="mt-1 font-display text-3xl font-bold">{stage.governorate[lang]}</h3>
      <p className="text-brume">{stage.place[lang]}</p>
    </>
  );
}

// ——— D. Étape rapide
function QuickPanel({
  stage,
  lang,
  t,
  save,
  onNext,
}: {
  stage: QuickStage;
  lang: Locale;
  t: EscapeDict;
  save: Save;
  onNext: () => void;
}) {
  const isDone = save.done.includes(stage.id);
  const level: Level = save.level ?? "avance";
  const variant = stage.variants[level];
  const photo = photoFor(stage, level);
  const order = useMemo(() => stableShuffle(variant.choices.map((_, i) => i), stage.id), [variant, stage.id]);
  const [wrong, setWrong] = useState<number[]>([]);
  // Difficulté progressive : après une erreur, attente plus longue à chaque chapitre.
  const [wait, setWait] = useState(0);
  const shakeRef = useRef<HTMLDivElement>(null);
  const character = save.character ?? "elissa";
  const line = characters[character].lines[stage.id % characters[character].lines.length];

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  const pick = (i: number) => {
    if (isDone || wait > 0 || wrong.includes(i)) return;
    if (i === 0) {
      writeSave((s) => ({ ...s, done: [...new Set([...s.done, stage.id])].sort((a, b) => a - b) }));
    } else {
      setWrong((w) => [...w, i]);
      setWait(cooldownSeconds[level][stage.chapter]);
      shake(shakeRef.current);
    }
  };

  return (
    <article className={card}>
      <StageHeader stage={stage} lang={lang} t={t} />

      <div className="relative mt-5 overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-nuit-3 to-nuit">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={photo} alt={`${stage.governorate[lang]} — ${stage.place[lang]}`} className="escape-memory h-48 w-full object-cover sm:h-56" data-restored={isDone} />
        ) : (
          <div className="escape-memory grid h-40 place-items-center" data-restored={isDone}>
            <span className="text-7xl" role="img" aria-label={stage.place[lang]}>
              {stage.icon}
            </span>
          </div>
        )}
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-nuit to-transparent" />
      </div>

      <div className="mt-5 flex items-start gap-3">
        <Portrait who={character} className="h-12 w-12 shrink-0" />
        <p className="rounded-2xl rounded-ss-sm bg-white/5 px-4 py-3">
          <strong className="text-lune">{characters[character].name[lang]} :</strong> {line[lang]}
        </p>
      </div>

      <p className="mt-6 text-sm text-brume">
        {t.level} : {levelInfo[level].name[lang]} <Stars n={levelInfo[level].stars} />
      </p>
      <fieldset className="mt-2">
        <legend className="text-xl font-semibold">{variant.question[lang]}</legend>
        <div ref={shakeRef} className="mt-4 grid gap-3">
          {order.map((i) => {
            const isRight = isDone && i === 0;
            const isWrong = wrong.includes(i);
            return (
              <button
                key={i}
                type="button"
                onClick={() => pick(i)}
                disabled={isDone && !isRight}
                aria-disabled={!isDone && (wait > 0 || isWrong) ? true : undefined}
                aria-pressed={isRight || isWrong}
                className={`min-h-12 rounded-2xl border px-4 py-3 text-start transition ${
                  isRight
                    ? "border-lune bg-lune/15 font-semibold text-lune"
                    : isWrong
                      ? "border-[#ff9b8a]/60 text-brume line-through"
                      : wait > 0
                        ? "cursor-wait border-white/15 opacity-60"
                        : "border-white/15 hover:border-lune hover:bg-white/5 disabled:opacity-50"
                }`}
              >
                <span aria-hidden="true" className="me-2">
                  {isRight ? "✔" : isWrong ? "✖" : "◇"}
                </span>
                {variant.choices[i][lang]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div aria-live="polite" className="mt-4 min-h-6">
        {isDone ? (
          <div>
            <p className="font-display text-xl font-bold text-lune">
              <span aria-hidden="true">✔ </span>
              {t.success}{" "}
              <span className="font-sans text-base font-normal text-sable">
                {t.letterWon} <strong className="text-lune">{stage.letter}</strong>
              </span>
            </p>
            <MemoryChipReward stageId={stage.id} lang={lang} copy={t} />
            <button type="button" onClick={onNext} className={`${btnPrimary} mt-4`}>
              {t.next}
              <span aria-hidden="true" className="ms-2 inline-block rtl:rotate-180">
                →
              </span>
            </button>
          </div>
        ) : (
          wrong.length > 0 && (
            <p className="font-semibold text-[#ff9b8a]">
              <span aria-hidden="true">✖ </span>
              {t.wrongQuick}
              {wait > 0 && (
                <span aria-hidden="true" className="ms-2 font-normal text-brume">
                  {t.cooldown.replace("{n}", String(wait))}
                </span>
              )}
            </p>
          )
        )}
      </div>
    </article>
  );
}

function EnigmaCard({
  stage,
  lang,
  t,
  state,
  save,
  onOpen,
}: {
  stage: Extract<Stage, { kind: "enigma" }>;
  lang: Locale;
  t: EscapeDict;
  state: StageState;
  save: Save;
  onOpen: () => void;
}) {
  const en = enigmas[stage.enigma];
  const level: Level = save.level ?? "avance";
  const photo = photoFor(stage, level);
  const solved = save.solved[stage.enigma];
  return (
    <article className={card}>
      <StageHeader stage={stage} lang={lang} t={t} />
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photo} alt={`${stage.governorate[lang]} — ${stage.place[lang]}`} className="mt-5 h-48 w-full rounded-2xl border border-lune/40 object-cover sm:h-56" />
      ) : (
        <div className="mt-5 grid h-40 place-items-center rounded-2xl border border-lune/40 bg-gradient-to-br from-nuit-3 to-nuit">
          <span className="text-7xl" aria-hidden="true">
            {stage.icon}
          </span>
        </div>
      )}
      <p className="mt-5 inline-block rounded-full border border-lune/70 px-3 py-1 text-sm text-lune">
        ✷ {t.bigEnigma} · {en.domain[lang]}
      </p>
      <h4 className="mt-3 font-display text-2xl font-bold">{en.title[lang]}</h4>
      <p className="mt-2 text-brume">{en.levels[level].intro[lang]}</p>
      {solved && (
        <p className="mt-3 text-lune">
          <span aria-hidden="true">✔ </span>
          {t.solvedWith} <strong className="font-mono">{solved}</strong>
        </p>
      )}
      {state === "locked" ? (
        <p className="mt-4 text-[#ff9b8a]">
          <span aria-hidden="true">🔒 </span>
          {t.lockedMsg}
        </p>
      ) : (
        <button type="button" onClick={onOpen} className={`${btnPrimary} mt-6`}>
          {t.open}
        </button>
      )}
    </article>
  );
}

// ——— F. Victoire
function Victory({ lang, t, save, onReplay }: { lang: Locale; t: EscapeDict; save: Save; onReplay: () => void }) {
  const character = save.character ?? "elissa";
  const level: Level = save.level ?? "avance";
  // Les indices offerts par le personnage ne comptent pas.
  const hints = (Object.keys(enigmas) as EnigmaId[]).reduce(
    (n, id) => n + Math.max(0, (save.hints[id] ?? 0) - (enigmas[id].levels[level].free ? 1 : 0)),
    0,
  );
  return (
    <section className="relative mx-auto max-w-6xl px-4 py-14 sm:px-6">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <span className="escape-moon absolute start-1/2 top-10 h-40 w-40 -translate-x-1/2 rounded-full bg-lune shadow-[0_0_120px_50px_rgba(246,201,69,0.35)] rtl:translate-x-1/2" />
        {Array.from({ length: 18 }, (_, i) => (
          <span
            key={i}
            className="escape-twinkle absolute text-lune"
            style={{ left: `${(i * 37) % 100}%`, top: `${(i * 23) % 60}%`, animationDelay: `${(i % 6) * 0.3}s` }}
          >
            ✦
          </span>
        ))}
      </div>
      <div className="relative pt-44 text-center">
        <p className="inline-block rounded-full border border-lune/70 px-4 py-1 text-sm text-lune">{t.badge}</p>
        <h2 id="escape-screen-title" tabIndex={-1} className="mt-4 font-display text-4xl font-bold sm:text-5xl">
          {t.victoryTitle}
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-sable/90">{t.victoryLead}</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Portrait who={character} className="h-16 w-16" />
          <p className="text-start">
            <span className="block text-sm text-brume">{t.missionBy}</span>
            <strong className="font-display text-xl">{characters[character].name[lang]}</strong>
          </p>
        </div>
      </div>

      <div className="relative mt-12 grid gap-8 lg:grid-cols-[minmax(0,320px)_1fr]">
        <TunisiaMap lang={lang} stateOf={() => "done"} selected={0} onSelect={() => {}} label={t.victoryTitle} insetLabel={t.greaterTunis} />
        <div>
          <h3 className="font-display text-2xl font-bold">{t.recap}</h3>
          <p className="mt-1 text-brume">
            {t.level} {levelInfo[level].name[lang]} · {save.done.length} / {TOTAL_STAGES} {t.restored} · {hints} {t.hintsUsed}
          </p>
          <ol className="mt-5 space-y-4">
            {(Object.keys(enigmas) as EnigmaId[]).map((id, i) => (
              <li key={id} className={card}>
                <p className="text-sm" style={{ color: chapterColor[(i + 1) as Chapter] }}>
                  {t.chapter} {i + 1} · {enigmas[id].domain[lang]} · {stages[enigmaStageId[id] - 1].governorate[lang]}
                </p>
                <p className="mt-1 font-display text-xl font-bold">
                  {enigmas[id].title[lang]} —{" "}
                  <span className="font-mono text-lune" dir="ltr">
                    {save.solved[id] ?? "—"}
                  </span>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-sable/90">
                  <strong>
                    <span aria-hidden="true">🛡️ </span>
                    {t.protectTitle} :
                  </strong>{" "}
                  {enigmas[id].levels[level].protection[lang]}
                </p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href={`/${lang}/salles/tunisie`} className={btnPrimary}>
              {t.backMuseum}
            </Link>
            <button type="button" onClick={onReplay} className={btnSecondary}>
              {t.replay}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
