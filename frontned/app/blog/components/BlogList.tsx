"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight, Clock } from "lucide-react";
import { IBlogPost, useGetBlogsQuery } from "@/store/blogsApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const cairo = Cairo({ subsets: ["arabic", "latin"] });

type Lang = "en" | "ar";
type Localized = { en?: string; ar?: string };

const FALLBACK_IMG = "/img/blog/1.webp";

const UI = {
  en: { more: "More Insights" },
  ar: { more: "المزيد من المقالات" },
};

/* ---------- language: follows <html lang="..." dir="..."> ---------- */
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

// picks the current language, falls back to English when it is empty
const pick = (value: Localized | undefined, lang: Lang) =>
  value?.[lang]?.trim() || value?.en?.trim() || "";

type Insight = {
  id: string; // post _id -> /blog/[id]
  title: string;
  desc: string;
  tag: string;
  date: string;
  read: string;
  img: string;
};

const toInsight = (p: IBlogPost, createdAt: string, lang: Lang): Insight => {
  const created = new Date(createdAt);

  return {
    id: p._id,
    title: pick(p.title, lang),
    desc: pick(p.shortDesc, lang),
    tag: pick(p.category, lang),
    read: pick(p.readTime, lang),
    date: Number.isNaN(created.getTime())
      ? ""
      : created.toLocaleDateString(lang === "ar" ? "ar-AE" : "en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        }),
    img: p.img || FALLBACK_IMG,
  };
};

/* ---------- helpers (outside the component) ---------- */
const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

const Meta = ({ i }: { i: Insight }) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-white/50">
    <span>{i.date}</span>
    <span className="h-1 w-1 rounded-full bg-white/30" />
    <span className="inline-flex items-center gap-1">
      <Clock size={12} />
      {i.read}
    </span>
  </div>
);

