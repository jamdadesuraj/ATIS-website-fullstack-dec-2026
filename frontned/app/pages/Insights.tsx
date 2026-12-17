"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight, Clock } from "lucide-react";
import { useLanguage } from "@/providers/LanguageContext";
import ThemeBtn from "../components/ThemeBtn";
import { IBlogPost, ILocalizedText, useGetBlogsQuery } from "@/store/blogsApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const cairo = Cairo({ subsets: ["arabic", "latin"] });

// Used if the API fails or if a heading field is empty
const fallback = {
  title: { en: "Latest", ar: "أحدث" },
  highlightText: { en: "Insights", ar: "المقالات" },
  subTitle: {
    en: "Practical ideas, guides and news on technology, AI and digital growth from our team.",
    ar: "أفكار عملية وأدلة وأخبار حول التقنية والذكاء الاصطناعي والنمو الرقمي من فريقنا.",
  },
} satisfies Record<string, ILocalizedText>;

const messages = {
  en: {
    loading: "Loading insights",
    error: "We couldn't load our insights.",
    retry: "Try again",
    empty: "No articles published yet.",
    viewAll: "View All Insights",
  },
  ar: {
    loading: "جارٍ تحميل المقالات",
    error: "تعذر تحميل المقالات.",
    retry: "حاول مرة أخرى",
    empty: "لا توجد مقالات منشورة حاليًا.",
    viewAll: "عرض كل المقالات",
  },
};

// Change this if your blog details route is different
const postHref = (sectionId: string, postId: string) => `/blog/${postId}`;

const isRemote = (url: string) => /^(https?:)?\/\//.test(url);

// next/image needs a full URL or a path that starts with "/"
const imageSrc = (url: string) =>
  isRemote(url) || url.startsWith("/") ? url : `/${url}`;

const Meta = ({ author, readTime }: { author: string; readTime: string }) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-white/50">
    {author && <span>{author}</span>}
    {author && readTime && (
      <span className="h-1 w-1 rounded-full bg-white/30" />
    )}
    {readTime && (
      <span className="inline-flex items-center gap-1">
        <Clock size={12} />
        {readTime}
      </span>
    )}
  </div>
);

const HeadingSkeleton = () => (
  <div className="flex animate-pulse flex-col items-center">
    <div className="h-9 w-64 max-w-full rounded-lg bg-white/15" />
    <div className="mt-6 h-3 w-full max-w-xl rounded bg-white/10" />
    <div className="mt-4 h-3 w-1/2 max-w-xs rounded bg-white/10" />
  </div>
);

