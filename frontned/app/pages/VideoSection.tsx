"use client";
import { useEffect, useState } from "react";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import { useLanguage } from "@/providers/LanguageContext";
import { ILocalizedText, useGetIntroVideoQuery } from "@/store/introVideoApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const cairo = Cairo({ subsets: ["arabic", "latin"] });

const INTERVAL = 2000; // 2 seconds
const FALLBACK_VIDEO = "/img/banner/2.mp4";

// Used if the API fails or returns no titles
const fallbackTitles: ILocalizedText[] = [
  { en: "Smart Hardware Solutions", ar: "حلول الأجهزة الذكية" },
  { en: "Secure Networking & CCTV", ar: "شبكات آمنة وكاميرات مراقبة" },
  { en: "AI-Powered Automation", ar: "أتمتة مدعومة بالذكاء الاصطناعي" },
  { en: "Web & Mobile Development", ar: "تطوير المواقع وتطبيقات الجوال" },
  { en: "Support That Never Sleeps", ar: "دعم لا يتوقف أبدًا" },
];

const messages = {
  en: { loading: "Loading", show: "Show title" },
  ar: { loading: "جارٍ التحميل", show: "عرض العنوان" },
};

const VideoSkeleton = ({ label }: { label: string }) => (
  <section
    id="video-section"
    role="status"
    aria-label={label}
    className="relative h-100 w-full overflow-hidden bg-[#070b1c]"
  >
    <div className="flex h-full animate-pulse flex-col items-center justify-center px-5 lg:pl-28">
      {/* title */}
      <div className="h-10 w-full max-w-2xl rounded-xl bg-white/15 sm:h-12 lg:h-14" />
      <div className="mt-4 h-10 w-2/3 max-w-md rounded-xl bg-[#4169E1]/30 sm:hidden" />

      {/* progress dots */}
      <div className="mt-6 flex items-center gap-2">
        <div className="h-1.5 w-8 rounded-full bg-[#4169E1]/60" />
        {Array.from({ length: 4 }, (_, i) => (
          <div key={i} className="h-1.5 w-1.5 rounded-full bg-white/20" />
        ))}
      </div>
    </div>
  </section>
);

const VideoSection = () => {
  const { lang, isAr } = useLanguage();
  const m = messages[lang];

  const { data, isLoading, isUninitialized } = useGetIntroVideoQuery();
  const intro = data?.[0];

  const apiTitles =
    intro?.text
      ?.map((item) => item.title)
      .filter((title) => title?.en?.trim() || title?.ar?.trim()) ?? [];
  const titles = apiTitles.length ? apiTitles : fallbackTitles;

  const [index, setIndex] = useState(0);
  const current = index % titles.length; // safe if the list gets shorter

  // restarts after each change, so a clicked title also gets the full 2 seconds
  useEffect(() => {
    if (titles.length < 2) return;
    const id = setTimeout(
      () => setIndex((current + 1) % titles.length),
      INTERVAL,
    );
    return () => clearTimeout(id);
  }, [current, titles.length]);

  // isUninitialized covers the server render, so the skeleton shows first
  if (isLoading || isUninitialized) return <VideoSkeleton label={m.loading} />;

  const videoSrc = intro?.bgVideo || FALLBACK_VIDEO;

  return (
    <section
      id="video-section"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${isAr ? cairo.className : manrope.className} relative h-100 w-full overflow-hidden bg-black text-white`}
    >
      {/* ---------- Background video ---------- */}
      <video
        key={videoSrc}
        className="absolute inset-0 h-full w-full object-cover"
        src={videoSrc}
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
      />

      {/* overlays */}
      <div className="absolute inset-0 bg-black/60" />
      <div className="absolute inset-0 bg-linear-to-b from-black/70 via-transparent to-black/80" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-155 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4169E1]/20 blur-[120px]" />

      {/* dot grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,.14) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 60% 60% at 50% 50%, black, transparent)",
          WebkitMaskImage:
            "radial-gradient(ellipse 60% 60% at 50% 50%, black, transparent)",
        }}
      />

      {/* top & bottom royal blue lines */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* ---------- Center content ---------- */}
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-5 text-center lg:pl-28">
        {/* rotating titles (stacked, so height never jumps) */}
        <h2
          aria-live="polite"
          className={`${isAr ? cairo.className : fraunces.className} grid max-w-4xl text-4xl font-semibold sm:text-5xl lg:text-6xl ${
            isAr
              ? "leading-normal sm:leading-normal lg:leading-normal"
              : "leading-tight sm:leading-tight lg:leading-tight"
          }`}
        >
          {titles.map((title, i) => {
            const active = i === current;
            return (
              <span
                key={i}
                aria-hidden={!active}
                className={`col-start-1 row-start-1 transition-all duration-700 ease-out ${
                  active
                    ? "translate-y-0 opacity-100 blur-0"
                    : "-translate-y-6 opacity-0 blur-sm"
                }`}
              >
                <span
                  className={`from-white via-white to-[#8aa4ff] bg-clip-text text-transparent ${
                    isAr ? "bg-linear-to-l" : "bg-linear-to-r"
                  }`}
                >
                  {title[lang]?.trim() || title.en}
                </span>
              </span>
            );
          })}
        </h2>

        {/* progress dots */}
        <div className="mt-6 flex items-center gap-2">
          {titles.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`${m.show} ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-1.5 cursor-pointer rounded-full transition-all duration-500 ${
                i === current
                  ? "w-8 bg-[#4169E1]"
                  : "w-1.5 bg-white/30 hover:bg-white/60"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default VideoSection;
