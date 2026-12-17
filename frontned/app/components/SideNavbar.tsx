/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Headset,
  Mail,
  MapPin,
  Menu,
  Phone,
  X,
} from "lucide-react";
import { FaFacebook, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { BsInstagram, BsLinkedin, BsTwitter } from "react-icons/bs";
import Logo from "./Logo";
import LanguageToggle from "./LanguageToggle";
import IntroVideoButton from "./IntroVideoButton";
import { useGetSettingsQuery, type ILocalizedText } from "@/store/settingApi";

const COMPANY_NAME = "ALTHARWANEYA INTEGRATED SOLUTIONS";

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
    support: "SUPPORT",
    addresses: "Addresses",
    mobile: "Mobile",
    email: "Email",
    follow: "Follow us",
    rights: "All rights reserved.",
  },
  ar: {
    support: "الدعم",
    addresses: "العناوين",
    mobile: "الهاتف",
    email: "البريد الإلكتروني",
    follow: "تابعنا",
    rights: "جميع الحقوق محفوظة.",
  },
};

const mapLink = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

const Section = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div>
    <div className="mb-3 flex items-center gap-3">
      <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4169E1]">
        {title}
      </h4>
      <span className="h-px flex-1 bg-linear-to-r from-[#4169E1]/40 to-transparent rtl:bg-linear-to-l" />
    </div>
    <div className="space-y-2.5">{children}</div>
  </div>
);

const InfoRow = ({
  icon: Icon,
  text,
  href,
  external,
  ltr,
}: {
  icon: typeof MapPin;
  text: string;
  href: string;
  external?: boolean;
  ltr?: boolean; // phone / email hamesha left-to-right
}) => (
  <Link
    href={href}
    {...(external && { target: "_blank", rel: "noopener noreferrer" })}
    className="group flex items-center gap-4 rounded-2xl border border-white/5 bg-white/3 p-3 transition duration-300 hover:border-[#4169E1]/50 hover:bg-[#4169E1]/10"
  >
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#4169E1]/30 bg-[#4169E1]/10 text-[#4169E1] transition duration-300 group-hover:bg-[#4169E1] group-hover:text-white">
      <Icon size={18} />
    </span>
    <span className="min-w-0 flex-1 wrap-break-word text-sm text-white/70 transition group-hover:text-white">
      {ltr ? <bdi dir="ltr">{text}</bdi> : text}
    </span>
    <ArrowUpRight
      size={16}
      className="shrink-0 text-white/30 transition duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#4169E1] rtl:-scale-x-100"
    />
  </Link>
);

