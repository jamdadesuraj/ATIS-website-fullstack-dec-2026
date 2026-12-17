"use client";

import { useSyncExternalStore } from "react";
import { Trophy } from "lucide-react";
import { Cairo, Fraunces, Manrope } from "next/font/google";
// Change this path to where your API slice lives
import { useGetAwardsQuery, type ILocalizedText } from "@/store/awardsApi";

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

const gradient =
  "bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent";

// Colors the highlight words inside the title, or adds them after the title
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

const layoutClass =
  "mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[1fr_1.7fr] lg:gap-16 lg:px-10";

const Skeleton = () => (
  <div
    aria-hidden
    className={`${layoutClass} animate-pulse motion-reduce:animate-none`}
  >
    <div className="space-y-4">
      <div className="h-12 w-12 rounded-xl bg-white/10" />
      <div className="h-9 w-4/5 rounded bg-white/10" />
      <div className="h-4 w-full max-w-sm rounded bg-white/10" />
      <div className="h-4 w-2/3 max-w-sm rounded bg-white/10" />
    </div>
    <div className="divide-y divide-white/10 border-y border-white/10">
      {Array.from({ length: 5 }).map((_, i) => (
        <div
          key={i}
          className="flex items-center gap-5 px-2 py-6 sm:gap-8 sm:px-4"
        >
          <div className="h-7 w-14 shrink-0 rounded bg-white/10 sm:w-20" />
          <div className="flex-1 space-y-3">
            <div className="h-5 w-2/3 rounded bg-white/10" />
            <div className="h-3 w-1/3 rounded bg-white/10" />
          </div>
          <div className="h-5 w-5 shrink-0 rounded bg-white/10" />
        </div>
      ))}
    </div>
  </div>
);

const Awards = ({ lang: langProp }: { lang?: Lang }) => {
  const pageLang = useSyncExternalStore(subscribe, getPageLang, getServerLang);
  const lang = langProp ?? pageLang;

  const { data, isLoading, isError, refetch } = useGetAwardsQuery({
    status: "active",
  });
  const content = data?.[0];
  const awards =
    content?.awardsList?.filter((a) => a.status === "active") ?? [];

  const isAr = lang === "ar";
  const ui = UI[lang];
  const tr = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en?.trim() || "";

  const bodyFont = isAr ? cairo.className : manrope.className;
  const headingFont = isAr ? cairo.className : fraunces.className;

  return (
    // pl-28 = sidebar width, on the left in both languages
    <section
      id="awards"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${bodyFont} bg-[#070b1a] py-16 text-white lg:pl-28`}
    >
      {isLoading ? (
        <div role="status">
          <span className="sr-only">{ui.loading}</span>
          <Skeleton />
        </div>
      ) : isError && !content ? (
        <div className="px-5 py-24 text-center">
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
        <p className="px-5 py-24 text-center text-white/60">{ui.empty}</p>
      ) : (
        <div className={layoutClass}>
          {/* Heading */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <span className="grid h-12 w-12 place-items-center rounded-xl bg-[#4169E1]/15 text-[#8aa4ff]">
              <Trophy size={22} />
            </span>
            <h2
              className={`${headingFont} mt-5 text-3xl font-semibold leading-tight sm:text-4xl`}
            >
              {renderTitle(tr(content.title), tr(content.highlightText))}
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-7 text-white/60">
              {tr(content.subTitle)}
            </p>
          </div>

          {/* Awards list */}
          <ul className="divide-y divide-white/10 border-y border-white/10">
            {awards.map((a) => (
              <li
                key={a._id}
                className="group flex items-center gap-5 px-2 py-6 transition hover:bg-white/3 sm:gap-8 sm:px-4"
              >
                <span
                  className={`${headingFont} w-14 shrink-0 text-xl font-semibold text-[#4169E1] sm:w-20 sm:text-2xl`}
                >
                  {tr(a.yr)}
                </span>

                <div className="min-w-0 flex-1">
                  <h3
                    className={`${headingFont} text-lg font-semibold transition group-hover:text-[#8aa4ff]`}
                  >
                    {tr(a.title)}
                  </h3>
                  <p className="mt-1 text-sm text-white/50">{tr(a.subTitle)}</p>
                </div>

                <Trophy
                  size={20}
                  className="shrink-0 text-white/15 transition group-hover:text-[#4169E1]"
                />
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
};

export default Awards;
