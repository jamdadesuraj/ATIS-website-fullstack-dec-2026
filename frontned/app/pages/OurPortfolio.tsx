"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight } from "lucide-react";
import { useLanguage } from "@/providers/LanguageContext";
import { ILocalizedText, useGetPortfolioQuery } from "@/store/portfolioApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const cairo = Cairo({ subsets: ["arabic", "latin"] });

// Used if the API fails or if a heading field is empty
const fallback = {
  title: { en: "Our", ar: "أعمالنا" },
  highlightText: { en: "Portfolio", ar: "السابقة" },
  subTitle: {
    en: "A selection of apps, websites and AI products we have designed, built and delivered for our clients.",
    ar: "مجموعة مختارة من التطبيقات والمواقع ومنتجات الذكاء الاصطناعي التي صممناها وبنيناها وسلّمناها لعملائنا.",
  },
} satisfies Record<string, ILocalizedText>;

const messages = {
  en: {
    loading: "Loading portfolio",
    error: "We couldn't load our portfolio.",
    retry: "Try again",
    empty: "No projects available yet.",
  },
  ar: {
    loading: "جارٍ تحميل الأعمال",
    error: "تعذر تحميل الأعمال.",
    retry: "حاول مرة أخرى",
    empty: "لا توجد مشاريع متاحة حاليًا.",
  },
};

// Tabs are matched on the English category, so the selection survives a language switch
const categoryKey = (value?: ILocalizedText) =>
  value?.en?.trim().toLowerCase() ?? "";

const isRemote = (url: string) => /^(https?:)?\/\//.test(url);

// next/image needs a full URL or a path that starts with "/"
const imageSrc = (url: string) =>
  isRemote(url) || url.startsWith("/") ? url : `/${url}`;

const gridClass = "mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4";

const HeadingSkeleton = () => (
  <div className="flex animate-pulse flex-col items-center">
    <div className="h-9 w-64 max-w-full rounded-lg bg-white/15" />
    <div className="mt-6 h-3 w-full max-w-xl rounded bg-white/10" />
    <div className="mt-4 h-3 w-1/2 max-w-xs rounded bg-white/10" />
  </div>
);

