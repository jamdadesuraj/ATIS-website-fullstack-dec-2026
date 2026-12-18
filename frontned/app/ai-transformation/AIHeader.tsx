"use client";

import React from "react";
import PageHeader from "@/app/portfolio/components/BreadBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";
import { useGetSettingsQuery } from "@/store/settingApi";

type Lang = "en" | "ar";
type Logo = string | { en?: string; ar?: string } | undefined;

const AIHeader = ({ lang = "en" }: { lang?: Lang }) => {
  const { data } = useGetSeoPagesQuery();
  const { data: settings } = useGetSettingsQuery();

  const seo = data?.[0];
  console.log("seodata", seo);
  const setting = Array.isArray(settings) ? settings[0] : settings;
  const logo = setting?.logo as Logo;

  const title = seo?.aiTrasformationTitle?.[lang];
  const subtitle = seo?.aiTrasformationSubTitle?.[lang];
  const backgroundSrc = seo?.aiTrasformationBgImage?.[lang];
  const logoSrc = typeof logo === "string" ? logo : logo?.[lang];

  // Nothing static: wait until the API has returned the content
  if (!seo || !title || !backgroundSrc) return null;

  return (
    <PageHeader
      breadcrumbs={[{ label: "Home", href: "/" }, { label: title }]}
      title={title}
      subtitle={subtitle ?? ""}
      logoSrc={logoSrc ?? ""}
      backgroundSrc={backgroundSrc}
    />
  );
};

export default AIHeader;
