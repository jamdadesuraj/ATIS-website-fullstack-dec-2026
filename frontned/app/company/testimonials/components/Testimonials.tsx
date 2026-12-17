"use client";

import { useSyncExternalStore } from "react";
import Image from "next/image";
import { Quote, Star, User } from "lucide-react";
import { Cairo, Fraunces, Manrope } from "next/font/google";
// Change this path to where your API slice lives
import {
  useGetTestimonialsQuery,
  type ILocalizedText,
  type IReview,
} from "@/store/testimonialsApi";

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
    rating: (n: number) => `Rated ${n} out of 5`,
  },
  ar: {
    loading: "جارٍ التحميل…",
    error: "تعذّر تحميل هذا القسم.",
    retry: "حاول مرة أخرى",
    empty: "لم تتم إضافة أي محتوى بعد.",
    rating: (n: number) => `التقييم ${n} من 5`,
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

// Cards repeat in groups of four: wide, normal, normal, wide
const isWide = (i: number) => i % 4 === 0 || i % 4 === 3;

type CardProps = {
  review: IReview;
  lang: Lang;
  wide: boolean;
  accent: boolean;
};

const Card = ({ review, lang, wide, accent }: CardProps) => {
  const tr = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en?.trim() || "";

  const headingFont = lang === "ar" ? cairo.className : fraunces.className;
  const rating = Math.min(5, Math.max(0, Math.round(review.starRating)));
  const img = resolveImage(review.img);

  return (
    <figure
      className={`relative flex flex-col justify-between gap-8 overflow-hidden rounded-3xl p-7 sm:p-8 ${
        wide ? "lg:col-span-2 lg:p-10" : ""
      } ${
        accent
          ? "border border-white/20 bg-linear-to-br from-[#4169E1] to-indigo-400 text-white"
          : "border border-white/10 bg-neutral-900/70 transition hover:border-[#4169E1]/60"
      }`}
    >
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <div
            role="img"
            aria-label={UI[lang].rating(rating)}
            className={`flex gap-1 ${accent ? "text-white" : "text-[#4169E1]"}`}
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                size={15}
                fill={i < rating ? "currentColor" : "none"}
              />
            ))}
          </div>
          <Quote
            size={wide ? 40 : 30}
            className={accent ? "text-white/30" : "text-white/10"}
          />
        </div>

        <blockquote
          className={`leading-relaxed ${
            wide ? `${headingFont} text-xl sm:text-2xl` : "text-[15px]"
          } ${accent ? "text-white" : wide ? "text-white/90" : "text-white/70"}`}
        >
          {tr(review.desc)}
        </blockquote>
      </div>

      <figcaption className="flex items-center gap-4">
        <span className="relative grid h-12 w-12 shrink-0 place-items-center overflow-hidden rounded-full bg-white/10 ring-2 ring-white/30">
          {img ? (
            <Image
              src={img}
              alt={tr(review.name)}
              fill
              sizes="48px"
              unoptimized={img.startsWith("http")}
              className="object-cover"
            />
          ) : (
            <User aria-hidden size={22} className="text-white/60" />
          )}
        </span>
        <span className="flex flex-col gap-0.5">
          <span className={`${headingFont} text-base font-semibold`}>
            {tr(review.name)}
          </span>
          <span
            className={`text-xs ${accent ? "text-white/80" : "text-[#8aa4ff]"}`}
          >
            {tr(review.designation)}
          </span>
        </span>
      </figcaption>
    </figure>
  );
};

const gridClass = "mt-12 grid gap-5 lg:grid-cols-3";

const Skeleton = () => (
  <div aria-hidden className="animate-pulse motion-reduce:animate-none">
    <div className="flex flex-col items-center gap-4">
      <div className="h-9 w-72 max-w-full rounded bg-white/10" />
      <div className="h-4 w-96 max-w-full rounded bg-white/10" />
    </div>
    <div className={gridClass}>
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={`space-y-4 rounded-3xl border border-white/10 p-7 sm:p-8 ${
            isWide(i) ? "lg:col-span-2" : ""
          }`}
        >
          <div className="h-4 w-24 rounded bg-white/10" />
          <div className="h-4 w-full rounded bg-white/10" />
          <div className="h-4 w-4/5 rounded bg-white/10" />
          <div className="flex items-center gap-4 pt-6">
            <div className="h-12 w-12 shrink-0 rounded-full bg-white/10" />
            <div className="flex-1 space-y-2">
              <div className="h-4 w-1/2 rounded bg-white/10" />
              <div className="h-3 w-1/3 rounded bg-white/10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const Testimonials = ({ lang: langProp }: { lang?: Lang }) => {
  const pageLang = useSyncExternalStore(subscribe, getPageLang, getServerLang);
  const lang = langProp ?? pageLang;

  const { data, isLoading, isError, refetch } = useGetTestimonialsQuery({
    status: "active",
  });
  const content = data?.[0];
  const reviews =
    content?.reviewList?.filter((r) => r.status === "active") ?? [];

  const isAr = lang === "ar";
  const ui = UI[lang];
  const tr = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en?.trim() || "";

  const bodyFont = isAr ? cairo.className : manrope.className;
  const headingFont = isAr ? cairo.className : fraunces.className;

  return (
    // pl-28 = sidebar width, on the left in both languages
    <section
      id="testimonials"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${bodyFont} relative overflow-hidden bg-[#070b1a] pb-16 pt-24 text-white lg:pl-28`}
    >
      {/* top line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* top vertical line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center lg:pl-28">
        <div className="relative h-20 w-px bg-linear-to-b from-[#4169E1] via-[#4169E1]/70 to-transparent">
          <span
            className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#4169E1]"
            style={{ animation: "pulseDot 2.4s ease-in-out infinite" }}
          />
        </div>
      </div>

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
            <div className="mx-auto max-w-2xl text-center">
              <h2
                className={`${headingFont} text-3xl font-semibold leading-tight sm:text-4xl`}
              >
                {renderTitle(tr(content.title), tr(content.highlightText))}
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/60">
                {tr(content.subTitle)}
              </p>
            </div>

            <div className={gridClass}>
              {reviews.map((r, i) => (
                <Card
                  key={r._id}
                  review={r}
                  lang={lang}
                  wide={isWide(i)}
                  accent={i === 0}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Testimonials;
