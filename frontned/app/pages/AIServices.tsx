"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight } from "lucide-react";

import { useLanguage } from "@/providers/LanguageContext";
import {
  IAITrasformations,
  ILocalizedText,
  useGetAITrasformationQuery,
} from "@/store/aiTrasformationApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const cairo = Cairo({ subsets: ["arabic", "latin"] });

const FALLBACK_IMG = "/img/nav/1.jpg";

// Default heading text (used until the section heading is saved in the admin)
// and the UI messages, which the API has no fields for
const copy = {
  en: {
    title: "Intelligent Solutions That",
    highlight: "Power Your Growth",
    subTitle:
      "From chatbots to predictive models, we build AI that fits the way your business works and delivers measurable results.",
    explore: "Explore",
    error: "We couldn't load our services.",
    retry: "Try again",
    empty: "No services available yet.",
    loading: "Loading services",
  },
  ar: {
    title: "حلول ذكية",
    highlight: "تدفع نمو أعمالك",
    subTitle:
      "من روبوتات المحادثة إلى النماذج التنبؤية، نبني حلول ذكاء اصطناعي تناسب طريقة عملك وتحقق نتائج قابلة للقياس.",
    explore: "استكشف",
    error: "تعذر تحميل خدماتنا.",
    retry: "حاول مرة أخرى",
    empty: "لا توجد خدمات متاحة حاليًا.",
    loading: "جارٍ تحميل الخدمات",
  },
};

// next/image needs a full URL or a path that starts with "/"
const imageSrc = (img?: string) => {
  if (!img) return FALLBACK_IMG;
  return /^(https?:)?\/\//.test(img) || img.startsWith("/") ? img : `/${img}`;
};

const slugify = (value = "") =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "service";

const gridClass = "mt-16 grid gap-6 sm:grid-cols-2 xl:grid-cols-4";

const CardSkeleton = () => (
  <div className="rounded-3xl border border-white/10 bg-neutral-900/70 p-3">
    <div className="animate-pulse">
      <div className="aspect-4/3 rounded-2xl bg-white/10" />
      <div className="px-3 pb-4 pt-5">
        <div className="h-5 w-2/3 rounded bg-white/15" />
        <div className="mt-4 h-3 w-full rounded bg-white/10" />
        <div className="mt-3 h-3 w-11/12 rounded bg-white/10" />
        <div className="mt-3 h-3 w-3/5 rounded bg-white/10" />
        <div className="mt-7 flex items-center gap-3">
          <div className="h-px flex-1 bg-white/10" />
          <div className="h-2.5 w-12 rounded bg-white/10" />
        </div>
      </div>
    </div>
  </div>
);

