"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { User } from "lucide-react";
import { Cairo, Fraunces, Manrope } from "next/font/google";
// Change this path to where your API slice lives
import { useGetTeamQuery, type ILocalizedText } from "@/store/teamApi";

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

const gridClass = "mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5";

const Skeleton = () => (
  <div aria-hidden className="animate-pulse motion-reduce:animate-none">
    <div className="space-y-4">
      <div className="h-9 w-64 max-w-full rounded bg-white/10" />
      <div className="h-4 w-full max-w-xl rounded bg-white/10" />
    </div>
    <div className={gridClass}>
      {Array.from({ length: 8 }).map((_, i) => (
        <div
          key={i}
          className="flex aspect-3/4 flex-col justify-end gap-2 rounded-2xl border border-white/10 bg-white/5 p-4"
        >
          <div className="h-4 w-3/4 rounded bg-white/10" />
          <div className="h-3 w-1/2 rounded bg-white/10" />
        </div>
      ))}
    </div>
  </div>
);

const OurTeam = ({ lang: langProp }: { lang?: Lang }) => {
  const pageLang = useSyncExternalStore(subscribe, getPageLang, getServerLang);
  const lang = langProp ?? pageLang;

  const { data, isLoading, isError, refetch } = useGetTeamQuery({
    status: "active",
  });
  const content = data?.[0];
  const members =
    content?.ledershipList?.filter((m) => m.status === "active") ?? [];

  const isAr = lang === "ar";
  const ui = UI[lang];
  const tr = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en?.trim() || "";

  const bodyFont = isAr ? cairo.className : manrope.className;
  const headingFont = isAr ? cairo.className : fraunces.className;

  return (
    // pl-28 = sidebar width, on the left in both languages
    <section
      id="our-team"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${bodyFont} bg-black py-16 text-white lg:pl-28`}
    >
      <div className="mx-auto max-w-7xl px-5 lg:px-10">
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
            {/* Heading */}
            <div className="max-w-2xl">
              {tr(content.badge) && (
                <p
                  className={`mb-3 text-xs font-semibold text-[#8aa4ff] ${isAr ? "" : "uppercase tracking-widest"}`}
                >
                  {tr(content.badge)}
                </p>
              )}
              <h2
                className={`${headingFont} text-3xl font-semibold leading-tight sm:text-4xl`}
              >
                {renderTitle(tr(content.title), tr(content.highlightText))}
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/60">
                {tr(content.subTitle)}
              </p>
            </div>

            {/* Team grid */}
            <div className={gridClass}>
              {members.map((m) => {
                const img = resolveImage(m.img);

                return (
                  <article
                    key={m._id}
                    className="group relative aspect-3/4 overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 transition hover:border-[#4169E1]/60"
                  >
                    {img ? (
                      <Image
                        src={img}
                        alt={`${tr(m.name)}, ${tr(m.designation)}`}
                        fill
                        sizes="(min-width: 1024px) 22vw, 45vw"
                        unoptimized={img.startsWith("http")}
                        className="object-cover grayscale transition duration-500 group-hover:scale-105 group-hover:grayscale-0"
                      />
                    ) : (
                      <User
                        aria-hidden
                        size={48}
                        className="absolute inset-0 m-auto text-white/25"
                      />
                    )}

                    <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/90 via-black/50 to-transparent p-4 pt-16">
                      <h3
                        className={`${headingFont} text-base font-semibold sm:text-lg`}
                      >
                        {tr(m.name)}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#8aa4ff]">
                        {tr(m.designation)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default OurTeam;