const GridSkeleton = ({ label }: { label: string }) => (
  <div role="status" aria-label={label} className="animate-pulse">
    <div className="mt-14 grid gap-6 lg:grid-cols-2">
      {/* featured */}
      <div className="rounded-3xl bg-white/10 p-px">
        <div className="flex h-full min-h-105 flex-col justify-end rounded-[23px] bg-neutral-950 p-6 sm:p-8 lg:min-h-140">
          <div className="h-3 w-40 rounded bg-white/10" />
          <div className="mt-4 h-7 w-full rounded-lg bg-white/15" />
          <div className="mt-3 h-7 w-2/3 rounded-lg bg-white/15" />
          <div className="mt-5 h-3 w-5/6 rounded bg-white/10" />
          <div className="mt-6 h-px w-full bg-white/15" />
        </div>
      </div>

      {/* two side cards */}
      <div className="flex flex-col gap-6">
        {[0, 1].map((i) => (
          <div key={i} className="flex-1 rounded-3xl bg-white/10 p-px">
            <div className="flex h-full flex-col rounded-[23px] bg-neutral-950 p-3 sm:flex-row">
              <div className="aspect-video w-full shrink-0 rounded-2xl bg-white/10 sm:aspect-auto sm:min-h-50 sm:w-[42%]" />
              <div className="flex-1 px-3 pb-3 pt-5 sm:px-6 sm:py-4">
                <div className="h-3 w-32 rounded bg-white/10" />
                <div className="mt-4 h-5 w-full rounded bg-white/15" />
                <div className="mt-3 h-5 w-3/5 rounded bg-white/15" />
                <div className="mt-4 h-3 w-5/6 rounded bg-white/10" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* button */}
    <div className="mx-auto mt-14 h-11 w-48 rounded-full bg-white/15" />
  </div>
);

const Insights = () => {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);

  const { lang, isAr } = useLanguage();
  const m = messages[lang];
  const headingFont = isAr ? cairo.className : fraunces.className;

  const { data, isLoading, isUninitialized, isError, isFetching, refetch } =
    useGetBlogsQuery({ blogStatus: "active" });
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
  // newest first: MongoDB ids start with the creation time
  const posts = (
    section?.blogList?.filter((p) => p.status === "active") ?? []
  ).sort((a, b) => b._id.localeCompare(a._id));
  const [featured, ...rest] = posts;
  const side = rest.slice(0, 2);

  const text = (key: keyof typeof fallback) =>
    section?.[key]?.[lang]?.trim() || fallback[key][lang];

  const local = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en || "";

  const meta = (post: IBlogPost) => (
    <Meta author={local(post.author)} readTime={local(post.readTime)} />
  );

  const tagStyle = isAr ? "text-xs" : "uppercase tracking-widest";

  return (
    <section
      ref={ref}
      id="insights"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${isAr ? cairo.className : manrope.className} relative overflow-hidden bg-black pb-20 pt-20 text-white lg:pb-20 lg:pl-28 lg:pt-20`}
    >
      <style>{`
        @keyframes glowFloat { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,30px) scale(1.12)} }
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
        @keyframes btnShine { 0%{transform:translateX(-150%) skewX(-20deg)} 100%{transform:translateX(350%) skewX(-20deg)} }
        @keyframes postIn { from{opacity:0; transform:translateY(4rem)} to{opacity:1; transform:translateY(0)} }
      `}</style>

      {/* top royal blue line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* top vertical line connected to the top edge */}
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
          <GridSkeleton label={m.loading} />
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
        ) : !section || !featured ? (
          <p className="mt-16 text-center text-sm text-white/60">{m.empty}</p>
        ) : (
          <>
            {/* ---------- Grid ---------- */}
            <div className="mt-14 grid gap-6 lg:grid-cols-2">
              {/* ===== Left: featured ===== */}
              <Link
                href={postHref(section._id, featured._id)}
                onMouseMove={onMove}
                style={{
                  animation: show
                    ? "postIn .7s ease 200ms backwards"
                    : undefined,
                }}
                className={`group relative block rounded-3xl bg-white/10 p-px transition duration-500 hover:-translate-y-2 ${
                  side.length ? "" : "lg:col-span-2"
                } ${show ? "" : "opacity-0"}`}
              >
                <span className="pointer-events-none absolute inset-0 rounded-3xl bg-linear-to-br from-[#4169E1] via-indigo-300/60 to-[#4169E1]/20 opacity-0 transition duration-500 group-hover:opacity-100" />
                <span className="pointer-events-none absolute inset-x-6 -bottom-4 h-8 rounded-full bg-[#4169E1]/0 blur-2xl transition duration-500 group-hover:bg-[#4169E1]/50" />

                <div className="relative h-full min-h-105 overflow-hidden rounded-[23px] bg-neutral-950 lg:min-h-140">
                  {featured.img && (
                    <Image
                      src={imageSrc(featured.img)}
                      alt={local(featured.title)}
                      fill
                      unoptimized={isRemote(featured.img)}
                      sizes="(min-width: 1024px) 45vw, 100vw"
                      className="object-cover transition duration-700 group-hover:scale-105"
                    />
                  )}
                  <div className="absolute inset-0 bg-linear-to-t from-black via-black/50 to-transparent" />
                  <span
                    className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(320px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.25), transparent 65%)",
                    }}
                  />

                  {/* tag */}
                  <span
                    className={`absolute inset-s-5 top-5 rounded-full border border-white/20 bg-black/40 px-4 py-1.5 text-[10px] font-semibold text-white backdrop-blur ${tagStyle}`}
                  >
                    {local(featured.category)}
                  </span>

                  {/* arrow */}
                  <span className="absolute inset-e-5 top-5 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                    <ArrowUpRight size={20} className="rtl:-scale-x-100" />
                  </span>

                  {/* text */}
                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                    {meta(featured)}
                    <h3
                      className={`${headingFont} mt-3 line-clamp-3 text-2xl font-semibold leading-snug transition group-hover:text-[#8aa4ff] sm:text-3xl`}
                    >
                      {local(featured.title)}
                    </h3>
                    <p className="mt-3 line-clamp-3 max-w-lg text-sm leading-6 text-white/60">
                      {local(featured.shortDesc)}
                    </p>
                    <span className="mt-5 block h-px w-full bg-white/15">
                      <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                    </span>
                  </div>
                </div>
              </Link>

              {/* ===== Right: 2 cards ===== */}
              {side.length > 0 && (
                <div className="flex flex-col gap-6">
                  {side.map((p, i) => (
                    <Link
                      key={p._id}
                      href={postHref(section._id, p._id)}
                      onMouseMove={onMove}
                      style={{
                        animation: show
                          ? `postIn .7s ease ${(i + 1) * 150 + 200}ms backwards`
                          : undefined,
                      }}
                      className={`group relative block flex-1 rounded-3xl bg-white/10 p-px transition duration-500 hover:-translate-y-2 ${
                        show ? "" : "opacity-0"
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

                        {/* image */}
                        <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-2xl border border-white/10 sm:aspect-auto sm:min-h-50 sm:w-[42%]">
                          {p.img && (
                            <Image
                              src={imageSrc(p.img)}
                              alt={local(p.title)}
                              fill
                              unoptimized={isRemote(p.img)}
                              sizes="(min-width: 1024px) 20vw, (min-width: 640px) 40vw, 100vw"
                              className="object-cover transition duration-700 group-hover:scale-110"
                            />
                          )}
                          <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
                          <span
                            className={`absolute inset-s-3 top-3 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[9px] font-semibold text-white backdrop-blur ${tagStyle}`}
                          >
                            {local(p.category)}
                          </span>
                        </div>

                        {/* text */}
                        <div className="relative z-20 flex flex-1 flex-col justify-between px-3 pb-3 pt-5 sm:px-6 sm:py-4">
                          <div>
                            {meta(p)}
                            <h3
                              className={`${headingFont} mt-3 line-clamp-2 text-xl font-semibold leading-snug transition group-hover:text-[#8aa4ff]`}
                            >
                              {local(p.title)}
                            </h3>
                            <p className="mt-2 line-clamp-3 text-[13px] leading-6 text-white/55">
                              {local(p.shortDesc)}
                            </p>
                          </div>

                          <div className="mt-5 flex items-center gap-3">
                            <span className="h-px flex-1 bg-white/10">
                              <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                            </span>
                            <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/5 text-white transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                              <ArrowUpRight
                                size={16}
                                className="rtl:-scale-x-100"
                              />
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* ---------- View all button ---------- */}
            <div
              className={`mt-14 flex justify-center transition-all delay-500 duration-700 ${
                show ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              }`}
            >
              <ThemeBtn
                text={m.viewAll}
                href="/blog"
                className="bg-white border-white"
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Insights;