const ContentSkeleton = ({ label }: { label: string }) => (
  <div role="status" aria-label={label} className="animate-pulse">
    {/* tabs */}
    <div className="mt-10 flex justify-center gap-8 overflow-hidden border-y border-white/10 py-6">
      {Array.from({ length: 5 }, (_, i) => (
        <div key={i} className="h-3.5 w-24 shrink-0 rounded bg-white/10" />
      ))}
    </div>

    {/* cards */}
    <div className={gridClass}>
      {Array.from({ length: 4 }, (_, i) => (
        <div key={i} className="rounded-3xl bg-white/10 p-px">
          <div className="flex aspect-3/4 flex-col justify-end rounded-[23px] bg-neutral-950 p-5">
            <div className="h-2.5 w-1/3 rounded bg-[#4169E1]/40" />
            <div className="mt-3 h-5 w-3/4 rounded bg-white/15" />
            <div className="mt-5 h-px w-full bg-white/15" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

const OurPortfolio = () => {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);
  const [selected, setSelected] = useState("");

  const { lang, isAr } = useLanguage();
  const m = messages[lang];
  const headingFont = isAr ? cairo.className : fraunces.className;

  const { data, isLoading, isUninitialized, isError, isFetching, refetch } =
    useGetPortfolioQuery({ portfolioStatus: "active" });
  // isUninitialized covers the server render, so the skeleton shows first
  const loading = isLoading || isUninitialized || (isError && isFetching);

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

  const section = data?.[0];
  const projects =
    section?.portfolioList?.filter((p) => p.status === "active") ?? [];

  const text = (key: keyof typeof fallback) =>
    section?.[key]?.[lang]?.trim() || fallback[key][lang];

  const local = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en || "";

  // one tab per category, in the order they first appear
  const categories = new Map<string, ILocalizedText>();
  projects.forEach((p) => {
    const key = categoryKey(p.category);
    if (key && !categories.has(key)) categories.set(key, p.category);
  });

  const tabs = Array.from(categories, ([key, value]) => ({
    key,
    label: local(value),
  }));

  // first tab by default, or if the selected category no longer exists
  const active = categories.has(selected) ? selected : (tabs[0]?.key ?? "");
  const list = active
    ? projects.filter((p) => categoryKey(p.category) === active)
    : projects;

  return (
    <section
      ref={ref}
      id="portfolio"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${isAr ? cairo.className : manrope.className} relative overflow-hidden bg-black pb-20 pt-20 text-white lg:pb-20 lg:pl-28 lg:pt-20`}
    >
      <style>{`
        @keyframes glowFloat { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,30px) scale(1.12)} }
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
        @keyframes cardIn { 0%{opacity:0; transform:translateY(32px) scale(.97)} 100%{opacity:1; transform:translateY(0) scale(1)} }
        .tabs-scroll{scrollbar-width:none;-ms-overflow-style:none}
        .tabs-scroll::-webkit-scrollbar{display:none}
      `}</style>

      {/* top royal blue line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* top vertical line: starts exactly at the top edge, no gap */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center lg:pl-28">
        <div className="relative h-16 w-px bg-linear-to-b from-[#4169E1] via-[#4169E1]/70 to-transparent">
          <span
            className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#4169E1]"
            style={{ animation: "pulseDot 2.4s ease-in-out infinite" }}
          />
        </div>
      </div>

      {/* bottom line */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-90 w-170 rounded-full bg-[#4169E1]/20 blur-[130px] lg:ml-14"
        style={{ animation: "glowFloat 9s ease-in-out infinite" }}
      />

      {/* dot grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 20%, black, transparent)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 20%, black, transparent)",
        }}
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

        {loading ? (
          <ContentSkeleton label={m.loading} />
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
        ) : !projects.length ? (
          <p className="mt-16 text-center text-sm text-white/60">{m.empty}</p>
        ) : (
          <>
            {/* ---------- Tabs ---------- */}
            <div
              className={`mt-10 border-y border-white/10 transition-all delay-200 duration-700 ${
                show ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
            >
              <div className="tabs-scroll flex items-center gap-2 overflow-x-auto sm:justify-center sm:gap-4">
                {tabs.map((t) => {
                  const on = active === t.key;
                  return (
                    <button
                      key={t.key}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSelected(t.key)}
                      className={`group relative shrink-0 cursor-pointer px-4 py-5 text-sm font-semibold transition duration-300 sm:px-6 ${
                        on ? "text-white" : "text-white/50 hover:text-white"
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <span
                          className={`h-1.5 w-1.5 rounded-full transition duration-300 ${
                            on
                              ? "bg-[#4169E1] shadow-[0_0_10px_2px_rgba(65,105,225,0.8)]"
                              : "bg-white/20 group-hover:bg-white/50"
                          }`}
                        />
                        {t.label}
                      </span>
                      {/* animated underline */}
                      <span
                        className={`absolute inset-x-4 bottom-0 h-0.5 origin-center rounded-full bg-linear-to-r from-[#4169E1] to-indigo-300 transition-transform duration-500 sm:inset-x-6 ${
                          on ? "scale-x-100" : "scale-x-0"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* ---------- Cards ---------- */}
            <div key={active} className={gridClass}>
              {list.map((p, i) => (
                <Link
                  key={p._id}
                  href={`/portfolio/${p._id}`}
                  onMouseMove={onMove}
                  style={{
                    animation: show
                      ? `cardIn 650ms ${i * 90}ms cubic-bezier(.2,.7,.2,1) backwards`
                      : undefined,
                  }}
                  className={`group relative block rounded-3xl bg-white/10 p-px transition-transform duration-500 hover:-translate-y-2 ${
                    show ? "" : "opacity-0"
                  }`}
                >
                  {/* gradient border on hover */}
                  <span className="pointer-events-none absolute inset-0 rounded-3xl bg-linear-to-br from-[#4169E1] via-indigo-300/60 to-[#4169E1]/20 opacity-0 transition duration-500 group-hover:opacity-100" />

                  {/* glow under card */}
                  <span className="pointer-events-none absolute inset-x-6 -bottom-4 h-8 rounded-full bg-[#4169E1]/0 blur-2xl transition duration-500 group-hover:bg-[#4169E1]/50" />

                  <div className="relative aspect-3/4 overflow-hidden rounded-[23px] bg-neutral-950">
                    {p.img && (
                      <Image
                        src={imageSrc(p.img)}
                        alt={local(p.projectName)}
                        fill
                        unoptimized={isRemote(p.img)}
                        sizes="(min-width: 1280px) 23vw, (min-width: 640px) 46vw, 100vw"
                        className="object-fill transition duration-700 group-hover:scale-105"
                      />
                    )}

                    {/* overlays */}
                    <div className="absolute inset-0 bg-linear-to-t from-black via-black/30 to-transparent" />
                    <span
                      className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(280px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.25), transparent 65%)",
                      }}
                    />

                    {/* number */}
                    <span
                      className={`${fraunces.className} absolute inset-s-5 top-4 text-3xl font-semibold text-white/80`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    {/* arrow */}
                    <span className="absolute inset-e-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                      <ArrowUpRight size={18} className="rtl:-scale-x-100" />
                    </span>

                    {/* text */}
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <p
                        className={`font-semibold text-[#8aa4ff] ${
                          isAr
                            ? "text-xs"
                            : "text-[10px] uppercase tracking-widest"
                        }`}
                      >
                        {local(p.category)}
                      </p>
                      <h3
                        className={`${headingFont} mt-1.5 line-clamp-2 text-xl font-semibold text-white`}
                      >
                        {local(p.projectName)}
                      </h3>
                      <span className="mt-4 block h-px w-full bg-white/15">
                        <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default OurPortfolio;
