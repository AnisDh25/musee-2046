"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import type { Locale } from "@/data/museum";

const noopSubscribe = () => () => {};

export function ReadAloud({
  text,
  lang,
  labels,
}: {
  text: string;
  lang: Locale;
  labels: { listen: string; stop: string };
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
      className="inline-flex items-center gap-2 rounded-full bg-lune px-5 py-2.5 font-semibold text-nuit hover:brightness-110"
    >
      <span aria-hidden="true">{speaking ? "■" : "🔊"}</span>
      {speaking ? labels.stop : labels.listen}
    </button>
  );
}
