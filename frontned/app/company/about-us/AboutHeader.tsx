"use client";

import React from "react";
import PageHeader from "@/app/portfolio/components/BreadBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";
import { useGetSettingsQuery } from "@/store/settingApi";

const DEFAULT_TITLE = "About Us";
const DEFAULT_SUBTITLE =
  "AL THARWANEYA INTEGRATED SOLUTIONS is a premium AI-Transformation and Digital Solutions agency based in Dubai, delivering cutting-edge web, mobile app, and eCommerce solutions. With a team of 65+ global experts, we specialize in executing complex, mission-critical projects that empower businesses to scale and innovate.";
const DEFAULT_BG = "/img/breadcrumb/b3.jpg";
const DEFAULT_LOGO = "/img/logo/logo.webp";

type Logo = string | { en?: string; ar?: string } | undefined;

const AboutHeader = ({ lang = "en" }: { lang?: "en" | "ar" }) => {
  const { data } = useGetSeoPagesQuery();
  const { data: settings } = useGetSettingsQuery();

  const seo = data?.[0];
  const setting = Array.isArray(settings) ? settings[0] : settings;
  const logo = setting?.logo as Logo;

  const title = seo?.aboutTitle?.[lang] || DEFAULT_TITLE;
  const logoSrc =
    (typeof logo === "string" ? logo : logo?.[lang]) || DEFAULT_LOGO;

  return (
    <PageHeader
      breadcrumbs={[{ label: "Home", href: "/" }, { label: title }]}
      title={title}
      subtitle={seo?.aboutSubTitle?.[lang] || DEFAULT_SUBTITLE}
      logoSrc={logoSrc}
      backgroundSrc={seo?.aboutBgImage?.[lang] || DEFAULT_BG}
    />
  );
};

export default AboutHeader;
