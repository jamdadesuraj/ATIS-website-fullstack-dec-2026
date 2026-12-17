/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { useEffect, useRef, useState } from "react";
import { Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight } from "lucide-react";
import { useGetSettingsQuery } from "@/store/settingApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const lang: "en" | "ar" = "en"; // swap with your locale hook if the site is bilingual

type Office = {
  id: string;
  country: string;
  code: string; // 2-letter ISO code for the flag
  badge: string;
  address: string;
  mapUrl: string;
};

// opens Google Maps with the address pinned
const mapLink = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

/* ---------- helpers (outside the component) ---------- */
const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

/* ---------- skeleton ---------- */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-white/10 ${className}`} />
);

const OfficeSkeleton = () => (
  <div className="rounded-3xl bg-white/10 p-px">
    <div className="flex items-center gap-4 overflow-hidden rounded-[23px] bg-neutral-950 p-5">
      <Bar className="h-14 w-14 shrink-0 rounded-full" />
      <div className="min-w-0 flex-1 space-y-2.5">
        <Bar className="h-2.5 w-24" />
        <Bar className="h-5 w-3/4" />
        <Bar className="h-3 w-full" />
        <Bar className="h-3 w-2/3" />
      </div>
      <Bar className="h-8 w-10 shrink-0" />
    </div>
  </div>
);

const GlobalOfc = () => {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);
  const [mounted, setMounted] = useState(false);

  const {
    data,
    isLoading: isFetching,
    isError: hasError,
  } = useGetSettingsQuery();

  // server and first client render both show the skeleton
  const settings = mounted ? data : undefined;
  const isLoading = !mounted || isFetching;
  const isError = mounted && hasError;

  useEffect(() => {
    setMounted(true);
  }, []);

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

  // country, flag and badge are fixed; addresses come from settings
  const headAddress = settings?.headOfficeAddress?.[lang]?.trim();
  const branchAddress = settings?.branchOfficeAddress?.[lang]?.trim();

  const offices: Office[] = [];
  if (headAddress) {
    offices.push({
      id: "head",
      country: "United Arab Emirates",
      code: "ae",
      badge: "Head Office",
      address: headAddress,
      mapUrl: mapLink(headAddress),
    });
  }
  if (branchAddress) {
    offices.push({
      id: "branch",
      country: "India",
      code: "in",
      badge: "Branch Office",
      address: branchAddress,
      mapUrl: mapLink(branchAddress),
    });
  }

  // nothing to show after loading finished
  if (!isLoading && (isError || offices.length === 0)) return null;

  return (
    <section
      ref={ref}
      id="global-offices"
      className={`${manrope.className} relative overflow-hidden bg-black pb-20 pt-20 text-white lg:pb-20 lg:pl-28 lg:pt-20`}
    >
      <style>{`
        @keyframes glowFloat { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,30px) scale(1.12)} }
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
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
          <h2
            className={`${fraunces.className} mt-0 text-3xl font-semibold leading-tight sm:text-3xl lg:text-4xl`}
          >
            Our Global{" "}
            <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
              Offices
            </span>
          </h2>
          <p className="mt-5 text-sm leading-7 text-white/60 sm:text-xs">
            We are present in multiple countries to serve you better.
          </p>
        </div>

        {/* ---------- Small cards ---------- */}
        <div
          className={`mx-auto mt-12 grid max-w-4xl gap-5 ${
            isLoading || offices.length > 1 ? "sm:grid-cols-2" : "max-w-md"
          }`}
        >
          {isLoading
            ? Array.from({ length: 2 }).map((_, i) => (
                <OfficeSkeleton key={i} />
              ))
            : offices.map((o, i) => (
                <a
                  key={o.id}
                  href={o.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`View ${o.country} office on map`}
                  onMouseMove={onMove}
                  style={{
                    transitionDelay: show ? `${i * 150 + 200}ms` : "0ms",
                  }}
                  className={`group relative block rounded-3xl bg-white/10 p-px transition-all duration-700 hover:-translate-y-2 ${
                    show
                      ? "translate-y-0 opacity-100"
                      : "translate-y-12 opacity-0"
                  }`}
                >
                  {/* gradient border on hover */}
                  <span className="pointer-events-none absolute inset-0 rounded-3xl bg-linear-to-br from-[#4169E1] via-indigo-300/60 to-[#4169E1]/20 opacity-0 transition duration-500 group-hover:opacity-100" />
                  {/* glow under card */}
                  <span className="pointer-events-none absolute inset-x-6 -bottom-4 h-8 rounded-full bg-[#4169E1]/0 blur-2xl transition duration-500 group-hover:bg-[#4169E1]/50" />

                  <div className="relative flex items-center gap-4 overflow-hidden rounded-[23px] bg-neutral-950 p-5">
                    {/* mouse spotlight */}
                    <span
                      className="pointer-events-none absolute inset-0 opacity-0 transition duration-500 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(220px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.22), transparent 65%)",
                      }}
                    />

                    {/* flag */}
                    <span className="relative grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full border border-white/15 bg-white/5 transition duration-500 group-hover:border-[#4169E1] group-hover:shadow-[0_0_20px_2px_rgba(65,105,225,0.5)]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`https://flagcdn.com/w80/${o.code}.png`}
                        alt={`${o.country} flag`}
                        width={56}
                        height={56}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-110"
                      />
                    </span>

                    {/* text */}
                    <div className="relative min-w-0">
                      <p className="text-[10px] font-semibold uppercase tracking-widest text-[#8aa4ff]">
                        {o.badge}
                      </p>
                      <h3
                        className={`${fraunces.className} mt-1 truncate text-lg font-semibold text-white transition group-hover:text-[#8aa4ff]`}
                      >
                        {o.country}
                      </h3>
                      <p className="mt-1.5 flex items-start gap-1.5 text-xs leading-5 text-white/55 transition group-hover:text-white/80">
                        <svg
                          viewBox="0 0 24 24"
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#4169E1]"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                          <circle cx="12" cy="10" r="3" />
                        </svg>
                        <span className="line-clamp-2">{o.address}</span>
                      </p>
                    </div>

                    {/* number + arrow */}
                    <div className="relative ml-auto flex shrink-0 flex-col items-end gap-2">
                      <span
                        className={`${fraunces.className} text-3xl font-semibold text-white/10`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-white/5 text-white transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                        <ArrowUpRight size={14} />
                      </span>
                    </div>
                  </div>
                </a>
              ))}
        </div>
      </div>
    </section>
  );
};

export default GlobalOfc;
