"use client";

import React from "react";
import PageHeader from "@/app/portfolio/components/BreadBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";
import { useGetSettingsQuery } from "@/store/settingApi";

const DEFAULT_TITLE = "Contact Us";
const DEFAULT_SUBTITLE =
  "Get in touch with AL Tharwaneya Integrated Solutions to discuss your next project.";
const DEFAULT_BG = "/img/breadcrumb/b3.jpg"; // change if contact has its own image
const DEFAULT_LOGO = "/img/logo/logo.webp";

type Logo = string | { en?: string; ar?: string } | undefined;

const ContactHeader = ({ lang = "en" }: { lang?: "en" | "ar" }) => {
  const { data } = useGetSeoPagesQuery();
  const { data: settings } = useGetSettingsQuery();

  const seo = data?.[0];
  const setting = Array.isArray(settings) ? settings[0] : settings;
  const logo = setting?.logo as Logo;

  const title = seo?.contactTitle?.[lang] || DEFAULT_TITLE;
  const logoSrc =
    (typeof logo === "string" ? logo : logo?.[lang]) || DEFAULT_LOGO;

  return (
    <PageHeader
      breadcrumbs={[{ label: "Home", href: "/" }, { label: title }]}
      title={title}
      subtitle={seo?.contactSubTitle?.[lang] || DEFAULT_SUBTITLE}
      logoSrc={logoSrc}
      backgroundSrc={seo?.contactBgImage?.[lang] || DEFAULT_BG}
    />
  );
};

export default ContactHeader;
