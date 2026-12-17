/* eslint-disable react-hooks/preserve-manual-memoization */
"use client";

import { useMemo, useSyncExternalStore } from "react";
import DOMPurify from "dompurify"; // npm i dompurify
import { Cairo, Fraunces, Manrope } from "next/font/google";
// Change this path to where your API slice lives
import {
  useGetPrivacyQuery,
  type ILocalizedText,
} from "@/store/privacyPolicyApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const cairo = Cairo({ subsets: ["arabic", "latin"] });

type Lang = "en" | "ar";

// Follows <html lang="..." dir="..."> and re-renders when either one changes
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang", "dir"],
  });
  return () => observer.disconnect();
};

const getPageLang = (): Lang => {
  const { lang, dir } = document.documentElement;
  return lang.toLowerCase().startsWith("ar") || dir === "rtl" ? "ar" : "en";
};

const getServerLang = (): Lang => "en";

// Fixed UI text that does not come from the API
const UI = {
  en: {
    contents: "Contents",
    loading: "Loading…",
    error: "We couldn't load this page.",
    retry: "Try again",
    empty: "No content has been added yet.",
  },
  ar: {
    contents: "المحتويات",
    loading: "جارٍ التحميل…",
    error: "تعذّر تحميل هذه الصفحة.",
    retry: "حاول مرة أخرى",
    empty: "لم تتم إضافة أي محتوى بعد.",
  },
};

const pad = (n: number) => String(n).padStart(2, "0");

// Cleans the editor HTML, then numbers its headings for the contents list
const prepareContent = (raw: string, headingFont: string) => {
  if (!raw || typeof window === "undefined") return { html: "", toc: [] };

  const clean = DOMPurify.sanitize(raw, {
    FORBID_TAGS: ["style"],
    FORBID_ATTR: ["style"], // editor colors would clash with the dark theme
  });
  const doc = new DOMParser().parseFromString(clean, "text/html");

  let headings = doc.body.querySelectorAll("h2");
  if (!headings.length) headings = doc.body.querySelectorAll("h3");

  const toc = Array.from(headings)
    .filter((h) => h.textContent?.trim())
    .map((h, i) => {
      const item = { id: `section-${i + 1}`, title: h.textContent!.trim() };
      h.id = item.id;

      const number = doc.createElement("span");
      number.className = "me-3 text-sm text-[#4169E1]";
      number.textContent = pad(i + 1);
      h.prepend(number);

      return item;
    });

  doc.body
    .querySelectorAll("h1, h2, h3, h4")
    .forEach((h) => h.classList.add(headingFont));

  return { html: doc.body.innerHTML, toc };
};

// Styles for the tags that come from the editor
const proseClass = [
  "min-w-0 break-words text-[15px] leading-7 text-white/70",
  "[&>:first-child]:mt-0",
  "[&_h1]:mt-10 [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:text-white",
  "[&_h2]:mt-10 [&_h2]:scroll-mt-24 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white sm:[&_h2]:text-2xl",
  "[&_h3]:mt-8 [&_h3]:scroll-mt-24 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-white",
  "[&_h4]:mt-6 [&_h4]:font-semibold [&_h4]:text-white",
  "[&_p]:mt-4",
  "[&_ul]:mt-4 [&_ul]:list-disc [&_ul]:ps-6",
  "[&_ol]:mt-4 [&_ol]:list-decimal [&_ol]:ps-6",
  "[&_li]:mt-2 [&_li[data-list=bullet]]:list-disc",
  "[&_a]:text-[#8aa4ff] [&_a]:underline",
  "[&_strong]:text-white",
  "[&_table]:mt-4 [&_table]:block [&_table]:overflow-x-auto",
  "[&_td]:border [&_td]:border-white/10 [&_td]:p-2",
  "[&_th]:border [&_th]:border-white/10 [&_th]:p-2",
  "[&_img]:max-w-full",
].join(" ");

const Skeleton = () => (
  <div aria-hidden className="animate-pulse motion-reduce:animate-none">
    <div className="flex flex-col items-center gap-4">
      <div className="h-9 w-64 max-w-full rounded bg-white/10" />
      <div className="h-4 w-96 max-w-full rounded bg-white/10" />
    </div>
    <div className="mt-12 grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-12">
      <div className="h-80 rounded-3xl bg-white/5" />
      <div className="space-y-10">
        {[0, 1, 2].map((i) => (
          <div key={i} className="space-y-4">
            <div className="h-6 w-1/2 rounded bg-white/10" />
            <div className="h-4 w-full rounded bg-white/10" />
            <div className="h-4 w-full rounded bg-white/10" />
            <div className="h-4 w-3/4 rounded bg-white/10" />
          </div>
        ))}
      </div>
    </div>
  </div>
);

