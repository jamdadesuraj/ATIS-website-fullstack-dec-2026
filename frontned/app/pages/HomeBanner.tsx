"use client";
import { useEffect, useRef, useState } from "react";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import ThemeBtn from "../components/ThemeBtn";
import {
  ICounter,
  ILocalizedText,
  useGetHomeBannerQuery,
} from "@/store/homeBanner";
import { useLanguage } from "@/providers/LanguageContext";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const cairo = Cairo({ subsets: ["arabic", "latin"] }); // Fraunces/Manrope have no Arabic letters

// Shown if the API fails or if a field is empty
const fallback = {
  subTitle: {
    en: "AL THARWANEYA INTEGRATED SOLUTIONS",
    ar: "الثروانية للحلول المتكاملة",
  },
  title: {
    en: "We Are Here to Grow Your Business",
    ar: "نحن هنا لتنمية أعمالك",
  },
  highlightText: { en: "Exponentially", ar: "بشكل متسارع" },
  shortDesc: {
    en: "ALTHARWANEYA INTEGRATED SOLUTIONS, established in 2020, is a leading provider of innovative IT solutions, driving digital transformation and empowering businesses across various industries.",
    ar: "الثروانية للحلول المتكاملة، التي تأسست عام 2020، هي شركة رائدة في تقديم حلول تقنية المعلومات المبتكرة، تقود التحول الرقمي وتمكّن الأعمال في مختلف القطاعات.",
  },
  slidingText: {
    en: "AL THARWANEYA INTEGRATED SOLUTIONS",
    ar: "الثروانية للحلول المتكاملة",
  },
} satisfies Record<string, ILocalizedText>;

const fallbackCounters: ICounter[] = [
  {
    value: "500+",
    label: { en: "Software Developed", ar: "برنامج تم تطويره" },
  },
  { value: "13+", label: { en: "Years in Dubai", ar: "عامًا في دبي" } },
  { value: "200+", label: { en: "Professional Team", ar: "فريق محترف" } },
  { value: "99.9%", label: { en: "Client Satisfaction", ar: "رضا العملاء" } },
];

// Button labels are not in the API, so they live here
const buttons = {
  services: { en: "Explore Service", ar: "استكشف خدماتنا" },
  quote: { en: "Request a Quote", ar: "اطلب عرض سعر" },
};

const isImage = (url: string) =>
  /\.(jpe?g|png|webp|gif|avif|svg)(\?.*)?$/i.test(url);

const Media = ({ src, className }: { src: string; className: string }) =>
  isImage(src) ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt="" className={className} />
  ) : (
    <video
      key={src}
      src={src}
      className={className}
      autoPlay
      muted
      loop
      playsInline
    />
  );

