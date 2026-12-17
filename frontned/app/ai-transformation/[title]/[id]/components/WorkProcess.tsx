"use client";

import React, { useSyncExternalStore } from "react";
import { Fraunces, Manrope } from "next/font/google";
import { Code2, Lightbulb, PenTool, Rocket, Search } from "lucide-react";
import {
  useGetWorkProcessQuery,
  type ILocalizedText,
} from "@/store/workProcessApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

// API mein icon ka naam ho to yahan se milega
const iconMap = { Search, Lightbulb, PenTool, Code2, Rocket };
const fallbackIcons = Object.values(iconMap);

// <html lang="en | ar"> se language
const subscribe = (cb: () => void) => {
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, { attributeFilter: ["lang"] });
  return () => observer.disconnect();
};
const getLang = (): "en" | "ar" =>
  document.documentElement.lang.startsWith("ar") ? "ar" : "en";

const WorkProcess = () => {
  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";

  const { data, isLoading, isError } = useGetWorkProcessQuery();

  /* ---------- Loading skeleton ---------- */
  if (isLoading) {
    return (
      <section
        aria-busy="true"
        className="relative overflow-hidden bg-black py-20 lg:pl-28"
      >
        <div className="mx-auto max-w-7xl animate-pulse px-5 lg:px-10">
          {/* heading */}
          <div className="mx-auto h-9 w-64 rounded-lg bg-white/10" />
          <div className="mx-auto mt-4 h-4 w-full max-w-md rounded bg-white/10" />

          {/* steps */}
          <div className="mt-16 grid gap-10 lg:grid-cols-5 lg:gap-6">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-5 lg:flex-col lg:items-center">
                <div className="h-16 w-16 shrink-0 rounded-2xl bg-white/10" />
                <div className="flex-1 lg:mt-1 lg:w-full lg:flex-none">
                  <div className="h-5 w-24 rounded bg-white/10 lg:mx-auto" />
                  <div className="mt-3 h-3 w-full rounded bg-white/10" />
                  <div className="mt-2 h-3 w-3/4 rounded bg-white/10 lg:mx-auto" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const section = data?.[0];
  const steps =
    section?.processList?.filter((p) => p.status === "active") ?? [];

  if (isError || !section || steps.length === 0) return null;

  return (
    <section
      id="work-process"
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} relative overflow-hidden bg-black py-20 text-white lg:pl-28`}
    >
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
      {/* glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/3 h-72 w-2xl -translate-x-1/2 rounded-full bg-[#4169E1]/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <h2
            className={`${fraunces.className} text-3xl font-semibold leading-tight sm:text-4xl`}
          >
            {t(section.title)}{" "}
            <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
              {t(section.highlightText)}
            </span>
          </h2>
          <p className="mt-3 text-sm leading-7 text-white/60">
            {t(section.subTitle)}
          </p>
        </div>

        {/* Steps */}
        <ol className="relative mt-16 grid gap-10 lg:auto-cols-fr lg:grid-flow-col lg:gap-6">
          {/* desktop line */}
          <li
            aria-hidden
            className="absolute inset-x-0 top-8 hidden h-px bg-linear-to-r from-transparent via-[#4169E1]/60 to-transparent lg:block"
          />
          {/* mobile line */}
          <li
            aria-hidden
            className="absolute bottom-8 inset-s-8 top-8 w-px bg-linear-to-b from-[#4169E1]/60 via-white/10 to-transparent lg:hidden"
          />

          {steps.map((step, i) => {
            const isImage = /^(https?:|\/)/.test(step.icon ?? "");
            const Icon =
              iconMap[step.icon as keyof typeof iconMap] ??
              fallbackIcons[i % fallbackIcons.length];

            return (
              <li
                key={i}
                className="group relative flex gap-5 lg:flex-col lg:items-center lg:text-center"
              >
                {/* icon */}
                <div className="relative z-10 shrink-0">
                  <span className="grid h-16 w-16 place-items-center rounded-2xl border border-[#4169E1]/40 bg-[#0c1230] text-[#8aa4ff] transition duration-500 group-hover:-translate-y-1 group-hover:border-[#4169E1] group-hover:bg-[#4169E1] group-hover:text-white group-hover:shadow-[0_15px_40px_-10px_rgba(65,105,225,0.8)]">
                    {isImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={step.icon}
                        alt=""
                        className="h-7 w-7 object-contain"
                      />
                    ) : (
                      <Icon size={24} />
                    )}
                  </span>
                  <span className="absolute -inset-e-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-white/20 bg-[#070b1a] text-[10px] font-semibold text-white/80">
                    {i + 1}
                  </span>
                </div>

                {/* text */}
                <div className="lg:mt-6">
                  <h3
                    className={`${fraunces.className} text-lg font-semibold transition group-hover:text-[#8aa4ff]`}
                  >
                    {t(step.title)}
                  </h3>
                  <p className="mt-2 text-[13px] leading-6 text-white/60">
                    {t(step.subTitle)}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default WorkProcess;
