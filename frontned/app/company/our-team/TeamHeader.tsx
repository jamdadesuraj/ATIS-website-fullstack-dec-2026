"use client";

import React from "react";
import PageHeader from "@/app/portfolio/components/BreadBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";
import { useGetSettingsQuery } from "@/store/settingApi";

const DEFAULT_TITLE = "Our Team";
const DEFAULT_SUBTITLE =
  "Meet the experts behind AL Tharwaneya Integrated Solutions, delivering AI transformation and digital solutions.";
const DEFAULT_BG = "/img/breadcrumb/b4.jpg"; // change if the team page has its own image
const DEFAULT_LOGO = "/img/logo/logo.webp";

type Logo = string | { en?: string; ar?: string } | undefined;

const TeamHeader = ({ lang = "en" }: { lang?: "en" | "ar" }) => {
  const { data } = useGetSeoPagesQuery();
  const { data: settings } = useGetSettingsQuery();

  const seo = data?.[0];
  const setting = Array.isArray(settings) ? settings[0] : settings;
  const logo = setting?.logo as Logo;

  const title = seo?.ourTeamTitle?.[lang] || DEFAULT_TITLE;
  const logoSrc =
    (typeof logo === "string" ? logo : logo?.[lang]) || DEFAULT_LOGO;

  return (
    <PageHeader
      breadcrumbs={[{ label: "Home", href: "/" }, { label: title }]}
      title={title}
      subtitle={seo?.ourTeamSubTitle?.[lang] || DEFAULT_SUBTITLE}
      logoSrc={logoSrc}
      backgroundSrc={seo?.ourTeamBgImage?.[lang] || DEFAULT_BG}
    />
  );
};

export default TeamHeader;