const AIServices = () => {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);

  const { lang, isAr } = useLanguage();
  const t = copy[lang];
  const headingFont = isAr ? cairo.className : fraunces.className;

  // data = the section: { title, highlightText, subTitle, trasformation[] }
  const { data, isLoading, isUninitialized, isError, isFetching, refetch } =
    useGetAITrasformationQuery({ status: "active" });
  // isUninitialized covers the server render, so the skeleton shows first
  const loading = isLoading || isUninitialized || (isError && isFetching);

  const items = data?.trasformation ?? [];

  // text of one language, falling back to English
  const text = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en?.trim() || "";

  // section heading from the API, default copy until it is saved
  const heading = {
    title: text(data?.title) || t.title,
    highlight: text(data?.highlightText) || t.highlight,
    subTitle: text(data?.subTitle) || t.subTitle,
  };

  const local = (item: IAITrasformations, key: "title" | "subTitle" | "desc") =>
    text(item[key]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // mouse-follow spotlight
  const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  return (
    <section
      ref={ref}
      id="ai-services"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${isAr ? cairo.className : manrope.className} relative overflow-hidden bg-[#0a0f24] py-20 text-white lg:pl-28`}
    >
      <style>{`
        @keyframes glowFloat { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,30px) scale(1.12)} }
        @keyframes glowFloatUp { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,-30px) scale(1.12)} }
        @keyframes shine { 0%{transform:translateX(-150%) skewX(-20deg)} 100%{transform:translateX(350%) skewX(-20deg)} }
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
        @keyframes cardIn { from{opacity:0; transform:translateY(4rem)} to{opacity:1; transform:translateY(0)} }
      `}</style>

      {/* top royal blue line */}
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

      {/* bottom royal blue line */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />
      {/* soft glow just above the line */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-linear-to-t from-[#4169E1]/20 to-transparent" />

      {/* bottom vertical line connected to the bottom edge */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex justify-center lg:pl-28">
        <div className="relative h-20 w-px bg-linear-to-t from-[#4169E1] via-[#4169E1]/70 to-transparent">
          <span
            className="absolute -top-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#4169E1]"
            style={{ animation: "pulseDot 2.4s ease-in-out infinite" }}
          />
        </div>
      </div>

      {/* dot grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 30%, black, transparent)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 30%, black, transparent)",
        }}
      />

      {/* royal blue glow (top) */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-105 w-180 rounded-full bg-[#4169E1]/25 blur-[130px] lg:ml-14"
        style={{ animation: "glowFloat 9s ease-in-out infinite" }}
      />

      {/* royal blue glow (bottom) */}
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 h-105 w-180 rounded-full bg-[#4169E1]/25 blur-[130px] lg:ml-14"
        style={{ animation: "glowFloatUp 9s ease-in-out infinite" }}
      />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        {/* ---------- Heading ---------- */}
        <div
          className={`mx-auto max-w-3xl text-center transition-all duration-700 ${
            show ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          <h2
            className={`${headingFont} mt-0 text-3xl font-semibold lg:text-4xl ${
              isAr
                ? "leading-relaxed lg:leading-relaxed"
                : "leading-tight lg:leading-tight"
            }`}
          >
            {heading.title}{" "}
            <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
              {heading.highlight}
            </span>
          </h2>

          <p
            className={`mt-5 leading-7 text-white/60 ${isAr ? "text-sm" : "text-sm sm:text-xs"}`}
          >
            {heading.subTitle}
          </p>
        </div>

        {/* ---------- Cards ---------- */}
        {loading ? (
          <div className={gridClass} role="status" aria-label={t.loading}>
            {Array.from({ length: 4 }, (_, i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        ) : isError ? (
          <div className="mt-16 text-center text-sm text-white/60">
            <p>{t.error}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 cursor-pointer rounded-full border border-[#4169E1] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4169E1]"
            >
              {t.retry}
            </button>
          </div>
        ) : !items.length ? (
          <p className="mt-16 text-center text-sm text-white/60">{t.empty}</p>
        ) : (
          <div className={gridClass}>
            {items.map((s, i) => (
              <Link
                key={s._id}
                href={`/ai-transformation/${slugify(s.title?.en)}/${s._id}`}
                onMouseMove={onMove}
                style={{
                  animation: show
                    ? `cardIn .7s ease ${i * 120 + 200}ms backwards`
                    : undefined,
                }}
                className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/70 p-3 transition duration-500 hover:-translate-y-2 hover:border-[#4169E1]/70 hover:shadow-[0_25px_60px_-20px_rgba(65,105,225,0.55)] ${
                  show ? "" : "opacity-0"
                }`}
              >
                {/* mouse spotlight */}
                <span
                  className="pointer-events-none absolute inset-0 z-0 opacity-0 transition duration-500 group-hover:opacity-100"
                  style={{
                    background:
                      "radial-gradient(320px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.22), transparent 65%)",
                  }}
                />

                {/* shine sweep */}
                <span className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/4 bg-linear-to-r from-transparent via-white/15 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-[shine_1.2s_ease]" />

                {/* image */}
                <div className="relative z-10 aspect-4/3 overflow-hidden rounded-2xl border border-white/10">
                  <Image
                    src={imageSrc(s.img)}
                    alt={local(s, "title")}
                    fill
                    unoptimized={/^(https?:)?\/\//.test(s.img ?? "")}
                    sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-neutral-950/80 via-transparent to-transparent" />

                  <span
                    className={`${fraunces.className} absolute bottom-3 inset-s-4 text-4xl font-semibold text-white/85`}
                  >
                    {String(i + 1).padStart(2, "0")}
                  </span>

                  <span className="absolute inset-e-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                    <ArrowUpRight size={18} className="rtl:-scale-x-100" />
                  </span>
                </div>

                {/* text */}
                <div className="relative z-10 flex flex-1 flex-col px-3 pb-4 pt-5">
                  <h3
                    className={`${headingFont} line-clamp-2 text-xl font-semibold transition group-hover:text-[#8aa4ff]`}
                  >
                    {local(s, "title")}
                  </h3>
                  <p className="mb-6 mt-2 line-clamp-4 text-[13px] leading-6 text-white/55">
                    {local(s, "subTitle") || local(s, "desc")}
                  </p>

                  <div className="mt-auto flex items-center gap-3">
                    <span className="h-px flex-1 bg-white/10">
                      <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                    </span>
                    <span
                      className={`font-semibold text-white/50 transition group-hover:text-[#8aa4ff] ${
                        isAr
                          ? "text-xs"
                          : "text-[10px] uppercase tracking-widest"
                      }`}
                    >
                      {t.explore}
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default AIServices;
