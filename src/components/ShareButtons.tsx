"use client";

type Props = { title: string; path: string; lang: "fr" | "ar" };

export function ShareButtons({ title, path, lang }: Props) {
  const labels = lang === "ar"
    ? { heading: "مشاركة هذا المعرض", facebook: "Facebook", linkedin: "LinkedIn" }
    : { heading: "Partager cette exposition", facebook: "Facebook", linkedin: "LinkedIn" };

  function openShare(network: "facebook" | "linkedin") {
    const url = new URL(path, window.location.origin).toString();
    const target = network === "facebook"
      ? "https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url)
      : "https://www.linkedin.com/sharing/share-offsite/?url=" + encodeURIComponent(url);
    // No social SDK/widget or third-party request is loaded before an explicit click.
    window.open(target, "_blank", "noopener,noreferrer");
  }

  return (
    <section className="mt-5" aria-label={labels.heading + ": " + title} dir={lang === "ar" ? "rtl" : "ltr"}>
      <p className="text-xs font-semibold tracking-wide text-grey-500">{labels.heading}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <button type="button" onClick={() => openShare("facebook")} className="min-h-10 rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-navy-900 transition hover:border-navy-900 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-museum-blue">{labels.facebook}</button>
        <button type="button" onClick={() => openShare("linkedin")} className="min-h-10 rounded-full border border-stone-300 px-4 py-2 text-sm font-semibold text-navy-900 transition hover:border-navy-900 hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-museum-blue">{labels.linkedin}</button>
      </div>
    </section>
  );
}