const PrivacyPolicy = ({ lang: langProp }: { lang?: Lang }) => {
  const pageLang = useSyncExternalStore(subscribe, getPageLang, getServerLang);
  const lang = langProp ?? pageLang;

  const { data, isLoading, isError, refetch } = useGetPrivacyQuery();
  const policy = data?.find((item) => !item.isDeleted);

  const isAr = lang === "ar";
  const ui = UI[lang];
  const tr = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en?.trim() || "";

  const bodyFont = isAr ? cairo.className : manrope.className;
  const headingFont = isAr ? cairo.className : fraunces.className;

  const raw = tr(policy?.content);
  const { html, toc } = useMemo(
    () => prepareContent(raw, headingFont),
    [raw, headingFont],
  );

  // The last word of the title gets the gradient color
  const words = tr(policy?.title).split(" ");
  const lastWord = words.pop();

  return (
    // pl-28 = sidebar width, on the left in both languages
    <section
      id="privacy-policy"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${bodyFont} relative bg-[#070b1a] pb-16 pt-24 text-white lg:pl-28`}
    >
      {/* top line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* top vertical line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center lg:pl-28">
        <div className="relative h-20 w-px bg-linear-to-b from-[#4169E1] via-[#4169E1]/70 to-transparent">
          <span
            className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#4169E1]"
            style={{ animation: "pulseDot 2.4s ease-in-out infinite" }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 lg:px-10">
        {isLoading ? (
          <div role="status">
            <span className="sr-only">{ui.loading}</span>
            <Skeleton />
          </div>
        ) : isError && !policy ? (
          <div className="py-24 text-center">
            <p className="text-white/60">{ui.error}</p>
            <button
              type="button"
              onClick={() => refetch()}
              className="mt-4 rounded-lg bg-[#4169E1] px-5 py-2 text-sm font-semibold"
            >
              {ui.retry}
            </button>
          </div>
        ) : !policy ? (
          <p className="py-24 text-center text-white/60">{ui.empty}</p>
        ) : (
          <>
            {/* Heading */}
            <div className="mx-auto max-w-2xl text-center">
              <h1
                className={`${headingFont} text-3xl font-semibold leading-tight sm:text-4xl`}
              >
                {words.join(" ")}{" "}
                <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
                  {lastWord}
                </span>
              </h1>
              <p className="mt-3 text-sm leading-7 text-white/60">
                {tr(policy.subTitle)}
              </p>
              <p className="mt-1 text-sm leading-7 text-white/60">
                {tr(policy.shortDesc)}
              </p>
            </div>

            {/* Contents card | partition line | policy text */}
            <div
              className={`mt-12 grid gap-10 lg:gap-12 ${
                toc.length
                  ? "lg:grid-cols-[280px_1px_minmax(0,1fr)]"
                  : "mx-auto max-w-3xl"
              }`}
            >
              {toc.length > 0 && (
                <>
                  <aside className="lg:sticky lg:top-24 lg:self-start">
                    <nav className="rounded-3xl border border-white/10 bg-neutral-900/70 p-6">
                      <p
                        className={`text-xs font-semibold text-[#8aa4ff] ${isAr ? "" : "uppercase tracking-widest"}`}
                      >
                        {ui.contents}
                      </p>
                      <ul className="mt-4 space-y-1">
                        {toc.map((item, i) => (
                          <li key={item.id}>
                            <a
                              href={`#${item.id}`}
                              className="flex gap-3 rounded-lg px-3 py-2 text-sm text-white/60 transition hover:bg-white/5 hover:text-white"
                            >
                              <span className="text-[#4169E1]">
                                {pad(i + 1)}
                              </span>
                              {item.title}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  </aside>

                  <div className="hidden bg-linear-to-b from-[#4169E1]/60 via-white/10 to-transparent lg:block" />
                </>
              )}

              <div
                className={proseClass}
                dangerouslySetInnerHTML={{ __html: html }}
              />
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default PrivacyPolicy;
