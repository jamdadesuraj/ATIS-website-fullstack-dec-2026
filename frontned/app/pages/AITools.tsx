"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Cairo, Fraunces, Manrope } from "next/font/google";

import { useLanguage } from "@/providers/LanguageContext";
import { ILocalizedText, useGetAiToolsQuery } from "@/store/aiToolsApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const cairo = Cairo({ subsets: ["arabic", "latin"] });

// Used if the API fails or if a heading field is empty
const fallback = {
  title: { en: "AI Tools", ar: "أدوات الذكاء الاصطناعي" },
  highlightText: { en: "We Use", ar: "التي نستخدمها" },
  subTitle: {
    en: "Here is a list of the AI tools we use to provide powerful and scalable AI services across various industries.",
    ar: "إليك قائمة بأدوات الذكاء الاصطناعي التي نستخدمها لتقديم خدمات قوية وقابلة للتوسع في مختلف القطاعات.",
  },
} satisfies Record<string, ILocalizedText>;

const messages = {
  en: {
    loading: "Loading AI tools",
    error: "We couldn't load the AI tools.",
    retry: "Try again",
    empty: "No AI tools available yet.",
    logo: "AI tool logo",
  },
  ar: {
    loading: "جارٍ تحميل أدوات الذكاء الاصطناعي",
    error: "تعذر تحميل أدوات الذكاء الاصطناعي.",
    retry: "حاول مرة أخرى",
    empty: "لا توجد أدوات متاحة حاليًا.",
    logo: "شعار أداة ذكاء اصطناعي",
  },
};

const isRemote = (url: string) => /^(https?:)?\/\//.test(url);

// next/image needs a full URL or a path that starts with "/"
const imageSrc = (url: string) =>
  isRemote(url) || url.startsWith("/") ? url : `/${url}`;

const gridClass = "mt-16 grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-6";

const HeadingSkeleton = () => (
  <div className="flex animate-pulse flex-col items-center">
    <div className="h-9 w-72 max-w-full rounded-lg bg-white/15" />
    <div className="mt-6 h-3 w-full max-w-xl rounded bg-white/10" />
    <div className="mt-4 h-3 w-2/3 max-w-sm rounded bg-white/10" />
  </div>
);

const CardsSkeleton = ({ label }: { label: string }) => (
  <div role="status" aria-label={label} className={gridClass}>
    {Array.from({ length: 6 }, (_, i) => (
      <div
        key={i}
        className="aspect-square animate-pulse rounded-2xl border border-white/10 bg-white/5 p-6"
      >
        <div className="h-full w-full rounded-xl bg-white/10" />
      </div>
    ))}
  </div>
);

const AITools = () => {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);

  const { lang, isAr } = useLanguage();
  const m = messages[lang];
  const headingFont = isAr ? cairo.className : fraunces.className;

  const { data, isLoading, isUninitialized, isError, isFetching, refetch } =
    useGetAiToolsQuery({ toolStatus: "active" });
  // isUninitialized covers the server render, so the skeleton shows first
  const loading = isLoading || isUninitialized || (isError && isFetching);

  const section = data?.[0];
  const tools =
    section?.aiToolList?.filter(
      (tool) => tool.status === "active" && tool.logo,
    ) ?? [];

  const text = (key: keyof typeof fallback) =>
    section?.[key]?.[lang]?.trim() || fallback[key][lang];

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

  return (
    <section
      ref={ref}
      id="ai-tools"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${isAr ? cairo.className : manrope.className} relative overflow-hidden bg-[#070b1a] py-24 text-white lg:pl-28`}
    >
      <style>{`
        @keyframes glowFloat { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,30px) scale(1.12)} }
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
        @keyframes toolIn { from{opacity:0; transform:translateY(3rem)} to{opacity:1; transform:translateY(0)} }
      `}</style>

      {/* top royal blue line */}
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

      {/* bottom royal blue line */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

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

      {/* royal blue glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-105 w-180 rounded-full bg-[#4169E1]/25 blur-[130px] lg:ml-14"
        style={{ animation: "glowFloat 9s ease-in-out infinite" }}
      />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        {/* ---------- Heading ---------- */}
        <div
          className={`mx-auto max-w-3xl text-center transition-all duration-700 ${
            show ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          {loading ? (
            <HeadingSkeleton />
          ) : (
            <>
              <h2
                className={`${headingFont} mt-0 text-3xl font-semibold lg:text-4xl ${
                  isAr
                    ? "leading-relaxed lg:leading-relaxed"
                    : "leading-tight lg:leading-tight"
                }`}
              >
                {text("title")}{" "}
                <span
                  className={`from-[#4169E1] to-indigo-300 bg-clip-text text-transparent ${
                    isAr ? "bg-linear-to-l" : "bg-linear-to-r"
                  }`}
                >
                  {text("highlightText")}
                </span>
              </h2>

              <p
                className={`mt-5 leading-7 text-white/60 ${
                  isAr ? "text-sm" : "text-sm sm:text-xs"
                }`}
              >
                {text("subTitle")}
              </p>
            </>
          )}
        </div>

        {/* ---------- Tool cards ---------- */}
        {loading ? (
          <CardsSkeleton label={m.loading} />
        ) : isError ? (
          <div className="mt-16 text-center text-sm text-white/60">
            <p>{m.error}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 cursor-pointer rounded-full border border-[#4169E1] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4169E1]"
            >
              {m.retry}
            </button>
          </div>
        ) : !tools.length ? (
          <p className="mt-16 text-center text-sm text-white/60">{m.empty}</p>
        ) : (
          <div className={gridClass}>
            {tools.map((tool, i) => (
              <div
                key={tool._id}
                style={{
                  animation: show
                    ? `toolIn .7s ease ${i * 100 + 200}ms backwards`
                    : undefined,
                }}
                className={`group relative aspect-square overflow-hidden rounded-2xl border border-white/10 bg-white p-3 transition duration-500 hover:-translate-y-2 hover:border-[#4169E1]/70 hover:shadow-[0_25px_60px_-20px_rgba(65,105,225,0.55)] ${
                  show ? "" : "opacity-0"
                }`}
              >
                <div className="relative h-full w-full">
                  <Image
                    src={imageSrc(tool.logo!)}
                    alt={`${m.logo} ${i + 1}`}
                    fill
                    unoptimized={isRemote(tool.logo!)}
                    sizes="(min-width: 1280px) 15vw, (min-width: 640px) 30vw, 45vw"
                    className="object-contain p-2 transition duration-500 group-hover:scale-105"
                  />
                </div>

                {/* bottom blue accent on hover */}
                <span className="absolute inset-x-0 bottom-0 mx-auto h-0.5 w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default AITools;
