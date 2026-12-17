"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { Eye, Gem, Target } from "lucide-react";
import { Cairo, Fraunces, Manrope } from "next/font/google";
// Change this path to where your API slice lives
import { useGetAboutUsQuery, type ILocalizedText } from "@/store/aboutUsApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const cairo = Cairo({ subsets: ["arabic", "latin"] });

type Lang = "en" | "ar";

// Follows <html lang="..." dir="..."> and re-renders when either one changes
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang", "dir"],
  });
  return () => observer.disconnect();
};

const getPageLang = (): Lang => {
  const { lang, dir } = document.documentElement;
  return lang.toLowerCase().startsWith("ar") || dir === "rtl" ? "ar" : "en";
};

const getServerLang = (): Lang => "en";

// Fixed UI text that does not come from the API
const UI = {
  en: {
    tabs: ["About Us", "Why ATIS", "Our Management", "Our Team"],
    brand: "AL THARWANEYA INTEGRATED SOLUTIONS",
    loading: "Loading…",
    error: "We couldn't load this section.",
    retry: "Try again",
    empty: "No content has been added yet.",
  },
  ar: {
    tabs: ["من نحن", "لماذا ATIS", "إدارتنا", "فريقنا"],
    brand: "الثروانية للحلول المتكاملة",
    loading: "جارٍ التحميل…",
    error: "تعذّر تحميل هذا القسم.",
    retry: "حاول مرة أخرى",
    empty: "لم تتم إضافة أي محتوى بعد.",
  },
};

const TAB_LINKS = ["#about", "#why", "#our-management", "#our-team"];

const ICONS: Record<string, React.ElementType> = {
  target: Target,
  eye: Eye,
  gem: Gem,
};
const FALLBACK_ICONS = [Target, Eye, Gem];

