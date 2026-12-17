"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Fraunces, Manrope } from "next/font/google";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { useGetFaqsQuery, type ILocalizedText } from "@/store/faqApi";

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

// static text
const text = {
  en: {
    title: "Got",
    highlight: "Questions?",
    subTitle:
      "Pick a question to see the answer. Can't find yours? Just ask us.",
    answer: "Answer",
    help: "Need more help?",
    button: "Talk to us",
  },
  ar: {
    title: "لديك",
    highlight: "أسئلة؟",
    subTitle: "اختر سؤالاً لرؤية الإجابة. لم تجد سؤالك؟ اسألنا.",
    answer: "الإجابة",
    help: "تحتاج إلى مزيد من المساعدة؟",
    button: "تحدث إلينا",
  },
};

const Faq = () => {
  const [active, setActive] = useState(0);
  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";
  const ui = text[lang];

  const { data, isLoading, isError } = useGetFaqsQuery();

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

          <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
            {/* question list */}
            <div className="flex flex-col gap-2">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="flex items-center gap-4 rounded-2xl border border-white/10 bg-neutral-900/50 px-5 py-4"
                >
                  <div className="h-4 w-5 rounded bg-white/10" />
                  <div className="h-4 w-3/4 rounded bg-white/10" />
                </div>
              ))}
            </div>

            {/* answer panel */}
            <div className="rounded-3xl border border-white/10 bg-neutral-900/70 p-8 sm:p-10">
              <div className="h-3 w-16 rounded bg-white/10" />
              <div className="mt-5 h-8 w-3/4 rounded bg-white/10" />
              <div className="mt-6 h-4 w-full rounded bg-white/10" />
              <div className="mt-3 h-4 w-full rounded bg-white/10" />
              <div className="mt-3 h-4 w-2/3 rounded bg-white/10" />
              <div className="mt-10 h-11 w-36 rounded-full bg-white/10" />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const faqs = data?.filter((f) => f.status !== "inactive") ?? [];

  if (isError || faqs.length === 0) return null;

  // list chhoti ho jaye to index bahar na jaye
  const activeIndex = active < faqs.length ? active : 0;
  const current = faqs[activeIndex];

  return (
    <section
      id="faq"
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} relative overflow-hidden bg-black py-20 text-white lg:pl-28`}
    >
      <style>{`
        @keyframes faqIn { from { opacity: 0; transform: translateY(12px) } to { opacity: 1; transform: translateY(0) } }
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
      {/* glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-80 w-2xl -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4169E1]/10 blur-[130px]" />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <h2
            className={`${fraunces.className} text-3xl font-semibold leading-tight sm:text-4xl`}
          >
            {ui.title}{" "}
            <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
              {ui.highlight}
            </span>
          </h2>
          <p className="mt-3 text-sm leading-7 text-white/60">{ui.subTitle}</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          {/* Left: question list */}
          <ul className="flex flex-col gap-2">
            {faqs.map((f, i) => {
              const isActive = activeIndex === i;
              return (
                <li key={f._id}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    aria-pressed={isActive}
                    className={`group relative flex w-full items-center gap-4 overflow-hidden rounded-2xl border px-5 py-4 text-start transition duration-300 ${
                      isActive
                        ? "border-[#4169E1]/50 bg-[#4169E1]/10"
                        : "border-white/10 bg-neutral-900/50 hover:border-white/25 hover:bg-neutral-900"
                    }`}
                  >
                    {/* active bar */}
                    <span
                      className={`absolute inset-y-3 inset-s-0 w-0.75 rounded-full bg-[#4169E1] transition-transform duration-300 ${
                        isActive ? "scale-y-100" : "scale-y-0"
                      }`}
                    />
                    <span
                      className={`text-sm font-semibold transition ${
                        isActive ? "text-[#4169E1]" : "text-white/30"
                      }`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`flex-1 text-[15px] font-medium transition ${
                        isActive
                          ? "text-white"
                          : "text-white/70 group-hover:text-white"
                      }`}
                    >
                      {t(f.question)}
                    </span>
                    <ArrowRight
                      size={16}
                      className={`shrink-0 transition duration-300 rtl:rotate-180 ${
                        isActive
                          ? "translate-x-0 text-[#8aa4ff] opacity-100"
                          : "-translate-x-2 text-white/40 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
                      }`}
                    />
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Right: answer panel */}
          <div className="relative overflow-hidden rounded-3xl border border-white/20 bg-linear-to-br from-[#4169E1] to-indigo-500 p-8 sm:p-10 lg:sticky lg:top-28 lg:self-start">
            <span className="absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-transparent via-white to-transparent" />

            {/* watermark number */}
            <span
              className={`${fraunces.className} pointer-events-none absolute -inset-e-2 -top-6 select-none text-[9rem] font-semibold leading-none text-white/10`}
            >
              {String(activeIndex + 1).padStart(2, "0")}
            </span>

            <div
              key={current._id}
              className="relative"
              style={{ animation: "faqIn 0.4s ease-out" }}
            >
              <p className="text-[10px] font-semibold uppercase tracking-widest text-white/70">
                {ui.answer}
              </p>
              <h3
                className={`${fraunces.className} mt-3 text-2xl font-semibold leading-snug sm:text-3xl`}
              >
                {t(current.question)}
              </h3>
              <p className="mt-5 text-[15px] leading-8 text-white/85">
                {t(current.answer)}
              </p>
            </div>

            <div className="relative mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-6">
              <span className="text-sm text-white/80">{ui.help}</span>
              <Link
                href="/contact"
                className="group inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#4169E1] transition hover:-translate-y-0.5"
              >
                {ui.button}
                <ArrowUpRight
                  size={16}
                  className="transition group-hover:rotate-45 rtl:-scale-x-100"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Faq;
