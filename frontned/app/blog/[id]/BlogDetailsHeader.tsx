"use client";

import React from "react";
import PageHeader from "@/app/portfolio/components/BreadBanner";
import { useGetSeoPagesQuery } from "@/store/seoPagesApi";
import { useGetSettingsQuery } from "@/store/settingApi";

const DEFAULT_TITLE = "Blog Details";
const DEFAULT_SUBTITLE =
  "Insights and updates on AI transformation, software development, and digital solutions from AL Tharwaneya Integrated Solutions.";
const DEFAULT_BG = "/img/breadcrumb/b3.jpg"; // change if details has its own image
const DEFAULT_LOGO = "/img/logo/logo.webp";

type Logo = string | { en?: string; ar?: string } | undefined;

const BlogDetailsHeader = ({ lang = "en" }: { lang?: "en" | "ar" }) => {
  const { data } = useGetSeoPagesQuery();
  const { data: settings } = useGetSettingsQuery();

  const seo = data?.[0];
  const setting = Array.isArray(settings) ? settings[0] : settings;
  const logo = setting?.logo as Logo;

  const title = seo?.newsDetailsTitle?.[lang] || DEFAULT_TITLE;
  const logoSrc =
    (typeof logo === "string" ? logo : logo?.[lang]) || DEFAULT_LOGO;

  return (
    <PageHeader
      breadcrumbs={[
        { label: "Home", href: "/" },
        { label: seo?.newsTitle?.[lang] || "Blog", href: "/blog" }, // use your real route
        { label: title },
      ]}
      title={title}
      subtitle={seo?.newsDetailsSubTitle?.[lang] || DEFAULT_SUBTITLE}
      logoSrc={logoSrc}
      backgroundSrc={seo?.newsDetailsBgImage?.[lang] || DEFAULT_BG}
    />
  );
};

export default BlogDetailsHeader;