// Turns a relative upload path from the backend into a full URL
const resolveImage = (path?: string) => {
  if (!path) return "/img/about/1.webp";
  if (/^https?:\/\//.test(path)) return path;
  try {
    const { origin } = new URL(process.env.NEXT_PUBLIC_API_URL ?? "");
    return new URL(path, origin).href;
  } catch {
    return path.startsWith("/") ? path : `/${path}`;
  }
};

const Skeleton = () => (
  <div
    aria-hidden
    className="relative animate-pulse motion-reduce:animate-none"
  >
    <div className="rounded bg-white/10 mx-auto mt-2 h-9 w-48" />
    <div className="rounded bg-white/10 mt-10 h-64 w-full sm:h-80 lg:h-115" />
    <div className="mx-auto mt-14 grid max-w-7xl gap-12 px-5 lg:grid-cols-2 lg:gap-14 lg:px-10">
      <div className="space-y-4">
        <div className="rounded bg-white/10 h-8 w-4/5" />
        <div className="rounded bg-white/10 h-4 w-full" />
        <div className="rounded bg-white/10 h-4 w-full" />
        <div className="rounded bg-white/10 h-4 w-2/3" />
      </div>
      <div className="space-y-9">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex gap-4">
            <div className="rounded bg-white/10 h-11 w-11 shrink-0" />
            <div className="flex-1 space-y-3">
              <div className="rounded bg-white/10 h-5 w-1/3" />
              <div className="rounded bg-white/10 h-3 w-full" />
              <div className="rounded bg-white/10 h-3 w-3/4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const AboutUs = ({ lang: langProp }: { lang?: Lang }) => {
  const pageLang = useSyncExternalStore(subscribe, getPageLang, getServerLang);
  const lang = langProp ?? pageLang; // a passed prop wins over the page
  const { data, isLoading, isError, refetch } = useGetAboutUsQuery();
  const about = data?.find((item) => !item.isDeleted);

  const isAr = lang === "ar";
  const ui = UI[lang];
  const tr = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en?.trim() || "";

  const bodyFont = isAr ? cairo.className : manrope.className;
  const headingFont = isAr ? cairo.className : fraunces.className;
  const imageSrc = resolveImage(about?.img);

  return (
    // pl-28 = sidebar width, on the left in both languages
    <section
      id="about"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${bodyFont} relative overflow-hidden bg-neutral-950 pb-24 pt-0 text-white lg:pl-28`}
    >
      <style>{`
        @keyframes about-marquee {
          from { transform: translate3d(0, 0, 0); }
          to   { transform: translate3d(-50%, 0, 0); }
        }
      `}</style>

      {/* background glow */}
      <div className="pointer-events-none absolute left-1/2 top-40 h-120 w-120 -translate-x-1/2 rounded-full bg-[#4169E1]/20 blur-[140px] lg:left-[calc(50%+3.5rem)]" />

      {/* ---------- Top tab bar ---------- */}
      <nav className="relative flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-5 py-8 sm:gap-x-8">
        {ui.tabs.map((label, i) => (
          <div key={TAB_LINKS[i]} className="flex items-center gap-4 sm:gap-8">
            <a
              href={TAB_LINKS[i]}
              className={`text-sm font-medium text-white/70 transition hover:text-[#4169E1] sm:text-base ${isAr ? "" : "tracking-wide"}`}
            >
              {label}
            </a>
            {i !== ui.tabs.length - 1 && (
              <span className="h-2.5 w-2.5 rounded-full bg-[#4169E1]/60 shadow-[0_0_10px_2px_rgba(65,105,225,0.5)]" />
            )}
          </div>
        ))}
      </nav>

      <div className="relative h-px w-full bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />
      <div className="relative mx-auto h-20 w-px bg-linear-to-b from-[#4169E1] to-transparent" />

      {isLoading ? (
        <div role="status">
          <span className="sr-only">{ui.loading}</span>
          <Skeleton />
        </div>
      ) : isError && !about ? (
        <div className="relative py-24 text-center">
          <p className="text-white/60">{ui.error}</p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 rounded-lg bg-[#4169E1] px-5 py-2 text-sm font-semibold"
          >
            {ui.retry}
          </button>
        </div>
      ) : !about ? (
        <p className="relative py-24 text-center text-white/60">{ui.empty}</p>
      ) : (
        <>
          {/* ---------- Heading ---------- */}
          <div className="relative mx-auto max-w-4xl px-5 text-center">
            <h1
              className={`${headingFont} mt-2 text-xl font-semibold leading-tight sm:text-3xl lg:text-4xl`}
            >
              {tr(about.title)}
            </h1>
          </div>

          {/* ---------- Full width image ---------- */}
          <div className="relative mt-10 h-64 w-full sm:h-80 lg:h-115">
            <Image
              src={imageSrc}
              alt={tr(about.title)}
              fill
              priority
              sizes="100vw"
              unoptimized={imageSrc.startsWith("http")}
              className="object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-neutral-950 via-neutral-950/20 to-transparent" />
          </div>

          {/* ---------- About | divider | highlights ---------- */}
          <div className="relative mx-auto mt-14 grid max-w-7xl gap-12 px-5 lg:grid-cols-[1fr_auto_1fr] lg:gap-14 lg:px-10">
            <div>
              <h2
                className={`${headingFont} mt-3 text-2xl font-semibold leading-snug sm:text-3xl`}
              >
                {tr(about.subTitle)}
              </h2>
              <p className="mt-5 whitespace-pre-line text-sm leading-7 text-white/60">
                {tr(about.shortDesc)}
              </p>
            </div>

            <div className="h-px w-full bg-linear-to-r from-transparent via-[#4169E1]/60 to-transparent lg:h-auto lg:w-px lg:bg-linear-to-b" />

            <div className="space-y-9">
              {tr(about.highlightsTitle) && (
                <h2 className={`${headingFont} text-2xl font-semibold`}>
                  {tr(about.highlightsTitle)}
                </h2>
              )}

              {about.highlights?.map((h, i) => {
                const Icon =
                  ICONS[h.icon?.toLowerCase()] ??
                  FALLBACK_ICONS[i % FALLBACK_ICONS.length];

                return (
                  <div key={i} className="flex gap-4">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[#4169E1]/15 text-[#8aa4ff]">
                      <Icon size={20} />
                    </div>
                    <div>
                      <h3 className={`${headingFont} text-lg font-semibold`}>
                        {tr(h.title)}
                      </h3>
                      <p className="mt-1.5 text-sm leading-7 text-white/60">
                        {tr(h.desc)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}

      {/* ---------- Watermark: slides left in English, right in Arabic ---------- */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 select-none lg:left-28"
      >
        {/* dir="ltr" keeps the -50% loop seamless in both languages */}
        <div
          dir="ltr"
          className="overflow-hidden mask-[linear-gradient(to_right,transparent,black_15%,black_85%,transparent)]"
        >
          <div
            className={`flex w-max animate-[about-marquee_90s_linear_infinite] will-change-transform motion-reduce:animate-none ${isAr ? "[animation-direction:reverse]" : ""}`}
          >
            {[0, 1].map((g) => (
              <div key={g} className="flex shrink-0">
                {Array.from({ length: 8 }).map((_, i) => (
                  <span
                    key={i}
                    dir={isAr ? "rtl" : "ltr"}
                    className={`${headingFont} whitespace-nowrap px-10 text-[5rem] font-bold uppercase leading-tight text-[#4169E1]/15`}
                  >
                    {ui.brand}
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutUs;
