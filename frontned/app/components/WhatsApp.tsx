"use client";

import { useSyncExternalStore } from "react";
import { FaWhatsapp } from "react-icons/fa";
import ChatBot from "./ChatBot";
import { useGetSettingsQuery } from "@/store/settingApi";
import Link from "next/link";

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
    label: "Chat on WhatsApp",
    message: "Hello, I would like to know more about your services.",
  },
  ar: {
    label: "تواصل عبر واتساب",
    message: "مرحباً، أود معرفة المزيد عن خدماتكم.",
  },
};

/* ---------- Floating stack ---------- */

const WhatsApp = () => {
  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const ui = text[lang];

  const { data: settings, isLoading } = useGetSettingsQuery();

  // wa.me needs digits only, so spaces and "+" are stripped
  const digits = settings?.whatsappNo?.replace(/\D/g, "");

  const href = digits
    ? `https://wa.me/${digits}?text=${encodeURIComponent(ui.message)}`
    : settings?.whatsApp;

  return (
    // z-50: below the mobile menu overlay (z-60) and menu (z-70)
    <div className="fixed bottom-26 right-5 z-50 flex flex-col items-end gap-4 sm:bottom-8 sm:right-8">
      {/* loading skeleton */}
      {isLoading && (
        <span
          aria-busy="true"
          className="h-12 w-12 animate-pulse rounded-full bg-[#25D366]/30 sm:h-14 sm:w-14"
        />
      )}

      {/* WhatsApp */}
      {!isLoading && href && (
        <Link
          href={href}
          aria-label={ui.label}
          target="_blank"
          rel="noopener noreferrer"
          className="group relative flex items-center justify-end outline-none"
        >
          {/* Label bubble (left of the button) */}
          <span
            dir={lang === "ar" ? "rtl" : "ltr"}
            className="pointer-events-none absolute right-full mr-4 -translate-x-2 whitespace-nowrap rounded-lg bg-[#101b2d] px-4 py-2 text-xs font-semibold tracking-wide text-white opacity-0 shadow-xl transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
          >
            {ui.label}
          </span>

          <span className="grid h-12 w-12 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_8px_30px_rgba(37,211,102,0.4)] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#20bd5a] group-focus-visible:ring-2 group-focus-visible:ring-[#1a2d5e] group-focus-visible:ring-offset-2 sm:h-14 sm:w-14">
            <FaWhatsapp className="text-2xl sm:text-3xl" />
          </span>
        </Link>
      )}

      {/* Chatbot (radar image + chatbox) */}
      <ChatBot />
    </div>
  );
};

export default WhatsApp;
