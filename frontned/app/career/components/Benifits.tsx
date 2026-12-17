"use client";
import { useEffect, useRef, useState } from "react";
import { Award } from "lucide-react";
import { Fraunces, Manrope } from "next/font/google";
import { useGetCareerBenifitsQuery } from "@/store/careerBenifitsApi"; // adjust path

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const lang: "en" | "ar" = "en"; // swap with your locale hook if the site is bilingual

/* ---------- helpers (outside the component) ---------- */
const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

// icon is stored as a string: an uploaded image URL / path, otherwise a fallback icon
const isImageSrc = (s?: string) =>
  !!s &&
  (/^https?:\/\//i.test(s) || s.startsWith("/") || s.startsWith("data:"));

/* ---------- skeleton ---------- */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-white/10 ${className}`} />
);

const CellSkeleton = () => (
  <div className="flex flex-col bg-black px-5 py-5">
    <div className="flex items-center gap-3">
      <Bar className="h-10 w-10 shrink-0 rounded-xl" />
      <Bar className="h-4 flex-1" />
      <Bar className="h-5 w-7" />
    </div>
    <div className="mt-3 space-y-2">
      <Bar className="h-3 w-full" />
      <Bar className="h-3 w-11/12" />
      <Bar className="h-3 w-2/3" />
    </div>
  </div>
);

const Benifits = () => {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);

  const { data, isLoading, isError } = useGetCareerBenifitsQuery();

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

  // first document holds the heading + benefits
  const section = data?.[0];
  const benefits = (section?.featuresList ?? []).filter(
    (b) => b.status === "active",
  );

  // nothing to show after loading finished
  if (!isLoading && (isError || benefits.length === 0)) return null;

  return (
    <section
      ref={ref}
      id="benefits"
      className={`${manrope.className} relative overflow-hidden bg-black py-15 text-white lg:pl-28`}
    >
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

      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        {/* ---------- Heading ---------- */}
        <div
          className={`max-w-4xl text-start transition-all duration-700 ${
            show ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          {isLoading ? (
            <div className="space-y-4">
              <Bar className="h-9 w-full max-w-xl" />
              <Bar className="h-3 w-full max-w-2xl" />
              <Bar className="h-3 w-2/3" />
            </div>
          ) : (
            <>
              <h2
                className={`${fraunces.className} mt-0 text-4xl font-semibold leading-tight sm:text-5xl lg:text-4xl`}
              >
                {section?.title?.[lang]}{" "}
                <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
                  {section?.highlightText?.[lang]}
                </span>
              </h2>

              <p className="mt-5 text-sm leading-7 text-white/60 sm:text-xs">
                {section?.subTitle?.[lang]}
              </p>
            </>
          )}
        </div>

        {/* ---------- Benefit grid: no gaps, only horizontal + vertical divider lines ---------- */}
        <div className="mt-10 grid grid-cols-1 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 xl:grid-cols-4">
          {isLoading
            ? Array.from({ length: 8 }).map((_, i) => <CellSkeleton key={i} />)
            : benefits.map((b, i) => (
                <div
                  key={`${b.title?.en}-${i}`}
                  onMouseMove={onMove}
                  style={{
                    transitionDelay: show ? `${(i % 4) * 100 + 150}ms` : "0ms",
                  }}
                  className={`group relative flex flex-col bg-black px-5 py-5 transition-all duration-700 hover:bg-[#0a1024] ${
                    show
                      ? "translate-y-0 opacity-100"
                      : "translate-y-4 opacity-0"
                  }`}
                >
                  {/* mouse spotlight */}
                  <span
                    className="pointer-events-none absolute inset-0 z-0 opacity-0 transition duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(260px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.18), transparent 65%)",
                    }}
                  />

                  {/* top accent line on hover */}
                  <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />

                  {/* icon + title row */}
                  <div className="relative z-10 flex items-center gap-3">
                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-[#4169E1]/30 bg-[#4169E1]/10 text-[#8aa4ff] transition duration-300 group-hover:border-[#4169E1] group-hover:bg-[#4169E1] group-hover:text-white">
                      {isImageSrc(b.icon) ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={b.icon}
                          alt=""
                          width={20}
                          height={20}
                          className="h-5 w-5 object-contain"
                        />
                      ) : (
                        <Award size={20} strokeWidth={1.7} />
                      )}
                    </div>
                    <h3
                      className={`${fraunces.className} flex-1 text-base font-semibold leading-snug transition group-hover:text-[#8aa4ff]`}
                    >
                      {b.title?.[lang]}
                    </h3>
                    <span
                      className={`${fraunces.className} text-lg font-semibold text-white/15 transition group-hover:text-[#4169E1]/50`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  {/* description */}
                  <p className="relative z-10 mt-3 text-[12.5px] leading-5 text-white/55">
                    {b.subTitle?.[lang]}
                  </p>
                </div>
              ))}
        </div>
      </div>
    </section>
  );
};

export default Benifits;
