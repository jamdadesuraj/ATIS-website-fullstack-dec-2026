"use client";

import React from "react";
import PageHeader from "@/app/portfolio/components/BreadBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";
import { useGetSettingsQuery } from "@/store/settingApi";

const DEFAULT_TITLE = "Career Details";
const DEFAULT_SUBTITLE =
  "Join the team at AL Tharwaneya Integrated Solutions and help build AI transformation and digital solutions.";
const DEFAULT_BG = "/img/breadcrumb/b3.jpg"; // change if details has its own image
const DEFAULT_LOGO = "/img/logo/logo.webp";

type Logo = string | { en?: string; ar?: string } | undefined;

interface CareerDetailsHeaderProps {
  jobTitle?: string;
  lang?: "en" | "ar";
}

const CareerDetailsHeader = ({
  jobTitle,
  lang = "en",
}: CareerDetailsHeaderProps) => {
  const { data } = useGetSeoPagesQuery();
  const { data: settings } = useGetSettingsQuery();

  const seo = data?.[0];
  const setting = Array.isArray(settings) ? settings[0] : settings;
  const logo = setting?.logo as Logo;

  const title = jobTitle || DEFAULT_TITLE;
  const logoSrc =
    (typeof logo === "string" ? logo : logo?.[lang]) || DEFAULT_LOGO;

  return (
    <PageHeader
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: seo?.careerTitle?.[lang] || "Careers", href: "/career" }, // use your real route
        { label: title },
      ]}
      title={title}
      subtitle={seo?.careerSubTitle?.[lang] || DEFAULT_SUBTITLE}
      logoSrc={logoSrc}
      backgroundSrc={seo?.careerBgImage?.[lang] || DEFAULT_BG}
    />
  );
};

export default CareerDetailsHeader;
