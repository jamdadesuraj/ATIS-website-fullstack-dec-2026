"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useGetProductsQuery } from "@/store/productsApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const cairo = Cairo({ subsets: ["arabic", "latin"] }); // Arabic font

type Lang = "en" | "ar";

const FALLBACK_IMG = "/img/nav/24.jpeg";

type Product = { id: string; slug: string; title: string; img: string };

const GAP = 24; // keep in sync with gap-6

/* ---------- language hook ----------
   Reads the current language from <html lang="..."> and updates when it changes.
   Works with any setup that sets the html lang attribute (next-intl, i18next, custom).
   If your project has its own hook, replace the body of this function, e.g.:
     next-intl:    const locale = useLocale();
     react-i18next: const { i18n } = useTranslation(); const locale = i18n.language;
     redux:        const locale = useSelector((s: RootState) => s.language.lang);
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
const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

const cardWidth = "w-[78%] shrink-0 sm:w-[44%] lg:w-[30%] xl:w-[23%]";

const gradientText =
  "bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent";

// colours the highlight words inside the title; if they are not part of it, adds them after
const renderHeading = (title: string, highlight: string) => {
  if (!highlight) return title;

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

const ProductSkeleton = () => (
  <div className={`${cardWidth} snap-start`}>
    <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-white/10 bg-neutral-950">
      <div className="absolute inset-0 animate-pulse bg-white/5" />
      <Bar className="absolute right-3 top-3 h-10 w-10 rounded-full" />
      <Bar className="absolute bottom-3 left-4 h-8 w-12" />
    </div>
    <div className="px-1 pt-4">
      <Bar className="h-4 w-3/4" />
      <Bar className="mt-3 h-px w-full" />
    </div>
  </div>
);

const OurProducts = () => {
  const lang = useLang();
  const isAr = lang === "ar";
  const dir = isAr ? "rtl" : "ltr";
  const headingFont = isAr ? cairo.className : fraunces.className;
  const bodyFont = isAr ? cairo.className : manrope.className;

  const ref = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [show, setShow] = useState(false);
  const [progress, setProgress] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [dragging, setDragging] = useState(false);

  const { data, isLoading, isError } = useGetProductsQuery();

  // heading from the API (follows the current language)
  const title = data?.title?.[lang]?.trim() ?? "";
  const highlightText = data?.highlightText?.[lang]?.trim() ?? "";
  const subTitle = data?.subTitle?.[lang]?.trim() ?? "";

  const products: Product[] = (data?.product ?? [])
    .filter((p) => !p.isDeleted)
    .map((p) => ({
      id: p._id,
      // English name is used in the URL so links stay short and clean in Arabic too
      slug: p.productName?.en ?? p.productName?.[lang] ?? "",
      title: p.productName?.[lang] || p.productName?.en || "",
      img: p.images?.[0] || FALLBACK_IMG,
    }));

  // drag state
  const drag = useRef({
    active: false,
    startX: 0,
    startScroll: 0,
    moved: false,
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

  const update = () => {
    const t = track.current;
    if (!t) return;
    const max = t.scrollWidth - t.clientWidth;
    setProgress(max > 0 ? t.scrollLeft / max : 0);
    setAtStart(t.scrollLeft <= 4);
    setAtEnd(t.scrollLeft >= max - 4);
  };

  // recalc arrows/progress on resize and whenever the products load
  useEffect(() => {
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [isLoading, products.length]);

  const scrollByCard = (dir: 1 | -1) => {
    const t = track.current;
    if (!t) return;
    const card = t.querySelector<HTMLElement>("[data-card]");
    const step = (card?.offsetWidth ?? 280) + GAP;
    t.scrollBy({ left: dir * step * 2, behavior: "smooth" });
  };

  // mouse drag to scroll (touch uses native swipe)
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const t = track.current;
    if (!t) return;
    drag.current = {
      active: true,
      startX: e.clientX,
      startScroll: t.scrollLeft,
      moved: false,
    };
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const t = track.current;
    if (!d.active || !t) return;
    const dx = e.clientX - d.startX;
    if (Math.abs(dx) > 5) {
      d.moved = true;
      setDragging(true);
    }
    t.scrollLeft = d.startScroll - dx;
  };

  const endDrag = () => {
    drag.current.active = false;
    setDragging(false);
  };

  // nothing to show after loading finished
  if (!isLoading && (isError || products.length === 0)) return null;

  return (
    <section
      ref={ref}
      id="our-products"
      className={`${bodyFont} relative overflow-hidden bg-black py-10 text-white lg:py-10 lg:pl-28`}
    >
      <style>{`
        .products-track{scrollbar-width:none;-ms-overflow-style:none}
        .products-track::-webkit-scrollbar{display:none}
      `}</style>

      {/* faint top hairline */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-white/15 to-transparent" />

      {/* soft blue glow */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-75 w-160 -translate-x-1/2 rounded-full bg-[#4169E1]/15 blur-[120px] lg:ml-14" />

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
        {/* ---------- Heading + arrows ---------- */}
        <div
          dir="ltr"
          className={`flex flex-col gap-6 transition-all duration-700 md:flex-row md:items-end md:justify-between ${
            show ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          {/* heading block follows the language direction */}
          <div dir={dir} className="max-w-2xl">
            {isLoading ? (
              <>
                <Bar className="h-9 w-56" />
                <Bar className="mt-5 h-3 w-72 max-w-full" />
                <Bar className="mt-3 h-3 w-52" />
              </>
            ) : (
              <>
                {(title || highlightText) && (
                  <h2
                    className={`${headingFont} mt-0 text-3xl font-semibold leading-tight sm:text-3xl lg:text-4xl`}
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

          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous"
              onClick={() => scrollByCard(-1)}
              disabled={isLoading || atStart}
              className="grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur transition duration-300 hover:border-[#4169E1] hover:bg-[#4169E1] disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              type="button"
              aria-label="Next"
              onClick={() => scrollByCard(1)}
              disabled={isLoading || atEnd}
              className="grid h-12 w-12 cursor-pointer place-items-center rounded-full border border-white/15 bg-white/5 text-white backdrop-blur transition duration-300 hover:border-[#4169E1] hover:bg-[#4169E1] disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>

        {/* ---------- Slider (kept LTR so scroll math keeps working) ---------- */}
        <div
          ref={track}
          dir="ltr"
          onScroll={update}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerLeave={endDrag}
          className={`products-track -mx-5 mt-8 flex gap-6 overflow-x-auto scroll-pl-5 px-5 pb-10 pt-4 lg:-mx-10 lg:scroll-pl-10 lg:px-10 ${
            dragging ? "cursor-grabbing" : "cursor-grab snap-x snap-mandatory"
          }`}
        >
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))
            : products.map((p, i) => (
                <Link
                  key={p.id}
                  data-card
                  href={`/products/${encodeURIComponent(p.slug)}/${p.id}`}
                  draggable={false}
                  onMouseMove={onMove}
                  onClickCapture={(e) => {
                    if (drag.current.moved) {
                      e.preventDefault();
                      drag.current.moved = false;
                    }
                  }}
                  style={{
                    transitionDelay: show ? `${i * 90 + 200}ms` : "0ms",
                  }}
                  className={`group relative ${cardWidth} snap-start select-none transition-all duration-700 ${
                    show
                      ? "translate-y-0 opacity-100"
                      : "translate-y-16 opacity-0"
                  }`}
                >
                  {/* image card */}
                  <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-white/10 bg-neutral-950 transition-all duration-500 group-hover:-translate-y-2 group-hover:border-[#4169E1]/70 group-hover:shadow-[0_25px_60px_-20px_rgba(65,105,225,0.55)]">
                    <Image
                      src={p.img}
                      alt={p.title}
                      fill
                      draggable={false}
                      sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 28vw, (min-width: 640px) 42vw, 78vw"
                      className="object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent" />

                    {/* mouse spotlight */}
                    <span
                      className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(260px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.28), transparent 65%)",
                      }}
                    />

                    {/* number */}
                    <span
                      className={`${fraunces.className} absolute bottom-3 left-4 text-3xl font-semibold text-white/85`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    {/* arrow */}
                    <span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                      <ArrowUpRight size={18} />
                    </span>
                  </div>

                  {/* title (follows the language direction) */}
                  <div dir={dir} className="px-1 pt-4">
                    <h3 className="text-[15px] font-medium text-white/90 transition group-hover:text-[#8aa4ff]">
                      {p.title}
                    </h3>
                    <span className="mt-3 block h-px w-full bg-white/10">
                      <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                    </span>
                  </div>
                </Link>
              ))}
        </div>

        {/* ---------- Progress bar ---------- */}
        <div
          dir="ltr"
          className="h-0.5 w-full overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-linear-to-r from-[#4169E1] to-indigo-300 transition-[width] duration-200"
            style={{ width: `${Math.max(progress * 100, 12)}%` }}
          />
        </div>
      </div>
    </section>
  );
};

export default OurProducts;