/* ---------- skeletons ---------- */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-white/10 ${className}`} />
);

const FeaturedSkeleton = () => (
  <div className="rounded-3xl bg-white/10 p-px">
    <div className="relative min-h-105 overflow-hidden rounded-[23px] bg-neutral-950 lg:min-h-140">
      <div className="absolute inset-0 animate-pulse bg-white/5" />
      <Bar className="absolute start-5 top-5 h-7 w-28 rounded-full" />
      <Bar className="absolute end-5 top-5 h-11 w-11 rounded-full" />
      <div className="absolute inset-x-0 bottom-0 space-y-3 p-6 sm:p-8">
        <Bar className="h-3 w-40" />
        <Bar className="h-7 w-11/12" />
        <Bar className="h-7 w-2/3" />
        <Bar className="h-3 w-3/4" />
        <Bar className="h-px w-full" />
      </div>
    </div>
  </div>
);

const SideSkeleton = () => (
  <div className="flex-1 rounded-3xl bg-white/10 p-px">
    <div className="flex h-full flex-col overflow-hidden rounded-[23px] bg-neutral-950 p-3 sm:flex-row">
      <Bar className="aspect-video w-full shrink-0 rounded-2xl sm:aspect-auto sm:min-h-50 sm:w-[42%]" />
      <div className="flex flex-1 flex-col justify-between space-y-3 px-3 pb-3 pt-5 sm:px-6 sm:py-4">
        <div className="space-y-3">
          <Bar className="h-3 w-32" />
          <Bar className="h-6 w-5/6" />
          <Bar className="h-3 w-full" />
          <Bar className="h-3 w-2/3" />
        </div>
        <div className="flex items-center gap-3">
          <Bar className="h-px flex-1" />
          <Bar className="h-9 w-9 rounded-full" />
        </div>
      </div>
    </div>
  </div>
);

const CardSkeleton = () => (
  <div className="rounded-3xl bg-white/10 p-px">
    <div className="flex h-full flex-col overflow-hidden rounded-[23px] bg-neutral-950 p-3">
      <Bar className="aspect-video w-full rounded-2xl" />
      <div className="space-y-3 px-2 pb-2 pt-5">
        <Bar className="h-3 w-32" />
        <Bar className="h-5 w-5/6" />
        <Bar className="h-3 w-full" />
        <Bar className="h-3 w-2/3" />
        <div className="flex items-center gap-3 pt-2">
          <Bar className="h-px flex-1" />
          <Bar className="h-9 w-9 rounded-full" />
        </div>
      </div>
    </div>
  </div>
);

const BlogList = ({ lang: langProp }: { lang?: Lang }) => {
  const pageLang = useSyncExternalStore(subscribe, getPageLang, getServerLang);
  const lang = langProp ?? pageLang;
  const isAr = lang === "ar";
  const ui = UI[lang];

  const bodyFont = isAr ? cairo.className : manrope.className;
  const headingFont = isAr ? cairo.className : fraunces.className;
  const tagStyle = isAr ? "" : "uppercase tracking-widest";

  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);

  const { data, isLoading, isError } = useGetBlogsQuery({
    blogStatus: "active",
  });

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

  // first section holds the heading + posts
  const section = data?.[0];
  const posts: Insight[] = (section?.blogList ?? [])
    .filter((p) => p.status === "active")
    .map((p) => toInsight(p, section!.createdAt, lang));

  const featured = posts[0];
  const side = posts.slice(1, 3);
  const more = posts.slice(3);

  // nothing to show after loading finished
  if (!isLoading && (isError || !featured)) return null;

  return (
    <section
      ref={ref}
      id="insights"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${bodyFont} relative overflow-hidden bg-black pb-20 pt-20 text-white lg:pb-20 lg:pl-28 lg:pt-20`}
    >
      <style>{`
        @keyframes glowFloat { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,30px) scale(1.12)} }
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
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
          {isLoading ? (
            <div className="flex flex-col items-center gap-4">
              <Bar className="h-9 w-64" />
              <Bar className="h-3 w-full max-w-md" />
            </div>
          ) : (
            <>
              <h2
                className={`${headingFont} mt-0 text-3xl font-semibold leading-tight sm:text-3xl lg:text-4xl`}
              >
                {pick(section?.title, lang)}{" "}
                <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
                  {pick(section?.highlightText, lang)}
                </span>
              </h2>
              <p className="mt-5 text-sm leading-7 text-white/60 sm:text-xs">
                {pick(section?.subTitle, lang)}
              </p>
            </>
          )}
        </div>

        {/* ---------- Top grid ---------- */}
        <div className="mt-14 grid gap-6 lg:grid-cols-2">
          {isLoading ? (
            <>
              <FeaturedSkeleton />
              <div className="flex flex-col gap-6">
                <SideSkeleton />
                <SideSkeleton />
              </div>
            </>
          ) : (
            <>
              {/* ===== Left: featured ===== */}
              <Link
                href={`/blog/${featured.id}`}
                onMouseMove={onMove}
                style={{ transitionDelay: show ? "200ms" : "0ms" }}
                className={`group relative block rounded-3xl bg-white/10 p-px transition-all duration-700 hover:-translate-y-2 ${
                  show
                    ? "translate-y-0 opacity-100"
                    : "translate-y-16 opacity-0"
                }`}
              >
                <span className="pointer-events-none absolute inset-0 rounded-3xl bg-linear-to-br from-[#4169E1] via-indigo-300/60 to-[#4169E1]/20 opacity-0 transition duration-500 group-hover:opacity-100" />
                <span className="pointer-events-none absolute inset-x-6 -bottom-4 h-8 rounded-full bg-[#4169E1]/0 blur-2xl transition duration-500 group-hover:bg-[#4169E1]/50" />

                <div className="relative h-full min-h-105 overflow-hidden rounded-[23px] bg-neutral-950 lg:min-h-140">
                  <Image
                    src={featured.img}
                    alt={featured.title}
                    fill
                    priority={false}
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-black via-black/50 to-transparent" />
                  <span
                    className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(320px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.25), transparent 65%)",
                    }}
                  />

                  <span
                    className={`${tagStyle} absolute start-5 top-5 rounded-full border border-white/20 bg-black/40 px-4 py-1.5 text-[10px] font-semibold text-white backdrop-blur`}
                  >
                    {featured.tag}
                  </span>

                  <span className="absolute end-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                    <ArrowUpRight size={20} />
                  </span>

                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                    <Meta i={featured} />
                    <h3
                      className={`${headingFont} mt-3 text-2xl font-semibold leading-snug transition group-hover:text-[#8aa4ff] sm:text-3xl`}
                    >
                      {featured.title}
                    </h3>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-white/60">
                      {featured.desc}
                    </p>
                    <span className="mt-5 block h-px w-full bg-white/15">
                      <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                    </span>
                  </div>
                </div>
              </Link>

              {/* ===== Right: 2 cards ===== */}
              <div className="flex flex-col gap-6">
                {side.map((p, i) => (
                  <Link
                    key={p.id}
                    href={`/blog/${p.id}`}
                    onMouseMove={onMove}
                    style={{
                      transitionDelay: show
                        ? `${(i + 1) * 150 + 200}ms`
                        : "0ms",
                    }}
                    className={`group relative block flex-1 rounded-3xl bg-white/10 p-px transition-all duration-700 hover:-translate-y-2 ${
                      show
                        ? "translate-y-0 opacity-100"
                        : "translate-y-16 opacity-0"
                    }`}
                  >
                    <span className="pointer-events-none absolute inset-0 rounded-3xl bg-linear-to-br from-[#4169E1] via-indigo-300/60 to-[#4169E1]/20 opacity-0 transition duration-500 group-hover:opacity-100" />
                    <span className="pointer-events-none absolute inset-x-6 -bottom-4 h-8 rounded-full bg-[#4169E1]/0 blur-2xl transition duration-500 group-hover:bg-[#4169E1]/50" />

                    <div className="relative flex h-full flex-col overflow-hidden rounded-[23px] bg-neutral-950 p-3 sm:flex-row">
                      <span
                        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition duration-500 group-hover:opacity-100"
                        style={{
                          background:
                            "radial-gradient(280px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.2), transparent 65%)",
                        }}
                      />

                      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl border border-white/10 sm:aspect-auto sm:min-h-50 sm:w-[42%]">
                        <Image
                          src={p.img}
                          alt={p.title}
                          fill
                          sizes="(min-width: 1024px) 20vw, (min-width: 640px) 40vw, 100vw"
                          className="object-cover transition duration-700 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
                        <span
                          className={`${tagStyle} absolute start-3 top-3 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[9px] font-semibold text-white backdrop-blur`}
                        >
                          {p.tag}
                        </span>
                      </div>

                      <div className="relative z-20 flex flex-1 flex-col justify-between px-3 pb-3 pt-5 sm:px-6 sm:py-4">
                        <div>
                          <Meta i={p} />
                          <h3
                            className={`${headingFont} mt-3 text-xl font-semibold leading-snug transition group-hover:text-[#8aa4ff]`}
                          >
                            {p.title}
                          </h3>
                          <p className="mt-2 text-[13px] leading-6 text-white/55">
                            {p.desc}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center gap-3">
                          <span className="h-px flex-1 bg-white/10">
                            <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                          </span>
                          <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/5 text-white transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                            <ArrowUpRight size={16} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </>
          )}
        </div>

        {/* ---------- More list ---------- */}
        {(isLoading || more.length > 0) && (
          <>
            <div
              className={`mt-16 flex items-center gap-4 transition-all duration-700 ${
                show ? "opacity-100" : "opacity-0"
              }`}
              style={{ transitionDelay: show ? "600ms" : "0ms" }}
            >
              <h3
                className={`${headingFont} text-xl font-semibold sm:text-2xl`}
              >
                {ui.more}
              </h3>
              <span className="h-px flex-1 bg-linear-to-r from-[#4169E1]/60 via-white/10 to-transparent rtl:bg-linear-to-l" />
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {isLoading
                ? Array.from({ length: 3 }).map((_, i) => (
                    <CardSkeleton key={i} />
                  ))
                : more.map((p, i) => (
                    <Link
                      key={p.id}
                      href={`/blog/${p.id}`}
                      onMouseMove={onMove}
                      style={{
                        transitionDelay: show
                          ? `${(i % 3) * 120 + 700}ms`
                          : "0ms",
                      }}
                      className={`group relative block rounded-3xl bg-white/10 p-px transition-all duration-700 hover:-translate-y-2 ${
                        show
                          ? "translate-y-0 opacity-100"
                          : "translate-y-16 opacity-0"
                      }`}
                    >
                      <span className="pointer-events-none absolute inset-0 rounded-3xl bg-linear-to-br from-[#4169E1] via-indigo-300/60 to-[#4169E1]/20 opacity-0 transition duration-500 group-hover:opacity-100" />
                      <span className="pointer-events-none absolute inset-x-6 -bottom-4 h-8 rounded-full bg-[#4169E1]/0 blur-2xl transition duration-500 group-hover:bg-[#4169E1]/50" />

                      <div className="relative flex h-full flex-col overflow-hidden rounded-[23px] bg-neutral-950 p-3">
                        <span
                          className="pointer-events-none absolute inset-0 z-10 opacity-0 transition duration-500 group-hover:opacity-100"
                          style={{
                            background:
                              "radial-gradient(280px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.2), transparent 65%)",
                          }}
                        />

                        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-white/10">
                          <Image
                            src={p.img}
                            alt={p.title}
                            fill
                            sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                            className="object-cover transition duration-700 group-hover:scale-110"
                          />
                          <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
                          <span
                            className={`${tagStyle} absolute start-3 top-3 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[9px] font-semibold text-white backdrop-blur`}
                          >
                            {p.tag}
                          </span>
                        </div>

                        <div className="relative z-20 flex flex-1 flex-col justify-between px-2 pb-2 pt-5">
                          <div>
                            <Meta i={p} />
                            <h3
                              className={`${headingFont} mt-3 text-lg font-semibold leading-snug transition group-hover:text-[#8aa4ff]`}
                            >
                              {p.title}
                            </h3>
                            <p className="mt-2 text-[13px] leading-6 text-white/55">
                              {p.desc}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center gap-3">
                            <span className="h-px flex-1 bg-white/10">
                              <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                            </span>
                            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/5 text-white transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                              <ArrowUpRight size={16} />
                            </span>
                          </div>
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

export default BlogList;
