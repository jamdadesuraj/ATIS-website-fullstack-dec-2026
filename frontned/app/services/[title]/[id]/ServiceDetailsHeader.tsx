"use client";

import React from "react";
import PageHeader from "@/app/portfolio/components/BreadBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";
import { useGetSettingsQuery } from "@/store/settingApi";

const DEFAULT_TITLE = "Service Details";
const DEFAULT_SUBTITLE =
  "Explore the web, mobile, software, and AI transformation services offered by AL Tharwaneya Integrated Solutions.";
const DEFAULT_BG = "/img/breadcrumb/b3.jpg"; // change if details has its own image
const DEFAULT_LOGO = "/img/logo/logo.webp";

type Logo = string | { en?: string; ar?: string } | undefined;

const ServiceDetailsHeader = ({ lang = "en" }: { lang?: "en" | "ar" }) => {
  const { data } = useGetSeoPagesQuery();
  const { data: settings } = useGetSettingsQuery();

  const seo = data?.[0];
  const setting = Array.isArray(settings) ? settings[0] : settings;
  const logo = setting?.logo as Logo;

  const title = seo?.servicesDetailsTitle?.[lang] || DEFAULT_TITLE;
  const logoSrc =
    (typeof logo === "string" ? logo : logo?.[lang]) || DEFAULT_LOGO;

  return (
    <PageHeader
      breadcrumbs={[
        { label: "Home", href: "/" },
        {
          label: seo?.servicesTitle?.[lang] || "Services",
          href: "/services", // use your real route
        },
        { label: title },
      ]}
      title={title}
      subtitle={seo?.servicesDetailsSubTitle?.[lang] || DEFAULT_SUBTITLE}
      logoSrc={logoSrc}
      backgroundSrc={seo?.servicesDetailsBgImage?.[lang] || DEFAULT_BG}
    />
  );
};

export default ServiceDetailsHeader;
