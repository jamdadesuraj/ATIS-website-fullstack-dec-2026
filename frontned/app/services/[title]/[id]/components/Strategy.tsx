"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Fraunces, Manrope } from "next/font/google";
import {
  useGetServiceByIdQuery,
  type ILocalizedText,
} from "@/store/servicesApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

// <html lang="en | ar"> se language
const subscribe = (cb: () => void) => {
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, { attributeFilter: ["lang"] });
  return () => observer.disconnect();
};
const getLang = (): "en" | "ar" =>
  document.documentElement.lang.startsWith("ar") ? "ar" : "en";

const Strategy = () => {
  const { id } = useParams<{ id: string }>();
  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";

  const { currentData: service, isFetching } = useGetServiceByIdQuery(id, {
    skip: !id,
  });

  /* ---------- Loading skeleton ---------- */
  if (isFetching && !service) {
    return (
      <div
        aria-busy="true"
        className="animate-pulse bg-[#070b1a] py-20 lg:pl-28"
      >
        <div className="mx-auto h-9 w-72 rounded-lg bg-white/10" />
        <div className="mx-auto mt-4 h-4 w-1/2 max-w-md rounded bg-white/10" />
        <div className="mx-auto mt-12 grid max-w-7xl gap-5 px-5 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-3/4 rounded-3xl bg-white/10" />
          ))}
        </div>
      </div>
    );
  }

  if (!service || service.isDeleted || !service.Strategy?.length) return null;

  // title ka aakhri word coloured
  const words = t(service.StrategyTitle).trim().split(" ");
  const highlight = words.pop();

  return (
    <section
      id="strategy"
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} relative overflow-hidden bg-[#070b1a] py-20 text-white lg:pl-28`}
    >
      {/* royal blue glow (top) */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-105 w-180 rounded-full bg-[#4169E1]/25 blur-[130px] lg:ml-14"
        style={{ animation: "glowFloat 9s ease-in-out infinite" }}
      />
      {/* royal blue glow (bottom) */}
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 h-105 w-180 rounded-full bg-[#4169E1]/25 blur-[130px] lg:ml-14"
        style={{ animation: "glowFloatUp 9s ease-in-out infinite" }}
      />
      {/* top line */}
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

      <div className="mx-auto max-w-7xl px-5 lg:px-10">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <h2
            className={`${fraunces.className} text-3xl font-semibold leading-tight sm:text-4xl`}
          >
            {words.join(" ")}{" "}
            <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
              {highlight}
            </span>
          </h2>
          <p className="mt-3 text-sm leading-7 text-white/60">
            {t(service.StrategySubTitle)}
          </p>
        </div>

        {/* Cards */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {service.Strategy.map((s, i) => (
            <div
              key={i}
              className="group relative aspect-3/4 overflow-hidden rounded-3xl border border-white/10"
            >
              {s.img && (
                <Image
                  src={s.img}
                  alt={t(s.title)}
                  fill
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-110"
                />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-[#070b1a] via-[#070b1a]/30 to-transparent" />

              {/* number */}
              <span className="absolute inset-s-5 top-5 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-xs font-semibold backdrop-blur">
                {String(i + 1).padStart(2, "0")}
              </span>

              {/* title at bottom */}
              <div className="absolute inset-x-0 bottom-0 p-6">
                <h3
                  className={`${fraunces.className} text-xl font-semibold transition group-hover:text-[#8aa4ff]`}
                >
                  {t(s.title)}
                </h3>
                <span className="mt-4 block h-px w-full bg-white/15">
                  <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Strategy;
