"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { User } from "lucide-react";
import { Cairo, Fraunces, Manrope } from "next/font/google";
// Change this path to where your API slice lives
import {
  useGetLeadershipQuery,
  type ILocalizedText,
} from "@/store/ledershipApi";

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

// Turns a relative upload path from the backend into a full URL
const resolveImage = (path?: string) => {
  if (!path) return "";
  if (/^https?:\/\//.test(path)) return path;
  try {
    const { origin } = new URL(process.env.NEXT_PUBLIC_API_URL ?? "");
    return new URL(path, origin).href;
  } catch {
    return path.startsWith("/") ? path : `/${path}`;
  }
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

const Skeleton = () => (
  <div aria-hidden className="animate-pulse motion-reduce:animate-none">
    <div className="flex flex-col items-center gap-4">
      <div className="h-3 w-24 rounded bg-white/10" />
      <div className="h-9 w-72 max-w-full rounded bg-white/10" />
      <div className="h-4 w-96 max-w-full rounded bg-white/10" />
    </div>
    <div className="mt-16 space-y-10 lg:space-y-14">
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className={`flex flex-col gap-5 rounded-3xl border border-white/10 p-5 sm:flex-row sm:items-center lg:w-[calc(50%-2.5rem)] ${
            i % 2 ? "lg:ml-auto lg:mr-0" : "lg:ml-0 lg:mr-auto"
          }`}
        >
          <div className="h-60 w-full shrink-0 rounded-2xl bg-white/10 sm:h-44 sm:w-36" />
          <div className="flex-1 space-y-3">
            <div className="h-3 w-1/3 rounded bg-white/10" />
            <div className="h-5 w-3/4 rounded bg-white/10" />
            <div className="h-3 w-full rounded bg-white/10" />
            <div className="h-3 w-4/5 rounded bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const OurManagement = ({ lang: langProp }: { lang?: Lang }) => {
  const pageLang = useSyncExternalStore(subscribe, getPageLang, getServerLang);
  const lang = langProp ?? pageLang;

  const { data, isLoading, isError, refetch } = useGetLeadershipQuery({
    status: "active",
  });
  const content = data?.[0];
  const leaders =
    content?.ledershipList?.filter((l) => l.status === "active") ?? [];

  const isAr = lang === "ar";
  const ui = UI[lang];
  const tr = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en?.trim() || "";

  const bodyFont = isAr ? cairo.className : manrope.className;
  const headingFont = isAr ? cairo.className : fraunces.className;
  const labelStyle = isAr ? "" : "uppercase tracking-widest";

  return (
    // pl-28 = sidebar width, on the left in both languages
    <section
      id="our-management"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${bodyFont} relative overflow-hidden bg-[#070b1a] pb-20 pt-0 text-white lg:pl-28`}
    >
      {/* soft glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-96 w-160 -translate-x-1/2 rounded-full bg-[#4169E1]/20 blur-[130px] lg:ml-14" />

      {/* top horizontal line */}
      <div className="relative h-px w-full bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* top vertical line */}
      <div className="relative mx-auto h-20 w-px bg-linear-to-b from-[#4169E1] to-transparent" />

      <div className="relative mx-auto mt-4 max-w-6xl px-5 lg:px-10">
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
            <div className="mx-auto max-w-2xl text-center">
              <p
                className={`${labelStyle} text-xs font-semibold text-[#8aa4ff]`}
              >
                {tr(content.badge)}
              </p>
              <h2
                className={`${headingFont} mt-3 text-3xl font-semibold leading-tight sm:text-4xl`}
              >
                {renderTitle(tr(content.title), tr(content.highlightText))}
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/60">
                {tr(content.subTitle)}
              </p>
            </div>

            {/* ---------- Timeline: alternating left / right with center line ---------- */}
            <div className="relative mt-16 space-y-10 lg:space-y-14">
              {/* middle line: at the start edge on mobile, centered on desktop */}
              <div
                className={`absolute inset-y-0 w-px bg-linear-to-b from-transparent via-[#4169E1]/60 to-transparent ${
                  isAr
                    ? "right-2 lg:right-auto lg:left-1/2"
                    : "left-2 lg:left-1/2"
                }`}
              />

              {leaders.map((l, i) => {
                const right = i % 2 === 1;
                const img = resolveImage(l.img);

                return (
                  <div key={l._id} className="relative ps-10 lg:ps-0">
                    {/* dot on the line */}
                    <span
                      className={`absolute top-1/2 z-10 h-3.5 w-3.5 -translate-y-1/2 rounded-full bg-[#4169E1] shadow-[0_0_14px_3px_rgba(65,105,225,0.55)] ${
                        isAr
                          ? "right-2 translate-x-1/2 lg:right-auto lg:left-1/2 lg:-translate-x-1/2"
                          : "left-2 -translate-x-1/2 lg:left-1/2"
                      }`}
                    />

                    {/* horizontal connector: middle line -> card */}
                    <span
                      className={`absolute top-1/2 h-px w-8 from-[#4169E1] to-[#4169E1]/30 lg:w-10 lg:bg-linear-to-r ${
                        isAr
                          ? "right-2 bg-linear-to-l lg:right-auto"
                          : "left-2 bg-linear-to-r"
                      } ${
                        right
                          ? "lg:left-1/2"
                          : "lg:left-[calc(50%-2.5rem)] lg:from-[#4169E1]/30 lg:to-[#4169E1]"
                      }`}
                    />

                    <article
                      className={`group flex flex-col gap-5 rounded-3xl border border-white/10 bg-neutral-900/70 p-5 transition hover:border-[#4169E1]/60 sm:flex-row sm:items-center lg:w-[calc(50%-2.5rem)] ${
                        right ? "lg:ml-auto lg:mr-0" : "lg:ml-0 lg:mr-auto"
                      }`}
                    >
                      <div className="relative grid h-60 w-full shrink-0 place-items-center overflow-hidden rounded-2xl bg-white/5 sm:h-44 sm:w-36">
                        {img ? (
                          <Image
                            src={img}
                            alt={`${tr(l.name)}, ${tr(l.designation)}`}
                            fill
                            sizes="(min-width: 640px) 144px, 100vw"
                            unoptimized={img.startsWith("http")}
                            className="object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
                          />
                        ) : (
                          <User
                            aria-hidden
                            size={40}
                            className="text-white/30"
                          />
                        )}
                      </div>

                      <div>
                        <p
                          className={`${labelStyle} text-[11px] font-semibold text-[#8aa4ff]`}
                        >
                          {tr(l.designation)}
                        </p>
                        <h3
                          className={`${headingFont} mt-1.5 text-xl font-semibold`}
                        >
                          {tr(l.name)}
                        </h3>
                        <p className="mt-2.5 text-[13px] leading-6 text-white/60">
                          {tr(l.shortDesc)}
                        </p>
                      </div>
                    </article>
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

export default OurManagement;
