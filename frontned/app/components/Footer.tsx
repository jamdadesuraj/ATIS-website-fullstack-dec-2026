// components/Footer.tsx
"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { Poppins } from "next/font/google";
import {
  FaFacebookF,
  FaInstagram,
  FaLinkedinIn,
  FaXTwitter,
  FaWhatsapp,
  FaYoutube,
} from "react-icons/fa6";
import Logo from "./Logo";
import { useGetSettingsQuery, type ILocalizedText } from "@/store/settingApi";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const navLinks = [
  { en: "Services", ar: "الخدمات", href: "/services" },
  { en: "Products", ar: "المنتجات", href: "/products" },
  { en: "Portfolio", ar: "أعمالنا", href: "/portfolio" },
  { en: "Career", ar: "الوظائف", href: "/career" },
  { en: "Insights", ar: "المقالات", href: "/blog" },
  {
    en: "Terms Of Service",
    ar: "شروط الخدمة",
    href: "/company/terms-and-conditions",
  },
  {
    en: "Privacy Policy",
    ar: "سياسة الخصوصية",
    href: "/company/privacy-policy",
  },
];

// <html lang="en | ar"> se language
const subscribe = (cb: () => void) => {
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, { attributeFilter: ["lang"] });
  return () => observer.disconnect();
};
const getLang = (): "en" | "ar" =>
  document.documentElement.lang.startsWith("ar") ? "ar" : "en";

const Footer = () => {
  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";

  const { data: settings, isLoading } = useGetSettingsQuery();

  const whatsapp =
    settings?.whatsApp ||
    (settings?.whatsappNo
      ? `https://wa.me/${settings.whatsappNo.replace(/\D/g, "")}`
      : "");

  const socials = [
    { label: "Facebook", href: settings?.facebook, Icon: FaFacebookF },
    { label: "Instagram", href: settings?.instagram, Icon: FaInstagram },
    { label: "LinkedIn", href: settings?.linkedin, Icon: FaLinkedinIn },
    { label: "X", href: settings?.twitter, Icon: FaXTwitter },
    { label: "YouTube", href: settings?.youtube, Icon: FaYoutube },
    { label: "WhatsApp", href: whatsapp, Icon: FaWhatsapp },
  ].filter((s) => !!s.href);

  const copyrights = t(settings?.footerCopyrights);

  return (
    <footer
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${poppins.className} relative overflow-hidden bg-black px-5 pb-8 pt-16 text-white sm:px-8 lg:pl-28 lg:pr-8 lg:pt-20`}
    >
      {/* ---------- Background image ---------- */}
      <Image
        src="/img/banner/footer-bg.png"
        alt=""
        fill
        sizes="100vw"
        className="pointer-events-none select-none object-cover object-center"
        aria-hidden="true"
      />

      {/* dark overlay so text stays readable */}
      <div className="pointer-events-none absolute inset-0 bg-linear-to-b from-black/80 via-black/40 to-black/75" />
      {/* top accent line */}
      <div className="absolute inset-x-0 top-0 z-10 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* soft glow (shifted to match the sidebar offset) */}
      <div className="pointer-events-none absolute left-1/2 top-0 h-56 w-130 -translate-x-1/2 rounded-full bg-[#4169E1]/15 blur-[110px] lg:ml-14" />

      <div className="relative z-10 mx-auto max-w-375">
        {/* ---------- Logo with lines on both sides ---------- */}
        <div dir="ltr" className="flex w-full items-center">
          <div className="h-px flex-1 bg-linear-to-r from-transparent to-white/30" />
          <Logo />
          <div className="h-px flex-1 bg-linear-to-l from-transparent to-white/30" />
        </div>

        {/* ---------- Nav links with partition lines ---------- */}
        <nav
          aria-label="Footer"
          className="mx-auto mt-10 flex max-w-5xl flex-wrap items-center justify-center gap-y-4 lg:mt-12"
        >
          {navLinks.map((link, i) => (
            <div key={link.href} className="flex items-center">
              {/* partition line */}
              {i !== 0 && (
                <span
                  aria-hidden="true"
                  className="mx-3 h-5 w-px bg-linear-to-b from-transparent via-white/40 to-transparent sm:mx-5 xl:mx-7"
                />
              )}

              <Link
                href={link.href}
                className="group relative py-1 text-sm font-light text-white/70 transition-colors duration-300 hover:text-white sm:text-[15px]"
              >
                {link[lang]}
                <span className="absolute inset-x-0 -bottom-0.5 h-px origin-left scale-x-0 bg-[#4169E1] transition-transform duration-300 group-hover:scale-x-100 rtl:origin-right" />
              </Link>
            </div>
          ))}
        </nav>

        {/* ---------- Social icons ---------- */}
        {isLoading ? (
          <div
            aria-busy="true"
            className="mt-9 flex animate-pulse items-center justify-center gap-3"
          >
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-11 w-11 rounded-full bg-white/10" />
            ))}
          </div>
        ) : (
          socials.length > 0 && (
            <ul className="mt-9 flex flex-wrap items-center justify-center gap-3">
              {socials.map(({ label, href, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white/70 backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:border-[#4169E1] hover:bg-[#4169E1] hover:text-white hover:shadow-[0_8px_24px_-6px_rgba(65,105,225,0.7)]"
                  >
                    <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          )
        )}

        {/* ---------- Copyright ---------- */}
        <div className="mt-12 border-t border-white/10 pt-6">
          <p className="text-center text-xs leading-6 text-white/60 sm:text-sm">
            {copyrights || (
              <>
                Copyright ©
                <span className="font-semibold text-white">
                  AL THARWANEYA INTEGRATED SOLUTIONS
                </span>{" "}
                All Rights Reserved
              </>
            )}
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
