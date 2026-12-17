"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight } from "lucide-react";
import {
  useGetAITrasformationQuery,
  type ILocalizedText,
} from "@/store/aiTrasformationApi";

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
    .replace(/^-|-$/g, "") || "service";

const AITrasformationList = ({ currentId }: { currentId?: string }) => {
  const { id } = useParams<{ id?: string }>();
  const activeId = currentId ?? id;

  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";

  const { data, isLoading, isError } = useGetAITrasformationQuery({
    status: "active",
  });

  /* ---------- Loading skeleton ---------- */
  if (isLoading) {
    return (
      <section
        aria-busy="true"
        className="relative overflow-hidden bg-[#070b1a] py-20 lg:pl-28"
      >
        <div className="mx-auto max-w-7xl animate-pulse px-5 lg:px-10">
          {/* heading */}
          <div className="mx-auto h-9 w-72 rounded-lg bg-white/10" />
          <div className="mx-auto mt-4 h-4 w-full max-w-md rounded bg-white/10" />

          {/* cards */}
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="relative aspect-4/3 rounded-3xl bg-white/10"
              >
                <div className="absolute inset-x-5 bottom-5">
                  <div className="h-4 w-3/4 rounded bg-white/10" />
                  <div className="mt-3 h-px w-full bg-white/15" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const items = (data?.trasformation ?? []).filter((s) => s._id !== activeId);

  if (isError || !data || items.length === 0) return null;

  return (
    <section
      id="services-list"
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} relative overflow-hidden bg-[#070b1a] py-20 text-white lg:pl-28`}
    >
      {/* top line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />
      {/* top vertical line connected to the top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center lg:pl-28">
        <div className="relative h-20 w-px bg-linear-to-b from-[#4169E1] via-[#4169E1]/70 to-transparent">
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
            {t(data.title)}{" "}
            <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
              {t(data.highlightText)}
            </span>
          </h2>
          <p className="mt-3 text-sm leading-7 text-white/60">
            {t(data.subTitle)}
          </p>
        </div>

        {/* Grid */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((s, i) => (
            <Link
              key={s._id}
              href={`/ai-transformation/${toSlug(s.title?.en)}/${s._id}`}
              className="group relative block aspect-4/3 overflow-hidden rounded-3xl border border-white/10 transition duration-500 hover:-translate-y-1 hover:border-[#4169E1]/60"
            >
              {s.img && (
                <Image
                  src={s.img}
                  alt={t(s.title)}
                  fill
                  sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                  className="object-cover transition duration-700 group-hover:scale-110"
                />
              )}
              <div className="absolute inset-0 bg-linear-to-t from-[#070b1a] via-[#070b1a]/40 to-transparent" />

              {/* number */}
              <span className="absolute inset-s-4 top-4 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[11px] font-semibold backdrop-blur">
                {String(i + 1).padStart(2, "0")}
              </span>

              {/* arrow */}
              <span className="absolute inset-e-4 top-4 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/40 backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                <ArrowUpRight size={18} className="rtl:-scale-x-100" />
              </span>

              {/* title */}
              <div className="absolute inset-x-0 bottom-0 p-5">
                <h3
                  className={`${fraunces.className} text-base font-semibold leading-snug transition group-hover:text-[#8aa4ff]`}
                >
                  {t(s.title)}
                </h3>
                <span className="mt-3 block h-px w-full bg-white/15">
                  <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default AITrasformationList;
