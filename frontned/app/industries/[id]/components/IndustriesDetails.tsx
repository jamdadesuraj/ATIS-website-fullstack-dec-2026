"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { skipToken } from "@reduxjs/toolkit/query";
import { Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight, Check } from "lucide-react";
import {
  useGetIndustriesQuery,
  useGetIndustryByIdQuery,
  type ILocalizedText,
} from "@/store/industryApi";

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

// title se URL slug
const toSlug = (value?: string) =>
  value
    ?.toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "industry";

// static text
const text = {
  en: {
    notFound: "Industry not found",
    quote: "Get A Quote",
    others: "Other Industries We Serve",
  },
  ar: {
    notFound: "القطاع غير موجود",
    quote: "اطلب عرض سعر",
    others: "قطاعات أخرى نخدمها",
  },
};

const IndustriesDetails = () => {
  const { id } = useParams<{ id?: string }>();
  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";
  const ui = text[lang];

  const {
    currentData: industry,
    isFetching,
    isError,
  } = useGetIndustryByIdQuery(id ?? skipToken);
  const { data: section } = useGetIndustriesQuery();

  /* ---------- Loading skeleton ---------- */
  if (isFetching && !industry) {
    return (
      <section
        aria-busy="true"
        className="relative overflow-hidden bg-[#070b1a] py-20 lg:pl-28"
      >
        <div className="mx-auto max-w-7xl animate-pulse px-5 lg:px-10">
          <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
            <div className="aspect-4/3 rounded-3xl bg-white/10" />
            <div>
              <div className="h-10 w-3/4 rounded-lg bg-white/10" />
              <div className="mt-6 h-4 w-full rounded bg-white/10" />
              <div className="mt-3 h-4 w-full rounded bg-white/10" />
              <div className="mt-3 h-4 w-2/3 rounded bg-white/10" />
              <div className="mt-8 grid grid-cols-3 gap-4">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-16 rounded-lg bg-white/10" />
                ))}
              </div>
            </div>
          </div>
          <div className="mt-24 grid gap-5 lg:grid-cols-2">
            <div className="h-64 rounded-3xl bg-white/10" />
            <div className="h-64 rounded-3xl bg-white/10" />
          </div>
        </div>
      </section>
    );
  }

  if (isError || !industry || industry.isDeleted) {
    return (
      <section className="bg-[#070b1a] py-32 text-center text-white/60">
        {ui.notFound}
      </section>
    );
  }

  const name = `${t(industry.title)} ${t(industry.highlightText)}`.trim();
  const desc = t(industry.desc);

  const others = (section?.industry ?? [])
    .filter((i) => !i.isDeleted && i._id !== id)
    .slice(0, 4);

  return (
    <section
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} relative overflow-hidden bg-[#070b1a] py-20 text-white lg:pl-28`}
    >
      {/* top line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* glow */}
      <div className="pointer-events-none absolute -left-24 top-1/4 h-80 w-80 rounded-full bg-[#4169E1]/10 blur-[120px]" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        {/* ---------- Overview ---------- */}
        <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
          {industry.img && (
            <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-white/10">
              <Image
                src={industry.img}
                alt={name}
                fill
                priority
                sizes="(min-width: 1024px) 45vw, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#070b1a]/60 to-transparent" />
            </div>
          )}

          <div>
            <h2
              className={`${fraunces.className} text-3xl font-semibold leading-tight sm:text-4xl`}
            >
              {t(industry.title)}{" "}
              <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
                {t(industry.highlightText)}
              </span>
            </h2>

            {t(industry.subTitle) && (
              <p className="mt-4 text-sm font-semibold text-[#8aa4ff]">
                {t(industry.subTitle)}
              </p>
            )}
            <p className="mt-5 text-[15px] leading-8 text-white/70">
              {t(industry.shortDesc)}
            </p>

            {industry.counter?.length > 0 && (
              <div className="mt-8 grid grid-cols-3 gap-y-6 border-t border-white/10 pt-6">
                {industry.counter.map((s, i) => (
                  <div key={i} className="px-4 first:ps-0">
                    <p
                      className={`${fraunces.className} text-2xl font-semibold sm:text-3xl`}
                    >
                      {t(s.value)}
                    </p>
                    <p className="mt-1 text-[11px] text-white/50">
                      {t(s.label)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ---------- Description (HTML from the admin editor) ---------- */}
        {desc && (
          <div
            className="mt-16 text-[15px] leading-8 text-white/70 [&_a]:text-[#8aa4ff] [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:text-white [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:text-white [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:ps-5 [&_p]:mt-5 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:ps-5"
            dangerouslySetInnerHTML={{ __html: desc }}
          />
        )}

        {/* ---------- Challenges + Why ---------- */}
        <div className="mt-24 grid gap-5 lg:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-neutral-900/70 p-8">
            <h3 className={`${fraunces.className} text-xl font-semibold`}>
              {t(industry.challengesTitle)}
            </h3>
            <ul className="mt-6 space-y-4">
              {industry.challenges?.map((c, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm text-white/70"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#4169E1]" />
                  {t(c.label)}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-linear-to-br from-[#4169E1] to-indigo-400 p-8">
            <span className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-transparent via-white to-transparent" />
            <h3 className={`${fraunces.className} text-xl font-semibold`}>
              {t(industry.whyTitle)}
            </h3>
            <ul className="mt-6 space-y-4">
              {industry.Why?.map((w, i) => (
                <li
                  key={i}
                  className="flex items-start gap-3 text-sm text-white/90"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-white/20">
                    <Check size={12} />
                  </span>
                  {t(w.label)}
                </li>
              ))}
            </ul>
            <Link
              href="/contact"
              className="group mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#4169E1] transition hover:-translate-y-0.5"
            >
              {ui.quote}
              <ArrowUpRight
                size={16}
                className="transition group-hover:rotate-45 rtl:-scale-x-100"
              />
            </Link>
          </div>
        </div>

        {/* ---------- Other industries ---------- */}
        {others.length > 0 && (
          <div className="mt-24">
            <div className="flex items-center gap-4">
              <h2
                className={`${fraunces.className} text-xl font-semibold sm:text-2xl`}
              >
                {ui.others}
              </h2>
              <span className="h-px flex-1 bg-linear-to-r from-[#4169E1]/60 via-white/10 to-transparent rtl:bg-linear-to-l" />
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((o) => {
                const otherName = `${t(o.title)} ${t(o.highlightText)}`.trim();
                const slug = toSlug(
                  `${o.title?.en ?? ""} ${o.highlightText?.en ?? ""}`,
                );

                return (
                  <Link
                    key={o._id}
                    href={`/industries/${slug}/${o._id}`}
                    className="group relative block aspect-4/3 overflow-hidden rounded-3xl border border-white/10 transition duration-500 hover:-translate-y-1 hover:border-[#4169E1]/60"
                  >
                    {o.img && (
                      <Image
                        src={o.img}
                        alt={otherName}
                        fill
                        sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw"
                        className="object-cover transition duration-700 group-hover:scale-110"
                      />
                    )}
                    <div className="absolute inset-0 bg-linear-to-t from-[#070b1a] via-[#070b1a]/40 to-transparent" />
                    <span className="absolute inset-e-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/40 backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                      <ArrowUpRight size={16} className="rtl:-scale-x-100" />
                    </span>
                    <h3
                      className={`${fraunces.className} absolute inset-x-0 bottom-0 p-5 text-base font-semibold transition group-hover:text-[#8aa4ff]`}
                    >
                      {otherName}
                    </h3>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default IndustriesDetails;
