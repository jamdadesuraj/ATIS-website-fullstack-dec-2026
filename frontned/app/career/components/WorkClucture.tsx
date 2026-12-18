"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import { useGetWorkCultureQuery } from "@/store/workCltureApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const cairo = Cairo({ subsets: ["arabic", "latin"] }); // Arabic font

type Lang = "en" | "ar";

type Photo = {
  id: string;
  src: string;
  alt: string;
  /** Tailwind span classes for the desktop bento layout. */
  span?: string;
};

/* ---------- language hook ----------
   Reads the current language from <html lang="..."> and updates when it changes.
   Works with any setup that sets the html lang attribute (next-intl, i18next, custom).
   If your project has its own hook, replace the body of this function, e.g.:
     next-intl:     const locale = useLocale();
     react-i18next: const { i18n } = useTranslation(); const locale = i18n.language;
     redux:         const locale = useSelector((s: RootState) => s.language.lang);
   and return  locale?.startsWith("ar") ? "ar" : "en";
*/
const useLang = (): Lang => {
  const [lang, setLang] = useState<Lang>("en");

  useEffect(() => {
    const read = () => {
      const html = document.documentElement.lang || "en";
      setLang(html.toLowerCase().startsWith("ar") ? "ar" : "en");
    };
    read();

    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["lang", "dir"],
    });
    return () => mo.disconnect();
  }, []);

  return lang;
};