// Animates values like "500+", "99.9%" or "1,200+"
const CountUp = ({
  value,
  duration = 2000,
}: {
  value: string;
  duration?: number;
}) => {
  const match = value.trim().match(/^(\D*)(\d[\d,]*(?:\.\d+)?)(.*)$/);
  const [, prefix = "", num = "", suffix = ""] = match ?? [];
  const end = Number(num.replace(/,/g, ""));
  const decimals = num.split(".")[1]?.length ?? 0;
  const [n, setN] = useState(0);

  useEffect(() => {
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(Math.max((now - start) / duration, 0), 1);
      setN(end * (1 - Math.pow(1 - p, 3))); // ease-out
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [end, duration]);

  if (!match) return <>{value}</>;

  return (
    <>
      {prefix}
      {n.toLocaleString("en-US", {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
        useGrouping: num.includes(","),
      })}
      {suffix}
    </>
  );
};

// Company name scrolling along the bottom: English right to left, Arabic left to right
const Watermark = ({
  text,
  isAr,
  fontClass,
}: {
  text: string;
  isAr: boolean;
  fontClass: string;
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const track = trackRef.current;
    const group = groupRef.current;
    if (!track || !group) return;

    const speed = 60; // pixels per second, raise it to scroll faster
    let animation: Animation | undefined;

    const start = () => {
      animation?.cancel();
      const width = group.getBoundingClientRect().width;
      if (!width) return;

      animation = track.animate(
        [
          { transform: "translateX(0)" },
          { transform: `translateX(-${width}px)` },
        ],
        {
          duration: (width / speed) * 1000,
          iterations: Infinity,
          easing: "linear",
          direction: isAr ? "reverse" : "normal",
        },
      );
    };

    // runs once now, and again when the font loads or the text changes width
    const observer = new ResizeObserver(start);
    observer.observe(group);

    return () => {
      observer.disconnect();
      animation?.cancel();
    };
  }, [text, isAr, fontClass]);

  return (
    <div
      aria-hidden
      dir="ltr"
      className="pointer-events-none absolute inset-x-0 bottom-0 select-none overflow-hidden mask-[linear-gradient(to_right,transparent,black_25%,black_75%,transparent)]"
    >
      <div ref={trackRef} className="flex w-max">
        {/* two identical groups make the loop seamless */}
        {[0, 1].map((group) => (
          <div
            key={group}
            ref={group === 0 ? groupRef : undefined}
            className="flex shrink-0"
          >
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="flex shrink-0 items-center">
                <span
                  dir={isAr ? "rtl" : "ltr"}
                  style={{ letterSpacing: 0, wordSpacing: "normal" }}
                  className={`${fontClass} whitespace-nowrap font-bold uppercase text-[#4169E1]/15 ${
                    isAr
                      ? "text-[4.5rem] leading-normal"
                      : "text-[5rem] leading-none"
                  }`}
                >
                  {text}
                </span>
                <span className="px-8 text-5xl text-[#4169E1]/15">•</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

// Placeholder with the same layout as the banner, so nothing jumps when data arrives
const BannerSkeleton = ({ isAr }: { isAr: boolean }) => (
  <section
    dir={isAr ? "rtl" : "ltr"}
    role="status"
    aria-label={isAr ? "جارٍ التحميل" : "Loading"}
    className="relative flex min-h-screen items-center overflow-hidden bg-[#070b1c] lg:pl-28"
  >
    <div className="mx-auto grid w-full max-w-7xl animate-pulse items-center gap-12 px-5 pb-16 pt-40 lg:grid-cols-2 lg:px-10">
      {/* Text side */}
      <div>
        {/* small top title */}
        <div className="mb-5 h-3 w-60 max-w-full rounded bg-white/15" />

        {/* heading */}
        <div className="h-8 w-11/12 rounded-lg bg-white/15 md:h-10" />
        <div className="mt-3 h-8 w-1/2 rounded-lg bg-[#4169E1]/30 md:h-10" />

        {/* paragraph */}
        <div className="mt-7 max-w-xl space-y-4">
          <div className="h-3 w-full rounded bg-white/10" />
          <div className="h-3 w-11/12 rounded bg-white/10" />
          <div className="h-3 w-3/4 rounded bg-white/10" />
        </div>

        {/* buttons */}
        <div className="mt-8 flex flex-wrap gap-4">
          <div className="h-11 w-40 rounded-full bg-white/20" />
          <div className="h-11 w-40 rounded-full bg-white/20" />
        </div>

        {/* stats */}
        <div className="mt-10 grid grid-cols-2 gap-y-6 border-t border-white/10 pt-8 md:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div
              key={i}
              className="border-white/10 even:border-s even:ps-4 md:border-s md:ps-6 md:first:border-0 md:first:ps-0"
            >
              <div className="h-9 w-20 rounded-lg bg-white/15" />
              <div className="mt-2 h-2.5 w-24 max-w-full rounded bg-white/10" />
            </div>
          ))}
        </div>
      </div>

      {/* Media card */}
      <div className="mx-auto w-full max-w-md lg:me-0 lg:ms-auto">
        <div className="aspect-4/3 max-h-[55vh] w-full rounded-3xl border border-[#4169E1]/30 bg-white/10" />
      </div>
    </div>
  </section>
);

const HomeBanner = () => {
  const { lang, isAr } = useLanguage();
  const { data, isLoading, isUninitialized } = useGetHomeBannerQuery({
    status: "active",
  });
  const banner = data?.[0];

  const text = (key: keyof typeof fallback) =>
    banner?.[key]?.[lang]?.trim() || fallback[key][lang];

  const counters = banner?.counters?.length
    ? banner.counters
    : fallbackCounters;

  const bgSrc = banner?.bgVideo || "/img/banner/1.mp4";
  const sideSrc = banner?.bannerVideo || "/img/banner/2.mp4";

  const headingFont = isAr ? cairo.className : fraunces.className;
  const bodyFont = isAr ? cairo.className : manrope.className;

  // isUninitialized covers the server render and the first browser render
  if (isLoading || isUninitialized) return <BannerSkeleton isAr={isAr} />;

  return (
    <section
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className="relative flex min-h-screen items-center overflow-hidden text-white lg:pl-28"
    >
      {/* Background media + royal blue linear gradient */}
      <div className="absolute inset-0 bg-black" />
      <Media
        src={bgSrc}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div
        className={`absolute inset-0 from-black via-black/80 to-[#4169E1]/40 ${
          isAr ? "bg-linear-to-l" : "bg-linear-to-r"
        }`}
      />
      <div className="absolute inset-0 bg-linear-to-t from-[#0b1a4d]/60 via-transparent to-transparent" />

      <Watermark
        text={text("slidingText")}
        isAr={isAr}
        fontClass={headingFont}
      />

      <div className="relative mx-auto grid w-full max-w-7xl items-center gap-12 px-5 pb-16 pt-40 lg:grid-cols-2 lg:px-10">
        {/* Text side */}
        <div>
          <p className={`${bodyFont} mb-5 text-xs font-semibold`}>
            {text("subTitle")}
          </p>

          <h1
            className={`${headingFont} text-2xl font-bold md:text-4xl ${
              isAr
                ? "leading-relaxed md:leading-relaxed"
                : "leading-tight md:leading-tight"
            }`}
          >
            {text("title")}{" "}
            <span
              className={`bg-clip-text text-transparent from-[#4169E1] to-[#8fa8ff] ${
                isAr ? "bg-linear-to-l" : "bg-linear-to-r"
              }`}
            >
              {text("highlightText")}
            </span>
          </h1>

          {/* letter spacing is off for Arabic because it breaks joined letters */}
          <p
            className={`${bodyFont} mt-6 max-w-xl text-gray-200 ${
              isAr ? "text-sm leading-8" : "text-xs leading-7 tracking-wider"
            }`}
          >
            {text("shortDesc")}
          </p>

          <div className={`${bodyFont} mt-8 flex flex-wrap gap-4`}>
            <ThemeBtn
              href="/services"
              text={buttons.services[lang]}
              className="bg-white border-white"
            />
            <ThemeBtn
              href="/contact"
              text={buttons.quote[lang]}
              className="bg-white border-white"
            />
          </div>

          {/* Stats with light divide lines */}
          <div className="mt-10 grid grid-cols-2 gap-y-6 border-t border-white/10 pt-8 md:grid-cols-4">
            {counters.map((c, i) => (
              <div
                key={i}
                className="border-white/10 even:border-s even:ps-4 md:border-s md:ps-6 md:first:border-0 md:first:ps-0"
              >
                <p
                  className={`${fraunces.className} bg-linear-to-b from-white to-[#7b9bff] bg-clip-text text-3xl font-bold tabular-nums text-transparent md:text-4xl`}
                >
                  {/* keeps "500+" from turning into "+500" in RTL */}
                  <bdi dir="ltr">
                    <CountUp value={c.value} />
                  </bdi>
                </p>
                <p className={`${bodyFont} mt-1 text-[10px] text-gray-300`}>
                  {c.label?.[lang] || c.label?.en}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Media card */}
        <div className="mx-auto w-full max-w-md lg:me-0 lg:ms-auto">
          <div className="relative aspect-4/3 max-h-[55vh] w-full overflow-hidden rounded-3xl border border-[#4169E1]/30 shadow-2xl shadow-[#4169E1]/20">
            {/* pulses behind the media until the file has downloaded */}
            <div className="absolute inset-0 animate-pulse bg-white/10" />
            <Media
              src={sideSrc}
              className="relative h-full w-full object-cover"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeBanner;
