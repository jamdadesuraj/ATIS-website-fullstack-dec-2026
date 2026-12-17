"use client";

import React from "react";
import PageHeader from "@/app/portfolio/components/BreadBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";
import { useGetSettingsQuery } from "@/store/settingApi";

const DEFAULT_TITLE = "Blog";
const DEFAULT_SUBTITLE =
  "Insights and updates on AI transformation, software development, and digital solutions from AL Tharwaneya Integrated Solutions.";
const DEFAULT_BG = "/img/breadcrumb/b3.jpg"; // change if the blog has its own image
const DEFAULT_LOGO = "/img/logo/logo.webp";

type Logo = string | { en?: string; ar?: string } | undefined;

const BlogHeader = ({ lang = "en" }: { lang?: "en" | "ar" }) => {
  const { data } = useGetSeoPagesQuery();
  const { data: settings } = useGetSettingsQuery();

  const seo = data?.[0];
  const setting = Array.isArray(settings) ? settings[0] : settings;
  const logo = setting?.logo as Logo;

  const title = seo?.newsTitle?.[lang] || DEFAULT_TITLE;
  const logoSrc =
    (typeof logo === "string" ? logo : logo?.[lang]) || DEFAULT_LOGO;

  return (
    <PageHeader
      breadcrumbs={[{ label: "Home", href: "/" }, { label: title }]}
      title={title}
      subtitle={seo?.newsSubTitle?.[lang] || DEFAULT_SUBTITLE}
      logoSrc={logoSrc}
      backgroundSrc={seo?.newsBgImage?.[lang] || DEFAULT_BG}
    />
  );
};

export default BlogHeader;