/* ---------- helpers (outside the component) ---------- */
const onMove = (e: React.MouseEvent<HTMLButtonElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

const gridClass =
  "mt-12 grid grid-cols-2 auto-rows-37.5 gap-3 sm:auto-rows-47.5 md:grid-cols-4 md:auto-rows-50 md:gap-4 grid-flow-dense";

const bigSpan = "md:col-span-2 md:row-span-2";

const gradientText =
  "bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent";

// colours the highlight words inside the title; if they are not part of it, adds them after
const renderHeading = (title: string, highlight: string) => {
  if (!highlight) return title;
  if (!title) return <span className={gradientText}>{highlight}</span>;

  const start = title.toLowerCase().indexOf(highlight.toLowerCase());

  if (start === -1) {
    return (
      <>
        {title} <span className={gradientText}>{highlight}</span>
      </>
    );
  }

  const end = start + highlight.length;

  return (
    <>
      {title.slice(0, start)}
      <span className={gradientText}>{title.slice(start, end)}</span>
      {title.slice(end)}
    </>
  );
};

/* ---------- skeleton ---------- */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-white/10 ${className}`} />
);

const PhotoSkeleton = ({ big }: { big?: boolean }) => (
  <div
    className={`animate-pulse overflow-hidden rounded-2xl border border-white/10 bg-white/5 ${
      big ? bigSpan : ""
    }`}
  />
);

const WorkClucture = () => {
  const lang = useLang();
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const headingFont = isAr ? cairo.className : fraunces.className;
  const bodyFont = isAr ? cairo.className : manrope.className;

  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);
  const [active, setActive] = useState<number | null>(null);
  const open = active !== null;

  const { data, isLoading, isError } = useGetWorkCultureQuery({
    imgStatus: "active",
  });

  // first document holds the heading + images
  const section = data?.[0];

  // heading from the API (follows the current language, falls back to English)
  const title = (section?.title?.[lang] || section?.title?.en || "").trim();
  const highlightText = (
    section?.highlightText?.[lang] ||
    section?.highlightText?.en ||
    ""
  ).trim();
  const subTitle = (
    section?.subTitle?.[lang] ||
    section?.subTitle?.en ||
    ""
  ).trim();

  const altBase =
    [title, highlightText].filter(Boolean).join(" ") || "Work culture";

  const photos: Photo[] = (section?.imgList ?? [])
    .filter((im) => im.status === "active" && !!im.img)
    .map((im, i) => ({
      id: im._id,
      src: im.img as string,
      alt: `${altBase} photo ${i + 1}`,
      span: i === 0 ? bigSpan : undefined,
    }));

  // reveal on scroll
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
      { threshold: 0.1 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // lightbox: keyboard + scroll lock
  useEffect(() => {
    if (!open) return;
    const total = photos.length;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
      if (e.key === "ArrowRight")
        setActive((p) => (p === null ? p : (p + 1) % total));
      if (e.key === "ArrowLeft")
        setActive((p) => (p === null ? p : (p - 1 + total) % total));
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, photos.length]);

  const next = () =>
    setActive((p) => (p === null ? p : (p + 1) % photos.length));
  const prevImg = () =>
    setActive((p) =>
      p === null ? p : (p - 1 + photos.length) % photos.length,
    );

  // nothing to show after loading finished
  if (!isLoading && (isError || photos.length === 0)) return null;

  return (
    <section
      ref={ref}
      id="work-culture"
      className={`${bodyFont} relative overflow-hidden bg-[#070b1a] py-20 text-white lg:pl-28`}
    >
      <style>{`
        @keyframes glowFloat { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,30px) scale(1.12)} }
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
        @keyframes lbIn { from{opacity:0; transform:scale(.96)} to{opacity:1; transform:scale(1)} }
      `}</style>

      {/* top / bottom royal blue lines */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />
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

      {/* top vertical line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center lg:pl-28">
        <div className="relative h-20 w-px bg-linear-to-b from-[#4169E1] via-[#4169E1]/70 to-transparent">
          <span
            className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#4169E1]"
            style={{ animation: "pulseDot 2.4s ease-in-out infinite" }}
          />
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        {/* ---------- Heading (dynamic: title + highlight + subtitle from the API) ---------- */}
        <div
          dir={dir}
          className={`mx-auto max-w-3xl text-center transition-all duration-700 ${
            show ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          {isLoading ? (
            <div className="mt-4 flex flex-col items-center gap-4">
              <Bar className="h-10 w-80 max-w-full" />
              <Bar className="h-3 w-full max-w-xl" />
              <Bar className="h-3 w-2/3" />
            </div>
          ) : (
            <>
              {(title || highlightText) && (
                <h2
                  className={`${headingFont} mt-4 text-4xl font-semibold leading-tight sm:text-5xl lg:text-4xl`}
                >
                  {renderHeading(title, highlightText)}
                </h2>
              )}
              {subTitle && (
                <p className="mt-5 text-sm leading-7 text-white/60 sm:text-xs">
                  {subTitle}
                </p>
              )}
            </>
          )}
        </div>

        {/* ---------- Image gallery (images only) ---------- */}
        <div dir="ltr" className={gridClass}>
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <PhotoSkeleton key={i} big={i === 0} />
              ))
            : photos.map((p, i) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setActive(i)}
                  onMouseMove={onMove}
                  aria-label={`Open photo: ${p.alt}`}
                  style={{
                    transitionDelay: show ? `${(i % 4) * 100 + 150}ms` : "0ms",
                  }}
                  className={`group relative cursor-zoom-in overflow-hidden rounded-2xl border border-white/10 bg-neutral-900 transition-all duration-700 hover:border-[#4169E1]/70 hover:shadow-[0_20px_50px_-20px_rgba(65,105,225,0.6)] focus-visible:outline-2 focus-visible:outline-[#4169E1] ${
                    p.span ?? ""
                  } ${
                    show
                      ? "translate-y-0 opacity-100"
                      : "translate-y-10 opacity-0"
                  }`}
                >
                  <Image
                    src={p.src}
                    alt={p.alt}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />

                  {/* dark gradient + spotlight */}
                  <span className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />
                  <span
                    className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(260px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.28), transparent 65%)",
                    }}
                  />

                  {/* expand icon */}
                  <span className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/40 text-white opacity-0 backdrop-blur transition duration-300 group-hover:opacity-100 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                    <Maximize2 size={15} />
                  </span>
                </button>
              ))}
        </div>
      </div>

      {/* ---------- Lightbox: full-size image ---------- */}
      {open && active !== null && photos[active] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={photos[active].alt}
          dir="ltr"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm"
          onClick={() => setActive(null)}
        >
          {/* close */}
          <button
            type="button"
            onClick={() => setActive(null)}
            aria-label="Close"
            className="absolute right-4 top-4 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-[#4169E1] hover:bg-[#4169E1] sm:right-6 sm:top-6"
          >
            <X size={20} />
          </button>

          {/* prev */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              prevImg();
            }}
            aria-label="Previous photo"
            className="absolute left-3 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-[#4169E1] hover:bg-[#4169E1] sm:left-6"
          >
            <ChevronLeft size={22} />
          </button>

          {/* image */}
          <div
            key={photos[active].id}
            onClick={(e) => e.stopPropagation()}
            className="relative h-[80vh] w-[88vw] max-w-6xl"
            style={{ animation: "lbIn .3s ease" }}
          >
            <Image
              src={photos[active].src}
              alt={photos[active].alt}
              fill
              sizes="90vw"
              priority
              className="rounded-xl object-contain"
            />
          </div>

          {/* next */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              next();
            }}
            aria-label="Next photo"
            className="absolute right-3 z-10 grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white transition hover:border-[#4169E1] hover:bg-[#4169E1] sm:right-6"
          >
            <ChevronRight size={22} />
          </button>

          {/* counter */}
          <span className="absolute bottom-5 left-1/2 -translate-x-1/2 rounded-full border border-white/15 bg-black/50 px-4 py-1.5 text-xs tracking-widest text-white/70">
            {String(active + 1).padStart(2, "0")} /{" "}
            {String(photos.length).padStart(2, "0")}
          </span>
        </div>
      )}
    </section>
  );
};

export default WorkClucture;
