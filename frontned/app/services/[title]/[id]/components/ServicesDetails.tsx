"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import { useParams } from "next/navigation";
import { Fraunces, Manrope } from "next/font/google";
import { Check } from "lucide-react";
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
  } = useGetServiceByIdQuery(id, { skip: !id });

  /* ---------- Loading skeleton ---------- */
  if (isFetching && !service) {
    return (
      <div
        aria-busy="true"
        className="animate-pulse bg-[#070b1a] pb-20 pt-20 lg:pl-28"
      >
        <div className="mx-auto h-10 w-3/4 max-w-2xl rounded-lg bg-white/10" />
        <div className="mx-auto mt-5 h-4 w-1/2 max-w-md rounded bg-white/10" />
        <div className="mt-12 h-72 w-full bg-white/10 sm:h-96 lg:h-130" />
        <div className="mx-auto mt-14 grid max-w-6xl gap-12 px-5 lg:grid-cols-[1.4fr_1fr] lg:px-10">
          <div>
            <div className="h-8 w-40 rounded-lg bg-white/10" />
            <div className="mt-6 h-4 w-full rounded bg-white/10" />
            <div className="mt-3 h-4 w-full rounded bg-white/10" />
            <div className="mt-3 h-4 w-3/4 rounded bg-white/10" />
          </div>
          <div className="h-64 rounded-3xl bg-white/10" />
        </div>
      </div>
    );
  }

  if (isError || !service || service.isDeleted) {
    return (
      <div className="bg-[#070b1a] py-32 text-center text-white/60">
        {lang === "ar" ? "الخدمة غير موجودة" : "Service not found"}
      </div>
    );
  }

  const overview = t(service.desc);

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
          {t(service.serviceName)}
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
            alt={t(service.serviceName)}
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
              {lang === "ar" ? "نظرة عامة" : "Overview"}
            </h2>

            {overview ? (
              // desc rich-text editor ka HTML hai
              <div
                className="text-[15px] leading-8 text-white/70 [&_a]:text-[#8aa4ff] [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:text-white [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:text-white [&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:ps-5 [&_p]:mt-5 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:ps-5"
                dangerouslySetInnerHTML={{ __html: overview }}
              />
            ) : (
              <p className="mt-5 text-[15px] leading-8 text-white/70">
                {t(service.shortDesc)}
              </p>
            )}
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
