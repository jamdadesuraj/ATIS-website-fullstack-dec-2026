"use client";

import React from "react";
import PageHeader from "@/app/portfolio/components/BreadBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";
import { useGetSettingsQuery } from "@/store/settingApi";

const DEFAULT_TITLE = "Industry Details";
const DEFAULT_SUBTITLE =
  "Explore the industries AL Tharwaneya Integrated Solutions serves with AI transformation and digital solutions.";
const DEFAULT_BG = "/img/breadcrumb/b3.jpg"; // change if details has its own image
const DEFAULT_LOGO = "/img/logo/logo.webp";

type Logo = string | { en?: string; ar?: string } | undefined;

const IndustriesDetailsHeader = ({ lang = "en" }: { lang?: "en" | "ar" }) => {
  const { data } = useGetSeoPagesQuery();
  const { data: settings } = useGetSettingsQuery();

  const seo = data?.[0];
  const setting = Array.isArray(settings) ? settings[0] : settings;
  const logo = setting?.logo as Logo;

  const title = seo?.industriesDetailsTitle?.[lang] || DEFAULT_TITLE;
  const logoSrc =
    (typeof logo === "string" ? logo : logo?.[lang]) || DEFAULT_LOGO;

  return (
    <PageHeader
      breadcrumbs={[
        { label: "Home", href: "/" },
        {
          label: seo?.industriesTitle?.[lang] || "Industries",
          href: "/industries", // use your real route
        },
        { label: title },
      ]}
      title={title}
      subtitle={seo?.industriesDetailsSubTitle?.[lang] || DEFAULT_SUBTITLE}
      logoSrc={logoSrc}
      backgroundSrc={seo?.industriesDetailsBgImage?.[lang] || DEFAULT_BG}
    />
  );
};

export default IndustriesDetailsHeader;
