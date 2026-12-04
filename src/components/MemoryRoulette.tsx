"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import type { Exhibit, Locale, Salle } from "@/data/museum";
import { markRestored, RESTORED_EVENT } from "@/components/memory-store";
import { imageFor } from "@/data/images";
import type { Dict } from "@/i18n/dict";
import { useAccount } from "@/lib/use-account";
import { LoginRequired } from "./auth/LoginRequired";
import {
  canEarnChips,
  emptyMemoryChipProfile,
  getMemoryChipSnapshot,
  parseMemoryChipProfile,
  saveMemoryChipProfile,
  subscribeMemoryChipProfile,
  type MemoryChipProfile,
} from "@/lib/memory-chips";

type Pick = { room: Salle; exhibit: Exhibit; reason: "first" | "related" | "room" | "novelty" };

const EMPTY_PROFILE_SNAPSHOT = JSON.stringify(emptyMemoryChipProfile());

function randomIndex(length: number) {
  if (length < 2) return 0;
  if (!globalThis.crypto?.getRandomValues) return Math.floor(Math.random() * length);
  const values = new Uint32Array(1);
  globalThis.crypto.getRandomValues(values);
  return values[0] % length;
}

function getRestoredSnapshot() {
  try { return localStorage.getItem("musee2046-restored") ?? "[]"; } catch { return "[]"; }
}

function parseRestored(snapshot: string) {
  try {
    const ids: unknown = JSON.parse(snapshot);
    return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : [];
  } catch {
    return [];
  }
}

