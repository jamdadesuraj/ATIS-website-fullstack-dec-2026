"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Fraunces, Manrope } from "next/font/google";
import { Check } from "lucide-react";
import {
  useGetTrasformationByIdQuery,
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

const ServicesDetails = () => {
  const { id } = useParams<{ id: string }>();
  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";

  const {
    currentData: service,
    isFetching,
    isError,
  } = useGetTrasformationByIdQuery(id, { skip: !id });

  if (isFetching && !service) {
    return (
      <div className="animate-pulse bg-[#070b1a] pb-20 pt-20 lg:pl-28">
        <div className="mx-auto h-10 w-3/4 max-w-2xl rounded bg-white/10" />
        <div className="mx-auto mt-5 h-4 w-1/2 max-w-md rounded bg-white/10" />
        <div className="mt-12 h-72 w-full bg-white/10 sm:h-96 lg:h-130" />
      </div>
    );
  }

  if (isError || !service) {
    return (
      <div className="bg-[#070b1a] py-32 text-center text-white/60">
        {lang === "ar" ? "الخدمة غير موجودة" : "Service not found"}
      </div>
    );
  }

  return (
    <article
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} relative overflow-hidden bg-[#070b1a] pb-20 pt-20 text-white lg:pl-28`}
    >
      <style>{`
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
      `}</style>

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

      {/* ---------- Top title ---------- */}
      <header className="mx-auto max-w-4xl px-5 text-center lg:px-10">
        <h2
          className={`${fraunces.className} mt-0 text-3xl font-semibold leading-tight lg:text-4xl`}
        >
          {t(service.title)}
        </h2>
        <p className="mt-5 text-sm leading-7 text-white/60 sm:text-xs">
          {t(service.subTitle)}
        </p>
      </header>

      {/* ---------- Full width image ---------- */}
      {service.img && (
        <div className="relative mt-12 h-72 w-full overflow-hidden sm:h-96 lg:h-130">
          <Image
            src={service.img}
            alt={t(service.title)}
            fill
            priority
            sizes="100vw"
            className="object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-t from-[#070b1a] via-transparent to-[#070b1a]/30" />
        </div>
      )}

      {/* ---------- Bottom info ---------- */}
      <div className="mx-auto max-w-6xl px-5 lg:px-10">
        <div className="mt-14 grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          {/* Overview */}
          <div>
            <h2
              className={`${fraunces.className} text-2xl font-semibold sm:text-3xl`}
            >
              {t(service.name)}
            </h2>
            {t(service.desc)
              .split("\n")
              .filter((p) => p.trim())
              .map((p, i) => (
                <p key={i} className="mt-5 text-[15px] leading-8 text-white/70">
                  {p}
                </p>
              ))}
          </div>

          {/* Sidebar */}
          {service.includes?.length > 0 && (
            <aside className="flex flex-col gap-5 lg:sticky lg:top-28 lg:self-start">
              <div className="rounded-3xl border border-white/10 bg-neutral-900/70 p-6">
                <h3 className={`${fraunces.className} text-lg font-semibold`}>
                  {lang === "ar" ? "ما يشمله" : "What's Included"}
                </h3>
                <ul className="mt-5 space-y-3">
                  {service.includes.map((item, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 text-sm text-white/70"
                    >
                      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#4169E1]/20 text-[#8aa4ff]">
                        <Check size={12} />
                      </span>
                      {t(item.label)}
                    </li>
                  ))}
                </ul>
              </div>
            </aside>
          )}
        </div>
      </div>
    </article>
  );
};

export default ServicesDetails;
