import { Metadata } from "next";
import React, { Suspense } from "react";
import ServicesDetails from "./components/ServicesDetails";
import ContactBanner from "./components/ContactBanner";
import Strategy from "./components/Strategy";
import WorkProcess from "@/app/ai-transformation/[title]/[id]/components/WorkProcess";
import WhyChooseUs from "@/app/ai-transformation/[title]/[id]/components/WhyChooseUs";
import Faq from "@/app/ai-transformation/[title]/[id]/components/Faq";
import ServiceDetailsHeader from "./ServiceDetailsHeader";

export const metadata: Metadata = {
  metadataBase: new URL("https://atisuae.com"),

  title: {
    default: "AL Tharwaneya Integrated Solutions | IT Solutions Company UAE",
    template: "%s | AL Tharwaneya Integrated Solutions",
  },

  description:
    "AL Tharwaneya Integrated Solutions (ATIS) is a leading technology solutions company in the UAE, providing web development, mobile app development, software development, IT consulting, digital transformation, and innovative business solutions.",

  applicationName: "AL Tharwaneya Integrated Solutions",

  keywords: [
    "AL Tharwaneya Integrated Solutions",
    "ATIS UAE",
    "IT Company in UAE",
    "IT Solutions Company Dubai",
    "IT Solutions Abu Dhabi",
    "Software Development Company UAE",
    "Web Development Company Dubai",
    "Mobile App Development UAE",
    "Custom Software Development",
    "Website Design and Development",
    "Digital Transformation UAE",
    "IT Consulting Services",
    "Enterprise Software Solutions",
    "Business Automation Solutions",
    "Custom Web Applications",
    "Ecommerce Website Development",
    "UI UX Design UAE",
    "Technology Solutions UAE",
  ],

  authors: [
    {
      name: "AL Tharwaneya Integrated Solutions",
      url: "https://atisuae.com",
    },
  ],

  creator: "AL Tharwaneya Integrated Solutions",
  publisher: "AL Tharwaneya Integrated Solutions",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "en_AE",
    url: "https://atisuae.com",
    siteName: "AL Tharwaneya Integrated Solutions",
    title:
      "AL Tharwaneya Integrated Solutions | Innovative IT Solutions in UAE",
    description:
      "Transform your business with AL Tharwaneya Integrated Solutions. Explore professional web development, mobile applications, software solutions, and digital transformation services across the UAE.",
    images: [
      {
        url: "/img/logo/logo.webp",
        width: 1200,
        height: 630,
        alt: "AL Tharwaneya Integrated Solutions",
      },
    ],
  },

  twitter: {
    card: "summary_large_image",
    title: "AL Tharwaneya Integrated Solutions | IT Solutions UAE",
    description:
      "Your trusted technology partner in the UAE for web development, mobile apps, software solutions, and digital transformation.",
    images: ["/img/logo/logo.webp"],
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },

  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },

  category: "Technology",
};

const AITrasformationPage = () => {
  return (
    <>
      <ServiceDetailsHeader />
      <Suspense>
        <ServicesDetails />
        <ContactBanner />
        <Strategy />
        <WorkProcess />
        <WhyChooseUs />
        <Faq />
      </Suspense>
    </>
  );
};

export default AITrasformationPage;
