"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight } from "lucide-react";
import ThemeBtn from "../components/ThemeBtn"; // path apne project ke hisaab se adjust kijiye
import { useGetServicesQuery, type ILocalizedText } from "@/store/servicesApi";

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

const toSlug = (value?: string) =>
  value
    ?.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || undefined;

// static text (API mein nahi hai)
const text = {
  en: {
    tabs: ["Services", "Portfolio", "Clients", "Insights"],
    viewAll: "View All Services",
    discuss: "Discuss Your Project",
    more: "Learn more",
  },
  ar: {
    tabs: ["الخدمات", "أعمالنا", "العملاء", "المقالات"],
    viewAll: "عرض جميع الخدمات",
    discuss: "ناقش مشروعك",
    more: "اعرف المزيد",
  },
};

const tabHrefs = ["#services", "#portfolio", "#our-clients", "#insights"];

const Services = () => {
  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";
  const ui = text[lang];

  const { data, isLoading, isError } = useGetServicesQuery();
  const section = data && !data.isDeleted ? data : null;
  // sirf pehli 3 services dikhao (baaki /services page par)
  const services =
    section?.service?.filter((s) => !s.isDeleted).slice(0, 3) ?? [];

  return (
    // lg:pl-28 = sidebar width, taaki content sidebar ke peeche na chhupe
    <section
      id="services"
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} relative overflow-hidden bg-neutral-950 pb-28 pt-0 text-white lg:pl-28`}
    >
      {/* background glow */}
      <div className="pointer-events-none absolute left-1/2 top-40 h-120 w-120 -translate-x-1/2 rounded-full bg-[#4169E1]/20 blur-[140px] lg:left-[calc(50%+3.5rem)]" />

      {/* ---------- Top tab bar ---------- */}
      <nav className="relative flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-5 py-8 sm:gap-x-8">
        {ui.tabs.map((label, i) => (
          <div key={tabHrefs[i]} className="flex items-center gap-4 sm:gap-8">
            <a
              href={tabHrefs[i]}
              className="text-sm font-medium tracking-wide text-white/70 transition hover:text-[#4169E1] sm:text-base"
            >
              {label}
            </a>
            {i !== ui.tabs.length - 1 && (
              <span className="h-2.5 w-2.5 rounded-full bg-[#4169E1]/60 shadow-[0_0_10px_2px_rgba(65,105,225,0.5)]" />
            )}
          </div>
        ))}
      </nav>

      {/* ---------- Full width horizontal line ---------- */}
      <div className="relative h-px w-full bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* ---------- Vertical partition line ---------- */}
      <div className="relative mx-auto h-20 w-px bg-linear-to-b from-[#4169E1] to-transparent" />
      <div className="mt-0 flex items-center justify-center">
        <ThemeBtn
          text={ui.viewAll}
          href="/services"
          className="bg-white border-white"
        />
      </div>

      {/* ---------- Loading skeleton ---------- */}
      {isLoading && (
        <div aria-busy="true" className="relative animate-pulse">
          {/* heading */}
          <div className="mx-auto max-w-4xl px-5">
            <div className="mx-auto h-9 w-full max-w-2xl rounded-lg bg-white/10" />
            <div className="mx-auto mt-3 h-9 w-2/3 max-w-md rounded-lg bg-white/10" />
            <div className="mx-auto mt-5 h-4 w-3/4 max-w-lg rounded bg-white/10" />
          </div>

          {/* rows */}
          <div className="mx-auto mt-24 flex max-w-6xl flex-col gap-20 px-5 lg:gap-28 lg:px-8">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="grid items-center gap-8 lg:grid-cols-2 lg:gap-24"
              >
                <div
                  className={`aspect-4/3 rounded-2xl bg-white/10 ${
                    i % 2 !== 0 ? "lg:order-2" : ""
                  }`}
                />
                <div>
                  <div className="h-8 w-2/3 rounded-lg bg-white/10" />
                  <div className="mt-6 h-4 w-full rounded bg-white/10" />
                  <div className="mt-3 h-4 w-full rounded bg-white/10" />
                  <div className="mt-3 h-4 w-3/4 rounded bg-white/10" />
                  <div className="mt-8 h-11 w-44 rounded-full bg-white/10" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ---------- Heading ---------- */}
      {!isError && section && (
        <div className="relative mx-auto max-w-4xl px-5 text-center">
          <h1
            className={`${fraunces.className} mt-0 text-3xl font-semibold leading-tight lg:text-4xl`}
          >
            {t(section.title)}{" "}
            <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
              {t(section.highlightText)}
            </span>
          </h1>
          <p className="mt-4 text-sm leading-7 text-white/60">
            {t(section.subTitle)}
          </p>
        </div>
      )}

      {/* ---------- Rows ---------- */}
      {!isError && services.length > 0 && (
        <div className="relative mx-auto mt-24 max-w-6xl px-5 lg:px-8">
          {/* middle royal-blue line (desktop) */}
          <div className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-px -translate-x-1/2 bg-linear-to-b from-transparent via-[#4169E1] to-transparent lg:block" />

          <div className="flex flex-col gap-20 lg:gap-28">
            {services.map((s, i) => {
              const reverse = i % 2 !== 0;

              return (
                <article
                  key={s._id}
                  id={toSlug(s.serviceName?.en) ?? s._id}
                  className="relative grid items-center gap-8 lg:grid-cols-2 lg:gap-24"
                >
                  {/* horizontal line: image <-> dot <-> content */}
                  <span className="pointer-events-none absolute left-1/2 top-1/2 hidden h-px w-15 -translate-x-1/2 -translate-y-1/2 bg-[#4169E1] shadow-[0_0_12px_1px_rgba(65,105,225,0.7)] lg:block" />

                  {/* center dot */}
                  <span className="absolute left-1/2 top-1/2 z-10 hidden h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#4169E1] bg-neutral-950 shadow-[0_0_20px_4px_rgba(65,105,225,0.6)] lg:block" />

                  {/* Image */}
                  <div className={reverse ? "lg:order-2" : "lg:order-1"}>
                    <div className="group relative aspect-4/3 overflow-hidden rounded-2xl border border-white/10 shadow-[0_0_60px_-20px_#4169E1] transition duration-500 hover:border-[#4169E1]">
                      {s.img && (
                        <Image
                          src={s.img}
                          alt={t(s.serviceName)}
                          fill
                          sizes="(min-width: 1024px) 45vw, 100vw"
                          className="object-cover transition duration-700 group-hover:scale-105"
                        />
                      )}
                      <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-transparent" />
                      <span
                        className={`${fraunces.className} absolute bottom-4 inset-s-5 text-5xl font-semibold text-white/80`}
                      >
                        {String(i + 1).padStart(2, "0")}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className={reverse ? "lg:order-1" : "lg:order-2"}>
                    <h2
                      className={`${fraunces.className} pt-5 text-2xl font-semibold leading-snug sm:text-3xl`}
                    >
                      {t(s.serviceName)}
                    </h2>

                    <p className="mt-4 text-sm leading-7 text-white/65 sm:text-[15px]">
                      {t(s.shortDesc)}
                    </p>

                    <div className="mt-8 flex flex-wrap items-center gap-5">
                      <ThemeBtn
                        text={ui.discuss}
                        href="/contact"
                        className="bg-white border-white"
                      />
                      <Link
                        href={`/services/${toSlug(s.serviceName?.en) ?? "service"}/${s._id}`}
                        className="group/link inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#8aa4ff] transition hover:text-white"
                      >
                        {ui.more}
                        <ArrowUpRight
                          size={16}
                          className="transition group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5 rtl:-scale-x-100"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};

export default Services;
