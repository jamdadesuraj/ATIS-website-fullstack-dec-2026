"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import { useLanguage } from "@/providers/LanguageContext";
import { ILocalizedText, useGetTechStackQuery } from "@/store/techStackApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const cairo = Cairo({ subsets: ["arabic", "latin"] });

// Used if the API fails or if a heading field is empty
const fallback = {
  title: { en: "Our Tech Stack", ar: "تقنياتنا" },
  highlightText: { en: "And Technology", ar: "والأدوات التي نستخدمها" },
  subTitle: {
    en: "A comprehensive list of the technologies we use to power our mobile apps and websites.",
    ar: "قائمة شاملة بالتقنيات التي نستخدمها لتشغيل تطبيقات الجوال ومواقع الويب الخاصة بنا.",
  },
} satisfies Record<string, ILocalizedText>;

const messages = {
  en: {
    all: "All",
    loading: "Loading technologies",
    error: "We couldn't load our technologies.",
    retry: "Try again",
    empty: "No technologies available yet.",
  },
  ar: {
    all: "الكل",
    loading: "جارٍ تحميل التقنيات",
    error: "تعذر تحميل التقنيات.",
    retry: "حاول مرة أخرى",
    empty: "لا توجد تقنيات متاحة حاليًا.",
  },
};

const ALL = "__all__";

// Filtering uses the English category, so the selection survives a language switch
const categoryKey = (value?: ILocalizedText) =>
  value?.en?.trim().toLowerCase() ?? "";

const isRemote = (url: string) => /^(https?:)?\/\//.test(url);

// next/image needs a full URL or a path that starts with "/"
const imageSrc = (url: string) =>
  isRemote(url) || url.startsWith("/") ? url : `/${url}`;

const gridClass =
  "mt-14 grid grid-cols-2 gap-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6";

const HeadingSkeleton = () => (
  <div className="flex animate-pulse flex-col items-center">
    <div className="h-9 w-96 max-w-full rounded-lg bg-white/15" />
    <div className="mt-6 h-3 w-full max-w-xl rounded bg-white/10" />
    <div className="mt-4 h-3 w-1/2 max-w-xs rounded bg-white/10" />
  </div>
);

