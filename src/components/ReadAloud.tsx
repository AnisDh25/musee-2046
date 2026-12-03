"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/data/museum";

const noopSubscribe = () => () => {};

export function ReadAloud({
  text,
  lang,
  labels,
  className = "inline-flex items-center gap-3 rounded-full bg-navy-900 py-2 ps-2 pe-5 text-sm font-semibold text-stone-100 hover:bg-navy-700",
}: {
  text: string;
  lang: Locale;
  labels: { listen: string; stop: string };
  className?: string;
}) {
  const supported = useSyncExternalStore(
    noopSubscribe,
    () => "speechSynthesis" in window,
    () => false,
  );
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);

  if (!supported) return null;

  const toggle = () => {
    const synth = window.speechSynthesis;
    if (speaking) {
      synth.cancel();
      setSpeaking(false);
      return;
    }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang === "ar" ? "ar-TN" : "fr-FR";
    const voice = synth.getVoices().find((v) => v.lang.startsWith(lang));
    if (voice) u.voice = voice;
    u.rate = 0.95;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    synth.speak(u);
    setSpeaking(true);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={speaking}
      className={className}
    >
      <span aria-hidden="true" className="grid h-8 w-8 place-items-center rounded-full bg-brass-500 text-navy-900">
        {speaking ? (
          <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor">
            <rect x="3" y="3" width="3.5" height="10" />
            <rect x="9.5" y="3" width="3.5" height="10" />
          </svg>
        ) : (
          <svg viewBox="0 0 16 16" className="h-3 w-3 rtl:-scale-x-100" fill="currentColor">
            <path d="M4 2.5v11l9-5.5z" />
          </svg>
        )}
      </span>
      {speaking ? labels.stop : labels.listen}
    </button>
  );
}
