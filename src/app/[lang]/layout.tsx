import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Atkinson_Hyperlegible, Cormorant_Garamond, IBM_Plex_Mono, IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import "../globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnalyticsConsentBanner } from "@/components/AnalyticsConsent";
import { dirOf, getDict, isLocale, locales } from "@/i18n/dict";
import { getExhibits } from "@/lib/museum";

const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-serif",
  display: "swap",
});
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-plex-mono", display: "swap" });
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});
const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-atkinson",
  display: "swap",
});

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

export async function generateMetadata({ params }: LayoutProps<"/[lang]">): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const t = getDict(lang);
  return {
    title: { default: `${t.siteName} — ${t.tagline}`, template: `%s · ${t.siteName}` },
    description: t.home.lead,
    alternates: { languages: { fr: "/fr", ar: "/ar" } },
  };
}

export default async function LangLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const t = getDict(lang);
  const total = (await getExhibits()).length;

  return (
    <html
      lang={lang}
      dir={dirOf(lang)}
      className={`${serif.variable} ${inter.variable} ${plexMono.variable} ${arabic.variable} ${atkinson.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Intro « porte » déjà vue dans cette session : on la masque avant le premier rendu */}
        <script
          dangerouslySetInnerHTML={{
            __html: "try{sessionStorage.getItem('door-seen')&&document.documentElement.classList.add('door-seen')}catch(e){}",
          }}
        />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#contenu"
          className="sr-only z-50 rounded-lg bg-brass-500 px-4 py-2 font-semibold text-navy-900 focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
        >
          {t.skip}
        </a>
        <Header lang={lang} t={t} total={total} />
        <main id="contenu" className="flex-1">
          {children}
        </main>
        <Footer lang={lang} t={t} />
        <AnalyticsConsentBanner lang={lang} />
        {/* Emplacement réservé : widget flottant (guide IA, défi d'un·e coéquipier·e) */}
        <div id="widget-slot" />
      </body>
    </html>
  );
}