const SideNavbar = () => {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";
  const ui = text[lang];

  const { data, isLoading: isFetchingSettings } = useGetSettingsQuery();

  // server and first client render both see "no data yet"
  const settings = mounted ? data : undefined;
  const isLoading = !mounted || isFetchingSettings;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const addresses = [
    settings?.headOfficeAddress,
    settings?.branchOfficeAddress,
  ].filter((a): a is ILocalizedText => !!t(a));

  const phones = [settings?.mobileNo, settings?.alternateMobileNo].filter(
    (p): p is string => !!p,
  );

  const emails = [settings?.mail, settings?.alternateEmail].filter(
    (e): e is string => !!e,
  );

  const whatsapp =
    settings?.whatsApp ||
    (settings?.whatsappNo
      ? `https://wa.me/${settings.whatsappNo.replace(/\D/g, "")}`
      : "");

  const socials = [
    { label: "Facebook", href: settings?.facebook, icon: FaFacebook },
    { label: "Instagram", href: settings?.instagram, icon: BsInstagram },
    { label: "LinkedIn", href: settings?.linkedin, icon: BsLinkedin },
    { label: "Twitter", href: settings?.twitter, icon: BsTwitter },
    { label: "YouTube", href: settings?.youtube, icon: FaYoutube },
    { label: "WhatsApp", href: whatsapp, icon: FaWhatsapp },
  ].filter((s) => !!s.href);

  const about = t(settings?.footerDesc);
  const copyrights =
    t(settings?.footerCopyrights) ||
    `© ${new Date().getFullYear()} ${COMPANY_NAME}. ${ui.rights}`;

  return (
    <>
      <aside className="fixed left-0 top-0 z-50 hidden h-screen w-28 flex-col border-r border-white/10 bg-black lg:flex">
        <button
          onClick={() => setOpen(true)}
          aria-label="Open info"
          className="flex h-24 cursor-pointer items-center justify-center text-white transition hover:text-[#4169E1]"
        >
          <Menu size={40} strokeWidth={1.5} />
        </button>

        <div className="flex flex-1 items-center justify-center">
          <Logo />
        </div>

        <IntroVideoButton />
        <Link
          href="/contact"
          className="flex flex-col items-center gap-2 bg-[#4169E1] py-6 text-sm font-bold text-white"
        >
          <Headset size={36} strokeWidth={1.5} />
          {ui.support}
        </Link>
      </aside>

      {/* Overlay */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-55 hidden bg-black/60 backdrop-blur-sm transition-opacity duration-300 lg:block ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* Info drawer */}
      <div
        className={`fixed left-0 top-0 z-60 hidden h-screen w-104 overflow-hidden border-r border-[#4169E1]/20 bg-neutral-950 shadow-2xl shadow-[#4169E1]/10 transition-transform duration-500 ease-out lg:block ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Decorative glow + top accent */}
        <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-[#4169E1]/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 h-72 w-72 rounded-full bg-[#4169E1]/15 blur-3xl" />
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-[#4169E1] via-[#7b9bff] to-transparent" />

        <div
          dir={lang === "ar" ? "rtl" : "ltr"}
          className="relative flex h-full flex-col overflow-y-auto p-8 scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {/* Top: logo + close */}
          <div className="flex items-center justify-between">
            <Logo />
            <button
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/10 text-white transition duration-300 hover:rotate-90 hover:border-[#4169E1] hover:bg-[#4169E1]"
            >
              <X size={20} />
            </button>
          </div>

          {/* Language */}
          <div className="mt-8">
            <LanguageToggle />
          </div>

          {/* Loading skeleton */}
          {isLoading ? (
            <div aria-busy="true" className="mt-8 animate-pulse space-y-7">
              <div className="h-40 rounded-3xl bg-white/10" />
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-2.5">
                  <div className="h-3 w-24 rounded bg-white/10" />
                  <div className="h-16 rounded-2xl bg-white/10" />
                  <div className="h-16 rounded-2xl bg-white/10" />
                </div>
              ))}
            </div>
          ) : (
            <>
              {/* Company info */}
              <div className="mt-8 rounded-3xl border border-[#4169E1]/20 bg-linear-to-br from-[#4169E1]/15 to-transparent p-6">
                <h3 className="bg-linear-to-r from-white to-[#7b9bff] bg-clip-text text-2xl font-bold wrap-break-word text-transparent">
                  {COMPANY_NAME}
                </h3>
                {about && (
                  <p className="mt-2 text-justify text-xs leading-relaxed text-white/60">
                    {about}
                  </p>
                )}
              </div>

              <div className="mt-8 space-y-7">
                {addresses.length > 0 && (
                  <Section title={ui.addresses}>
                    {addresses.map((a, i) => (
                      <InfoRow
                        key={i}
                        icon={MapPin}
                        text={t(a)}
                        href={mapLink(a.en || a.ar)}
                        external
                      />
                    ))}
                  </Section>
                )}

                {phones.length > 0 && (
                  <Section title={ui.mobile}>
                    {phones.map((p, i) => (
                      <InfoRow
                        key={i}
                        icon={Phone}
                        text={p}
                        href={`tel:${p.replace(/\s/g, "")}`}
                        ltr
                      />
                    ))}
                  </Section>
                )}

                {emails.length > 0 && (
                  <Section title={ui.email}>
                    {emails.map((e, i) => (
                      <InfoRow
                        key={i}
                        icon={Mail}
                        text={e}
                        href={`mailto:${e}`}
                        ltr
                      />
                    ))}
                  </Section>
                )}
              </div>
            </>
          )}

          {/* Social media */}
          <div className="mt-auto pt-8">
            {socials.length > 0 && (
              <>
                <div className="mb-4 flex items-center gap-3">
                  <h4 className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#4169E1]">
                    {ui.follow}
                  </h4>
                  <span className="h-px flex-1 bg-linear-to-r from-[#4169E1]/40 to-transparent rtl:bg-linear-to-l" />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  {socials.map(({ label, href, icon: Icon }) => (
                    <Link
                      key={label}
                      href={href!}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={label}
                      className="group relative h-12 w-12 overflow-hidden rounded-xl bg-white/10 p-px"
                    >
                      {/* Spinning border */}
                      <span className="absolute -inset-full animate-[spin_2s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0_65%,#4169E1_100%)] opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                      <span className="relative flex h-full w-full items-center justify-center rounded-[11px] bg-neutral-950 text-white/70 transition duration-300 group-hover:bg-[#4169E1]/15 group-hover:text-[#4169E1]">
                        <Icon size={18} />
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            )}
            <p className="mt-6 text-[11px] text-white/30">{copyrights}</p>
          </div>
        </div>
      </div>
    </>
  );
};

export default SideNavbar;