const ContentSkeleton = ({ label }: { label: string }) => (
  <div role="status" aria-label={label} className="animate-pulse">
    {/* filter pills */}
    <div className="mt-10 flex flex-wrap justify-center gap-2">
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="h-9 w-24 rounded-full bg-white/10" />
      ))}
    </div>

    {/* cards */}
    <div className={gridClass}>
      {Array.from({ length: 12 }, (_, i) => (
        <div key={i} className="rounded-3xl bg-white/10 p-px">
          <div className="rounded-[23px] bg-neutral-950 p-3">
            <div className="aspect-4/3 rounded-2xl bg-white/10" />
            <div className="px-2 pb-1 pt-4">
              <div className="h-3.5 w-3/4 rounded bg-white/15" />
              <div className="mt-2 h-2.5 w-1/2 rounded bg-white/10" />
            </div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const TechStack = () => {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);
  const [selected, setSelected] = useState(ALL);

  const { lang, isAr } = useLanguage();
  const m = messages[lang];
  const headingFont = isAr ? cairo.className : fraunces.className;
  // letter spacing breaks joined Arabic letters
  const spacing = isAr ? "" : "uppercase tracking-widest";

  const { data, isLoading, isUninitialized, isError, isFetching, refetch } =
    useGetTechStackQuery({ categoryStatus: "active" });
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
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
  };

  const section = data?.[0];
  const techs = section?.category?.filter((t) => t.status === "active") ?? [];

  const text = (key: keyof typeof fallback) =>
    section?.[key]?.[lang]?.trim() || fallback[key][lang];

  const local = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en || "";

  // one pill per category, in the order they first appear
  const categories = new Map<string, ILocalizedText>();
  techs.forEach((t) => {
    const key = categoryKey(t.subTitle);
    if (key && !categories.has(key)) categories.set(key, t.subTitle);
  });

  const filters = [
    { key: ALL, label: m.all },
    ...Array.from(categories, ([key, value]) => ({ key, label: local(value) })),
  ];

  // falls back to "All" if the selected category no longer exists
  const active = categories.has(selected) ? selected : ALL;
  const list =
    active === ALL
      ? techs
      : techs.filter((t) => categoryKey(t.subTitle) === active);

  return (
    <section
      ref={ref}
      id="tech-stack"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${isAr ? cairo.className : manrope.className} relative overflow-hidden bg-black pb-20 pt-20 text-white lg:pb-20 lg:pl-28`}
    >
      <style>{`
        @keyframes glowFloat { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,30px) scale(1.12)} }
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
        @keyframes cardIn { 0%{opacity:0; transform:translateY(28px) scale(.96)} 100%{opacity:1; transform:translateY(0) scale(1)} }
      `}</style>

      {/* top royal blue line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* top vertical line */}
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
            "radial-gradient(ellipse 70% 60% at 50% 25%, black, transparent)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 25%, black, transparent)",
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
        ) : !techs.length ? (
          <p className="mt-16 text-center text-sm text-white/60">{m.empty}</p>
        ) : (
          <>
            {/* ---------- Filter pills ---------- */}
            <div
              className={`mt-10 flex flex-wrap justify-center gap-2 transition-all delay-200 duration-700 ${
                show ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
              }`}
            >
              {filters.map((f) => (
                <button
                  key={f.key}
                  type="button"
                  aria-pressed={active === f.key}
                  onClick={() => setSelected(f.key)}
                  className={`cursor-pointer rounded-full border px-5 py-2 text-xs font-semibold transition duration-300 ${spacing} ${
                    active === f.key
                      ? "border-[#4169E1] bg-[#4169E1] text-white shadow-[0_10px_30px_-10px_rgba(65,105,225,0.8)]"
                      : "border-white/15 bg-white/5 text-white/60 hover:border-[#4169E1]/60 hover:text-white"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {/* ---------- Cards ---------- */}
            <div key={active} className={gridClass}>
              {list.map((t, i) => (
                <div
                  key={t._id}
                  onMouseMove={onMove}
                  style={{
                    animation: show
                      ? `cardIn 600ms ${i * 70}ms cubic-bezier(.2,.7,.2,1) backwards`
                      : undefined,
                  }}
                  className={`group relative rounded-3xl bg-white/10 p-px transition-transform duration-500 hover:-translate-y-2 ${
                    show ? "" : "opacity-0"
                  }`}
                >
                  {/* gradient border on hover */}
                  <span className="pointer-events-none absolute inset-0 rounded-3xl bg-linear-to-br from-[#4169E1] via-indigo-300/60 to-[#4169E1]/20 opacity-0 transition duration-500 group-hover:opacity-100" />

                  {/* glow under card */}
                  <span className="pointer-events-none absolute inset-x-6 -bottom-4 h-8 rounded-full bg-[#4169E1]/0 blur-2xl transition duration-500 group-hover:bg-[#4169E1]/50" />

                  <div className="relative overflow-hidden rounded-[23px] bg-neutral-950 p-3">
                    {/* mouse spotlight */}
                    <span
                      className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(240px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.22), transparent 65%)",
                      }}
                    />

                    {/* logo plate */}
                    <div className="relative aspect-4/3 overflow-hidden rounded-2xl bg-white">
                      {t.logo && (
                        <Image
                          src={imageSrc(t.logo)}
                          alt={local(t.title)}
                          fill
                          unoptimized={isRemote(t.logo)}
                          sizes="(min-width: 1280px) 15vw, (min-width: 1024px) 22vw, (min-width: 640px) 30vw, 45vw"
                          className="object-contain p-5 transition duration-500 group-hover:scale-110"
                        />
                      )}
                      {/* corner accents */}
                      <span className="absolute left-2 top-2 h-3 w-3 rounded-tl-md border-l-2 border-t-2 border-[#4169E1]/0 transition duration-500 group-hover:border-[#4169E1]" />
                      <span className="absolute bottom-2 right-2 h-3 w-3 rounded-br-md border-b-2 border-r-2 border-[#4169E1]/0 transition duration-500 group-hover:border-[#4169E1]" />
                    </div>

                    {/* label */}
                    <div className="relative flex items-center justify-between gap-2 px-2 pb-1 pt-4">
                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-semibold text-white/90 transition group-hover:text-[#8aa4ff]">
                          {local(t.title)}
                        </h3>
                        <p
                          className={`mt-0.5 truncate text-[10px] font-semibold text-white/40 ${spacing}`}
                        >
                          {local(t.subTitle)}
                        </p>
                      </div>
                      <span className="h-2 w-2 shrink-0 rounded-full bg-white/20 transition duration-500 group-hover:bg-[#4169E1] group-hover:shadow-[0_0_12px_3px_rgba(65,105,225,0.7)]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default TechStack;
