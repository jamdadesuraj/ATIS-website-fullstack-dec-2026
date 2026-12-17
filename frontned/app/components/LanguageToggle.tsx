"use client";
import { useSyncExternalStore } from "react";
import { useLanguage } from "../../providers/LanguageContext";

const options = [
  { code: "en", label: "EN" },
  { code: "ar", label: "العربية" },
] as const;

const noopSubscribe = () => () => {};

const LangToggle = () => {
  const { lang, toggleLang } = useLanguage();

  // false on the server and during hydration, true afterwards
  const mounted = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  return (
    <div
      dir="ltr"
      role="group"
      aria-label="Select language"
      className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#4169E1] bg-white p-1 shadow-md"
    >
      {options.map((o) => {
        const active = mounted && lang === o.code;

        return (
          <button
            key={o.code}
            type="button"
            lang={o.code}
            aria-pressed={active}
            onClick={() => {
              if (lang !== o.code) toggleLang();
            }}
            className={`min-w-12 cursor-pointer whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold leading-5 transition-colors ${
              active
                ? "bg-[#4169E1] text-white"
                : "text-gray-700 hover:bg-[#4169E1]/10"
            }`}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
};

export default LangToggle;
