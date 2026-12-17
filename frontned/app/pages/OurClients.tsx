"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { Cairo, Fraunces, Manrope } from "next/font/google";

import { useLanguage } from "@/providers/LanguageContext";
import {
  IClient,
  ILocalizedText,
  useGetOurClientsQuery,
} from "@/store/ourClientsApi";
import {
  COUNTER_FIELDS,
  CounterField,
  useGetCounterQuery,
} from "@/store/counterApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const cairo = Cairo({ subsets: ["arabic", "latin"] });

// Used if the API fails or if a heading field is empty
const fallback = {
  title: { en: "We Love", ar: "نحن نعتز" },
  highlightText: { en: "Our Clients", ar: "بعملائنا" },
  subTitle: {
    en: "Trusted by growing startups and established businesses who rely on us to build, secure and support their technology.",
    ar: "تثق بنا الشركات الناشئة والمؤسسات الراسخة لبناء تقنياتها وتأمينها ودعمها.",
  },
} satisfies Record<string, ILocalizedText>;

// The counter API sends the numbers; the labels live here
const counterLabels: Record<CounterField, ILocalizedText> = {
  Happycustomers: { en: "Happy Customers", ar: "عملاء سعداء" },
  Nopreservatives: { en: "No Preservatives", ar: "بدون مواد حافظة" },
  protected: { en: "Protected", ar: "محمي" },
  Wereheretohelp: { en: "We're Here to Help", ar: "نحن هنا للمساعدة" },
};

const messages = {
  en: {
    loading: "Loading clients",
    error: "We couldn't load our clients.",
    retry: "Try again",
    empty: "No clients to show yet.",
    logo: "Client logo",
  },
  ar: {
    loading: "جارٍ تحميل العملاء",
    error: "تعذر تحميل العملاء.",
    retry: "حاول مرة أخرى",
    empty: "لا يوجد عملاء لعرضهم حاليًا.",
    logo: "شعار عميل",
  },
};

// each half of the marquee needs enough logos to fill the screen
const MIN_PER_ROW = 8;

const fillRow = (items: IClient[]) =>
  items.length
    ? Array.from(
        { length: Math.ceil(MIN_PER_ROW / items.length) },
        () => items,
      ).flat()
    : [];

const isRemote = (url: string) => /^(https?:)?\/\//.test(url);

// next/image needs a full URL or a path that starts with "/"
const imageSrc = (url: string) =>
  isRemote(url) || url.startsWith("/") ? url : `/${url}`;

const HeadingSkeleton = () => (
  <div className="flex animate-pulse flex-col items-center">
    <div className="h-9 w-72 max-w-full rounded-lg bg-white/15" />
    <div className="mt-6 h-3 w-full max-w-xl rounded bg-white/10" />
    <div className="mt-4 h-3 w-1/2 max-w-xs rounded bg-white/10" />
  </div>
);

const LogosSkeleton = ({ label }: { label: string }) => (
  <div role="status" aria-label={label} className="animate-pulse space-y-5">
    {[0, 1].map((row) => (
      <div key={row} className="flex justify-center gap-5 overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <div
            key={i}
            className="h-24 w-44 shrink-0 rounded-2xl bg-white/10 sm:h-28 sm:w-52"
          />
        ))}
      </div>
    ))}
  </div>
);

const StatsSkeleton = () => (
  <div className="mt-16 grid animate-pulse grid-cols-2 gap-5 lg:grid-cols-4">
    {COUNTER_FIELDS.map((field) => (
      <div
        key={field}
        className="flex flex-col items-center rounded-3xl border border-white/10 bg-neutral-950 px-6 py-8"
      >
        <div className="h-10 w-24 rounded-lg bg-white/15 sm:h-12" />
        <div className="mt-3 h-2.5 w-28 max-w-full rounded bg-white/10" />
      </div>
    ))}
  </div>
);

const Marquee = ({
  items,
  alt,
  reverse = false,
  duration = 35,
}: {
  items: IClient[];
  alt: string;
  reverse?: boolean;
  duration?: number;
}) => (
  <div
    dir="ltr"
    className="group/row relative overflow-hidden"
    style={{
      maskImage:
        "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
      WebkitMaskImage:
        "linear-gradient(to right, transparent, black 12%, black 88%, transparent)",
    }}
  >
    <div
      className="flex w-max group-hover/row:[animation-play-state:paused]"
      style={{
        animation: `${reverse ? "marqueeRight" : "marqueeLeft"} ${duration}s linear infinite`,
      }}
    >
      {[0, 1].map((copy) => (
        <div
          key={copy}
          className="flex shrink-0 gap-5 pr-5"
          aria-hidden={copy === 1}
        >
          {items.map((c, i) => (
            <div
              key={`${copy}-${c._id}-${i}`}
              className="group relative h-24 w-44 shrink-0 rounded-2xl bg-white/10 p-px transition duration-500 hover:-translate-y-1 sm:h-28 sm:w-52"
            >
              {/* gradient border on hover */}
              <span className="pointer-events-none absolute inset-0 rounded-2xl bg-linear-to-br from-[#4169E1] via-indigo-300/60 to-[#4169E1]/20 opacity-0 transition duration-500 group-hover:opacity-100" />
              {/* glow */}
              <span className="pointer-events-none absolute inset-x-6 -bottom-3 h-6 rounded-full bg-[#4169E1]/0 blur-2xl transition duration-500 group-hover:bg-[#4169E1]/50" />

              <div className="relative h-full w-full overflow-hidden rounded-[15px] bg-white">
                <Image
                  src={imageSrc(c.logo!)}
                  alt={`${alt} ${i + 1}`}
                  fill
                  unoptimized={isRemote(c.logo!)}
                  sizes="208px"
                  className="object-contain p-5 opacity-70 grayscale transition duration-500 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
                />
              </div>
            </div>
          ))}
        </div>
      ))}
    </div>
  </div>
);

