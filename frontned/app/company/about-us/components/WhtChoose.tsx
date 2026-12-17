"use client";

import { useSyncExternalStore } from "react";
import {
  Clock,
  Headset,
  MessagesSquare,
  Rocket,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";
import { Cairo, Fraunces, Manrope } from "next/font/google";
// Change this path to where your API slice lives
import {
  useGetWhyChooseUsQuery,
  type ILocalizedText,
} from "@/store/whyChooseUsApi";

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
    loading: "Loading…",
    error: "We couldn't load this section.",
    retry: "Try again",
    empty: "No content has been added yet.",
  },
  ar: {
    loading: "جارٍ التحميل…",
    error: "تعذّر تحميل هذا القسم.",
    retry: "حاول مرة أخرى",
    empty: "لم تتم إضافة أي محتوى بعد.",
  },
};

const ICONS: Record<string, LucideIcon> = {
  users: Users,
  shieldcheck: ShieldCheck,
  clock: Clock,
  messagessquare: MessagesSquare,
  rocket: Rocket,
  headset: Headset,
};
const FALLBACK_ICONS = Object.values(ICONS);

// Accepts "ShieldCheck", "shield-check" or "shield_check"
const getIcon = (name: string | undefined, index: number) =>
  ICONS[(name ?? "").toLowerCase().replace(/[^a-z]/g, "")] ??
  FALLBACK_ICONS[index % FALLBACK_ICONS.length];

const gradient =
  "bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent";

// Colors the highlight word inside the title, or adds it after the title
const renderTitle = (title: string, highlight: string) => {
  if (!highlight) return title;

  const start = title.indexOf(highlight);
  if (start === -1) {
    return (
      <>
        {title} <span className={gradient}>{highlight}</span>
      </>
    );
  }

  return (
    <>
      {title.slice(0, start)}
      <span className={gradient}>{highlight}</span>
      {title.slice(start + highlight.length)}
    </>
  );
};

const Skeleton = () => (
  <div aria-hidden className="animate-pulse motion-reduce:animate-none">
    <div className="mx-auto mt-8 flex max-w-2xl flex-col items-center gap-4">
      <div className="rounded bg-white/10 h-9 w-72 max-w-full" />
      <div className="rounded bg-white/10 h-4 w-full" />
      <div className="rounded bg-white/10 h-4 w-2/3" />
    </div>
    <div className="mt-14 grid gap-px overflow-hidden rounded-2xl sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="p-7 outline-1 outline-white/10">
          <div className="rounded bg-white/10 h-12 w-12" />
          <div className="rounded bg-white/10 mt-5 h-5 w-1/2" />
          <div className="rounded bg-white/10 mt-4 h-3 w-full" />
          <div className="rounded bg-white/10 mt-3 h-3 w-4/5" />
        </div>
      ))}
    </div>
  </div>
);

const WhyChoose = ({ lang: langProp }: { lang?: Lang }) => {
  const pageLang = useSyncExternalStore(subscribe, getPageLang, getServerLang);
  const lang = langProp ?? pageLang;

  const { data, isLoading, isError, refetch } = useGetWhyChooseUsQuery();
  const content = data?.find((item) => !item.isDeleted);

  const isAr = lang === "ar";
  const ui = UI[lang];
  const tr = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en?.trim() || "";

  const bodyFont = isAr ? cairo.className : manrope.className;
  const headingFont = isAr ? cairo.className : fraunces.className;

  return (
    // pl-28 = sidebar width, on the left in both languages
    <section
      id="why"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${bodyFont} relative overflow-hidden bg-[#070b1a] py-20 text-white lg:pl-28`}
    >
      {/* soft glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-96 w-160 -translate-x-1/2 rounded-full bg-[#4169E1]/20 blur-[130px] lg:ml-14" />
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* top vertical line connected to the top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center lg:pl-28">
        <div className="relative h-20 w-px bg-linear-to-b from-[#4169E1] via-[#4169E1]/70 to-transparent">
          <span
            className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#4169E1]"
            style={{ animation: "pulseDot 2.4s ease-in-out infinite" }}
          />
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        {isLoading ? (
          <div role="status">
            <span className="sr-only">{ui.loading}</span>
            <Skeleton />
          </div>
        ) : isError && !content ? (
          <div className="py-24 text-center">
            <p className="text-white/60">{ui.error}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-[#4169E1] px-5 py-2 text-sm font-semibold"
            >
              {ui.retry}
            </button>
          </div>
        ) : !content ? (
          <p className="py-24 text-center text-white/60">{ui.empty}</p>
        ) : (
          <>
            {/* ---------- Heading ---------- */}
            <div className="mx-auto mt-5 max-w-2xl text-center">
              <h2
                className={`${headingFont} mt-3 text-3xl font-semibold leading-tight sm:text-4xl`}
              >
                {renderTitle(tr(content.title), tr(content.highlightText))}
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/60">
                {tr(content.subTitle)}
              </p>
            </div>

            {/* ---------- Reasons grid (line partitions only) ---------- */}
            <div className="mt-14 grid gap-px overflow-hidden rounded-2xl sm:grid-cols-2 lg:grid-cols-3">
              {content.features?.map((feature, i) => {
                const Icon = getIcon(feature.icon, i);

                return (
                  <div
                    key={i}
                    className="group bg-[#070b1a] p-7 outline-1 outline-white/10 transition hover:bg-[#0a1024]"
                  >
                    <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#4169E1]/15 text-[#8aa4ff] transition group-hover:bg-[#4169E1] group-hover:text-white">
                      <Icon size={22} strokeWidth={1.7} />
                    </div>
                    <h3
                      className={`${headingFont} mt-5 text-lg font-semibold transition group-hover:text-[#8aa4ff]`}
                    >
                      {tr(feature.title)}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-white/55">
                      {tr(feature.desc)}
                    </p>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default WhyChoose;