function subscribeRestored(callback: () => void) {
  window.addEventListener(RESTORED_EVENT, callback);
  window.addEventListener("storage", callback);
  return () => {
    window.removeEventListener(RESTORED_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function MemoryRoulette({
  lang,
  rooms,
  exhibits,
  copy,
  account: accountCopy,
}: {
  lang: Locale;
  account: Dict["compte"];
  rooms: Salle[];
  exhibits: Exhibit[];
  copy: {
    eyebrow: string;
    title: string;
    lead: string;
    wheelLabel: string;
    spin: string;
    spinning: string;
    room: string;
    picks: string;
    chips: string;
    chipNote: string;
    curator: string;
    recommendation: string;
    curatorIntro: string;
    curatorFirst: string;
    curatorRelated: string;
    curatorNewRoom: string;
    curatorNovelty: string;
    dealerTitle: string;
    dealerIntro: string;
    dealerInput: string;
    dealerPlaceholder: string;
    dealerSubmit: string;
    dealerLoading: string;
    dealerResponse: string;
    dealerError: string;
    dealerSetup: string;
    dealerRateLimit: string;
    dealerPrivacy: string;
    future: string;
    historical: string;
    restore: string;
    restored: string;
    alreadyRewarded: string;
    explore: string;
    prompt: string;
    noExhibits: string;
    safety: string;
    return: string;
  };
}) {
  const account = useAccount();
  const profileSnapshot = useSyncExternalStore(subscribeMemoryChipProfile, getMemoryChipSnapshot, () => EMPTY_PROFILE_SNAPSHOT);
  const restoredSnapshot = useSyncExternalStore(subscribeRestored, getRestoredSnapshot, () => "[]");
  const profile: MemoryChipProfile = useMemo(() => parseMemoryChipProfile(profileSnapshot), [profileSnapshot]);
  const restoredIds = useMemo(() => parseRestored(restoredSnapshot), [restoredSnapshot]);
  const [spinning, setSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [pick, setPick] = useState<Pick | null>(null);
  const [question, setQuestion] = useState("");
  const [dealerAnswer, setDealerAnswer] = useState("");
  const [dealerError, setDealerError] = useState("");
  const [dealerLoading, setDealerLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const wheelRooms = useMemo(() => rooms.filter((room) => exhibits.some((exhibit) => exhibit.salle === room.slug)), [rooms, exhibits]);
  const wheelBackground = useMemo(() => {
    if (!wheelRooms.length) return "#101d2a";
    const segment = 360 / wheelRooms.length;
    const wedges = wheelRooms.map((room, index) => `color-mix(in srgb, ${room.couleur} 42%, #101d2a) ${index * segment}deg ${(index + 1) * segment - 1.5}deg`);
    return `conic-gradient(${wedges.join(", ")})`;
  }, [wheelRooms]);

  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  function spin() {
    if (spinning || !wheelRooms.length) return;
    const roomIndex = randomIndex(wheelRooms.length);
    const room = wheelRooms[roomIndex];
    const segment = 360 / wheelRooms.length;
    const target = (360 - (roomIndex * segment + segment / 2) + 360) % 360;
    const current = ((rotation % 360) + 360) % 360;
    setRotation(rotation + 5 * 360 + ((target - current + 360) % 360));
    setPick(null);
    setQuestion("");
    setDealerAnswer("");
    setDealerError("");
    setSpinning(true);

    const inRoom = exhibits.filter((exhibit) => exhibit.salle === room.slug);
    const restored = new Set(restoredIds);
    const unvisited = inRoom.filter((exhibit) => !restored.has(exhibit.id));
    let candidates = unvisited.length ? unvisited : inRoom;
    if (candidates.length > 1 && profile.lastExhibit) {
      const withoutLast = candidates.filter((exhibit) => exhibit.id !== profile.lastExhibit);
      if (withoutLast.length) candidates = withoutLast;
    }

    const history = exhibits.filter((exhibit) => restored.has(exhibit.id));
    const tagCounts = new Map<string, number>();
    for (const exhibit of history) for (const tag of exhibit.tags) tagCounts.set(tag, (tagCounts.get(tag) ?? 0) + 1);
    const futureHistory = history.filter((exhibit) => exhibit.futur).length;
    const pastHistory = history.length - futureHistory;
    const scored = candidates.map((exhibit) => ({
      exhibit,
      score: exhibit.tags.reduce((score, tag) => score + (tagCounts.get(tag) ?? 0) * 3, 0)
        + (history.length && exhibit.futur === (futureHistory > pastHistory) ? 1 : 0),
      sharedTheme: exhibit.tags.some((tag) => tagCounts.has(tag)),
    }));
    const highScore = Math.max(...scored.map((entry) => entry.score));
    const best = scored.filter((entry) => entry.score === highScore);
    const chosen = best[randomIndex(best.length)].exhibit;
    const reason: Pick["reason"] = history.length === 0
      ? "first"
      : chosen.tags.some((tag) => tagCounts.has(tag))
        ? "related"
        : history.some((exhibit) => exhibit.salle === room.slug)
          ? "room"
          : "novelty";
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 3000;
    timer.current = setTimeout(() => {
      setPick({ room, exhibit: chosen, reason });
      setSpinning(false);
      const nextProfile: MemoryChipProfile = {
        ...profile,
        picks: profile.picks + 1,
        lastRoom: room.slug,
        lastExhibit: chosen.id,
      };
      saveMemoryChipProfile(nextProfile);
    }, duration);
  }

  function restore(exhibit: Exhibit) {
    if (!canEarnChips() || profile.claimedIds.includes(exhibit.id)) return;
    markRestored(exhibit.id);
    const nextProfile: MemoryChipProfile = {
      ...profile,
      chips: profile.chips + 1,
      claimedIds: [...profile.claimedIds, exhibit.id],
    };
    saveMemoryChipProfile(nextProfile);
  }

  async function askDealer(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!pick || dealerLoading || question.trim().length < 2) return;
    setDealerLoading(true);
    setDealerAnswer("");
    setDealerError("");
    try {
      const response = await fetch("/api/curator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exhibitId: pick.exhibit.id, question: question.trim(), lang }),
      });
      const payload = await response.json().catch(() => ({})) as { answer?: string; error?: string };
      if (!response.ok || !payload.answer) {
        setDealerError(payload.error === "AI_NOT_CONFIGURED" ? copy.dealerSetup
          : payload.error === "RATE_LIMITED" ? copy.dealerRateLimit
            : copy.dealerError);
        return;
      }
      setDealerAnswer(payload.answer);
      setQuestion("");
    } catch {
      setDealerError(copy.dealerError);
    } finally {
      setDealerLoading(false);
    }
  }

  const why = pick
    ? pick.reason === "first" ? copy.curatorFirst
      : pick.reason === "related" ? copy.curatorRelated
        : pick.reason === "room" ? copy.curatorNewRoom
          : copy.curatorNovelty
    : copy.prompt;
  const exhibitImage = pick ? imageFor(pick.exhibit.id) : null;
  const rewarded = pick ? profile.claimedIds.includes(pick.exhibit.id) : false;

  return (
    <div className="bg-stone-100">
      <section className="dark-zone bg-zellige relative isolate overflow-hidden">
        <div className="mx-auto max-w-[90rem] px-4 py-14 sm:px-6 md:py-20 lg:px-10">
          <p className="eyebrow text-brass-500">{copy.eyebrow}</p>
          <h1 className="mt-5 max-w-4xl font-display text-5xl leading-[1.05] font-semibold text-white sm:text-7xl">{copy.title}</h1>
          <p className="mt-5 max-w-3xl text-lg leading-relaxed text-stone-200">{copy.lead}</p>
          <div className="mt-8 flex flex-wrap gap-3 text-sm">
            <span className="rounded-full border border-white/15 bg-navy-700/70 px-4 py-2 text-stone-100">
              <strong className="me-2 text-brass-500">{profile.picks}</strong>{copy.picks}
            </span>
            <span className="rounded-full border border-white/15 bg-navy-700/70 px-4 py-2 text-stone-100">
              <strong className="me-2 text-brass-500">{profile.chips}</strong>{copy.chips}
              <span className="ms-2 text-stone-200/60">· {copy.chipNote}</span>
            </span>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-[90rem] gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[minmax(20rem,0.9fr)_1.1fr] lg:items-center lg:px-10 lg:py-16">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-4 flex items-center justify-between border-b border-sand-400/70 pb-3 text-xs font-semibold uppercase tracking-[0.16em] text-grey-500">
            <span>{copy.room}</span>
            <span className="font-mono tracking-normal text-brass-600">2046 / {String(wheelRooms.length).padStart(2, "0")}</span>
          </div>
          <div className="relative mx-auto aspect-square w-full max-w-[24rem] rounded-full border border-sand-400/70 bg-white p-2 shadow-[0_22px_55px_-38px_rgba(16,29,42,0.65)] [container-type:inline-size]">
            <span aria-hidden="true" className="absolute start-1/2 top-1 z-20 -translate-x-1/2 border-x-[0.8rem] border-t-[1.35rem] border-x-transparent border-t-brass-500 drop-shadow-md" />
            <div
              role="img"
              aria-label={copy.wheelLabel}
              className="absolute inset-3 rounded-full border-[8px] border-navy-900 shadow-[inset_0_0_0_2px_rgba(183,155,105,.7),0_15px_32px_-22px_rgba(16,29,42,.7)] ring-2 ring-brass-500/60"
              style={{
                background: wheelBackground,
                transform: `rotate(${rotation}deg)`,
                transition: "transform 3s cubic-bezier(0.12, 0.72, 0.08, 1)",
              }}
            >
              {wheelRooms.map((room, index) => {
                const angle = (index * 360) / wheelRooms.length + 180 / wheelRooms.length;
                return (
                  <span
                    key={room.slug}
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 grid h-7 w-7 place-items-center rounded-full border border-brass-500/70 bg-navy-900 font-mono text-[0.65rem] text-stone-100 shadow-md"
                    style={{ transform: `translate(-50%, -50%) rotate(${angle}deg) translateY(-32cqw) rotate(-${angle}deg)` }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                );
              })}
              <div className="absolute inset-[29%] grid place-items-center rounded-full border-[5px] border-brass-500 bg-navy-900 text-center text-white shadow-xl ring-4 ring-navy-900/40">
                <span className="font-mono text-xs tracking-[0.3em] text-brass-500">MUSÉE</span>
                <span className="font-display text-3xl font-semibold">2046</span>
              </div>
            </div>
          </div>
          <ul className="mt-7 grid grid-cols-2 gap-2 sm:grid-cols-3" aria-label={copy.wheelLabel}>
            {wheelRooms.map((room, index) => (
              <li key={room.slug} className="flex min-w-0 items-center gap-2 rounded-md border border-stone-200 bg-white px-3 py-2 text-xs text-charcoal">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: room.couleur }} aria-hidden="true" />
                <span className="truncate"><span className="me-1 font-mono text-grey-500">{index + 1}.</span>{room.nom[lang]}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-[0_18px_50px_-32px_rgba(16,29,42,0.5)] sm:p-9">
          <p className="eyebrow text-museum-blue">{copy.curator}</p>
          <h2 className="mt-4 font-display text-3xl font-semibold text-charcoal sm:text-4xl">{copy.recommendation}</h2>
          <p className="mt-3 leading-relaxed text-charcoal/70">{copy.curatorIntro}</p>
          <p className="mt-5 leading-relaxed text-charcoal/70" aria-live="polite">{why}</p>
          <button
            type="button"
            onClick={spin}
            disabled={spinning || wheelRooms.length === 0}
            className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-navy-900 px-7 py-3 font-semibold text-white transition hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-brass-500" stroke="currentColor" strokeWidth="1.6">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 3v18M3 12h18M5.64 5.64l12.72 12.72M18.36 5.64 5.64 18.36" />
              <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
            </svg>
            {spinning ? copy.spinning : copy.spin}
          </button>

          {pick && (
            <article className="mt-8 overflow-hidden rounded-xl border border-stone-200 bg-stone-100">
              <div className="grid sm:grid-cols-[10rem_1fr]">
                <div className="relative min-h-44 bg-navy-700">
                  {exhibitImage && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img src={exhibitImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
                  )}
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-navy-900 to-transparent px-4 pb-3 pt-10 font-mono text-xl text-white" dir="ltr">{pick.exhibit.annee}</span>
                </div>
                <div className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-museum-blue">{copy.room} · {pick.room.nom[lang]}</p>
                  <h3 className="mt-2 font-display text-2xl font-semibold text-charcoal">{pick.exhibit.titre[lang]}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-charcoal/75">{pick.exhibit.resume[lang]}</p>
                  <p className="mt-3 text-xs font-medium text-grey-500">{pick.exhibit.futur ? copy.future : copy.historical}</p>
                  {account.status === "guest" && !rewarded && (
                    <LoginRequired lang={lang} copy={accountCopy} message={accountCopy.loginToEarn} className="mt-5" />
                  )}
                  <div className="mt-5 flex flex-wrap gap-3">
                    {(account.status === "user" || rewarded) && (
                      <button
                        type="button"
                        onClick={() => restore(pick.exhibit)}
                        disabled={rewarded}
                        className="inline-flex min-h-10 items-center justify-center rounded-full bg-brass-500 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-[#c7ad7d] disabled:cursor-default disabled:bg-stone-200 disabled:text-charcoal"
                      >
                        {rewarded ? copy.alreadyRewarded : copy.restore}
                      </button>
                    )}
                    <Link href={`/${lang}/expo/${pick.exhibit.id}`} className="inline-flex min-h-10 items-center justify-center rounded-full border border-navy-900 px-4 py-2 text-sm font-semibold text-navy-900 hover:bg-navy-900 hover:text-white">
                      {copy.explore}
                    </Link>
                  </div>
                  {rewarded && <p className="mt-3 text-sm font-medium text-museum-blue">{copy.restored}</p>}
                </div>
              </div>
            </article>
          )}
          {pick && (
            <section className="mt-6 rounded-xl border border-navy-900/10 bg-stone-100 p-5" aria-labelledby="dealer-title">
              <h3 id="dealer-title" className="font-display text-2xl font-semibold text-charcoal">{copy.dealerTitle}</h3>
              <p className="mt-2 text-sm leading-relaxed text-charcoal/70">{copy.dealerIntro}</p>
              <form onSubmit={askDealer} className="mt-4">
                <label htmlFor="dealer-question" className="block text-sm font-semibold text-charcoal">{copy.dealerInput}</label>
                <textarea
                  id="dealer-question"
                  value={question}
                  onChange={(event) => setQuestion(event.target.value)}
                  maxLength={600}
                  minLength={2}
                  required
                  rows={3}
                  placeholder={copy.dealerPlaceholder}
                  className="mt-2 w-full resize-y rounded-xl border border-stone-200 bg-white px-4 py-3 text-charcoal placeholder:text-grey-500 focus:border-museum-blue focus:outline-none focus:ring-2 focus:ring-museum-blue/30"
                />
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <button type="submit" disabled={dealerLoading || question.trim().length < 2} className="inline-flex min-h-10 items-center justify-center rounded-full bg-navy-900 px-5 py-2 text-sm font-semibold text-white hover:bg-navy-700 disabled:cursor-wait disabled:opacity-60">
                    {dealerLoading ? copy.dealerLoading : copy.dealerSubmit}
                  </button>
                  <p className="text-xs text-grey-500">{copy.dealerPrivacy}</p>
                </div>
              </form>
              {dealerError && <p role="alert" className="mt-4 rounded-lg border border-[#b04646]/30 bg-[#b04646]/5 px-4 py-3 text-sm text-[#8b3030]">{dealerError}</p>}
              {dealerAnswer && (
                <div className="mt-5 rounded-lg border-s-4 border-brass-500 bg-white px-4 py-4" aria-live="polite">
                  <p className="text-xs font-semibold uppercase tracking-wider text-museum-blue">{copy.dealerResponse}</p>
                  <p className="mt-2 whitespace-pre-wrap leading-relaxed text-charcoal">{dealerAnswer}</p>
                </div>
              )}
            </section>
          )}
          {!wheelRooms.length && <p className="mt-6 text-sm text-charcoal/70">{copy.noExhibits}</p>}
        </div>
      </section>

      <section className="border-y border-stone-200 bg-stone-200/40">
        <div className="mx-auto flex max-w-[90rem] flex-col gap-4 px-4 py-6 text-sm text-charcoal/70 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-10">
          <p>{copy.safety}</p>
          <Link href={`/${lang}`} className="shrink-0 font-semibold text-navy-900 underline decoration-brass-500 decoration-2 underline-offset-4">{copy.return}</Link>
        </div>
      </section>
    </div>
  );
}