const OurClients = () => {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);

  const { lang, isAr } = useLanguage();
  const m = messages[lang];
  const headingFont = isAr ? cairo.className : fraunces.className;

  const clients = useGetOurClientsQuery({ clientStatus: "active" });
  const counter = useGetCounterQuery();

  console.log("counter", counter);

  // isUninitialized covers the server render, so the skeletons show first
  const loading =
    clients.isLoading ||
    clients.isUninitialized ||
    (clients.isError && clients.isFetching);
  const statsLoading = counter.isLoading || counter.isUninitialized;

  const section = clients.data?.[0];
  const logos =
    section?.clientList?.filter((c) => c.status === "active" && c.logo) ?? [];
  const rowOne = fillRow(logos);
  const rowTwo = [...rowOne].reverse();

  const text = (key: keyof typeof fallback) =>
    section?.[key]?.[lang]?.trim() || fallback[key][lang];

  const stats = COUNTER_FIELDS.map((field) => {
    const value = counter.data?.[0]?.[field];
    return {
      key: field,
      value: value?.[lang]?.trim() || value?.en?.trim() || "",
      label: counterLabels[field][lang],
    };
  }).filter((stat) => stat.value);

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
      id="our-clients"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${isAr ? cairo.className : manrope.className} relative overflow-hidden bg-black pb-20 pt-20 text-white lg:pb-20 lg:pl-28 lg:pt-20`}
    >
      <style>{`
        @keyframes glowFloat { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,30px) scale(1.12)} }
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
        @keyframes marqueeLeft { from{transform:translateX(0)} to{transform:translateX(-50%)} }
        @keyframes marqueeRight { from{transform:translateX(-50%)} to{transform:translateX(0)} }
        @keyframes statIn { from{opacity:0; transform:translateY(3rem)} to{opacity:1; transform:translateY(0)} }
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

        {/* ---------- Logo marquees ---------- */}
        <div
          className={`mt-14 space-y-5 transition-all delay-200 duration-1000 ${
            show ? "translate-y-0 opacity-100" : "translate-y-10 opacity-0"
          }`}
        >
          {loading ? (
            <LogosSkeleton label={m.loading} />
          ) : clients.isError ? (
            <div className="text-center text-sm text-white/60">
              <p>{m.error}</p>
              <button
                type="button"
                onClick={() => clients.refetch()}
                className="mt-4 cursor-pointer rounded-full border border-[#4169E1] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4169E1]"
              >
                {m.retry}
              </button>
            </div>
          ) : !logos.length ? (
            <p className="text-center text-sm text-white/60">{m.empty}</p>
          ) : (
            <>
              {/* duration grows with the logo count, so the speed stays the same */}
              <Marquee
                items={rowOne}
                alt={m.logo}
                duration={rowOne.length * 9}
              />
              <Marquee
                items={rowTwo}
                alt={m.logo}
                reverse
                duration={rowTwo.length * 10}
              />
            </>
          )}
        </div>

        {/* ---------- Stats (hidden if the counter API has no data) ---------- */}
        {statsLoading ? (
          <StatsSkeleton />
        ) : stats.length ? (
          <div className="mt-16 grid grid-cols-2 gap-5 lg:grid-cols-4">
            {stats.map((s, i) => (
              <div
                key={s.key}
                style={{
                  animation: show
                    ? `statIn .7s ease ${i * 120 + 400}ms backwards`
                    : undefined,
                }}
                className={`group relative overflow-hidden rounded-3xl border border-white/10 bg-neutral-950 px-6 py-8 text-center transition duration-500 hover:-translate-y-1 hover:border-[#4169E1]/70 hover:shadow-[0_25px_60px_-20px_rgba(65,105,225,0.55)] ${
                  show ? "" : "opacity-0"
                }`}
              >
                <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent opacity-0 transition duration-500 group-hover:opacity-100" />
                <p
                  className={`${headingFont} bg-linear-to-r from-white to-[#8aa4ff] bg-clip-text text-4xl font-semibold text-transparent sm:text-5xl`}
                >
                  {/* keeps "150+" from turning into "+150" in RTL */}
                  <bdi dir="ltr">{s.value}</bdi>
                </p>
                <p
                  className={`mt-2 font-semibold text-white/50 ${
                    isAr ? "text-xs" : "text-[11px] uppercase tracking-widest"
                  }`}
                >
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default OurClients;
