"use client";

import React, { useSyncExternalStore } from "react";
import { Fraunces, Manrope } from "next/font/google";
import {
  Headphones,
  ShieldCheck,
  Users,
  Wallet,
  Zap,
  Award,
} from "lucide-react";
import ThemeBtn from "@/app/components/ThemeBtn";
import {
  useGetWhyChooseUsQuery,
  type ILocalizedText,
} from "@/store/whyChooseUsApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

// API mein icon ka naam ho to yahan se milega
const iconMap = { Users, Zap, ShieldCheck, Headphones, Wallet, Award };
const fallbackIcons = Object.values(iconMap);

// <html lang="en | ar"> se language
const subscribe = (cb: () => void) => {
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, { attributeFilter: ["lang"] });
  return () => observer.disconnect();
};
const getLang = (): "en" | "ar" =>
  document.documentElement.lang.startsWith("ar") ? "ar" : "en";

const WhyChooseUs = () => {
  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";

  const { data, isLoading, isError } = useGetWhyChooseUsQuery();

  /* ---------- Loading skeleton ---------- */
  if (isLoading) {
    return (
      <section
        aria-busy="true"
        className="relative overflow-hidden bg-[#070b1a] py-20 lg:pl-28"
      >
        <div className="mx-auto grid max-w-7xl animate-pulse gap-12 px-5 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:px-10">
          {/* left */}
          <div>
            <div className="h-9 w-64 rounded-lg bg-white/10" />
            <div className="mt-5 h-4 w-full max-w-md rounded bg-white/10" />
            <div className="mt-3 h-4 w-3/4 max-w-sm rounded bg-white/10" />
            <div className="mt-6 h-11 w-36 rounded-full bg-white/10" />
          </div>

          {/* cards */}
          <div className="grid gap-5 sm:grid-cols-2">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="rounded-3xl border border-white/10 bg-neutral-900/70 p-7"
              >
                <div className="h-12 w-12 rounded-2xl bg-white/10" />
                <div className="mt-6 h-5 w-32 rounded bg-white/10" />
                <div className="mt-3 h-3 w-full rounded bg-white/10" />
                <div className="mt-2 h-3 w-2/3 rounded bg-white/10" />
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  const section = data?.find((item) => !item.isDeleted);

  if (isError || !section) return null;

  return (
    <section
      id="why-choose-us"
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} relative overflow-hidden bg-[#070b1a] py-20 text-white lg:pl-28`}
    >
      {/* top line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* glow */}
      <div className="pointer-events-none absolute -left-20 top-1/3 h-80 w-80 rounded-full bg-[#4169E1]/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl gap-12 px-5 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:px-10">
        {/* Left */}
        <div className="lg:sticky lg:top-28 lg:self-start">
          <h2
            className={`${fraunces.className} text-3xl font-semibold leading-tight sm:text-4xl`}
          >
            {t(section.title)}{" "}
            <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
              {t(section.highlightText)}
            </span>
          </h2>
          <p className="mt-4 max-w-md text-sm leading-7 text-white/60">
            {t(section.subTitle)}
          </p>

          <ThemeBtn
            text={lang === "ar" ? "تواصل معنا" : "Get In Touch"}
            href="/contact"
            className="mt-4 bg-white border-white"
          />
        </div>

        {/* Right: cards */}
        <div className="grid gap-5 sm:grid-cols-2">
          {section.features?.map((feature, i) => {
            const isImage = /^(https?:|\/)/.test(feature.icon ?? "");
            const Icon =
              iconMap[feature.icon as keyof typeof iconMap] ??
              fallbackIcons[i % fallbackIcons.length];

            return (
              <div
                key={i}
                className="group relative overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/70 p-7 transition duration-500 hover:-translate-y-1 hover:border-[#4169E1]/60"
              >
                {/* hover glow */}
                <span className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-[#4169E1]/0 blur-3xl transition duration-500 group-hover:bg-[#4169E1]/30" />

                <div className="relative flex items-center justify-between">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#4169E1]/15 text-[#8aa4ff] transition duration-500 group-hover:bg-[#4169E1] group-hover:text-white">
                    {isImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={feature.icon}
                        alt=""
                        className="h-6 w-6 object-contain"
                      />
                    ) : (
                      <Icon size={22} />
                    )}
                  </span>
                  <span className="text-sm font-semibold text-white/20 transition group-hover:text-[#4169E1]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3
                  className={`${fraunces.className} relative mt-6 text-lg font-semibold`}
                >
                  {t(feature.title)}
                </h3>
                <p className="relative mt-2 text-[13px] leading-6 text-white/60">
                  {t(feature.desc)}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
