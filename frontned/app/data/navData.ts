/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState, useSyncExternalStore } from "react";
import { useGetAITrasformationQuery } from "@/store/aiTrasformationApi";
import { useGetServicesQuery } from "@/store/servicesApi";
import { useGetProductsQuery } from "@/store/productsApi";
import { useGetIndustriesQuery } from "@/store/industryApi";
import { useGetSeoPagesQuery, type SeoSection } from "@/store/seoPagesApi";

export type Lang = "en" | "ar";
export type MenuItem = {
  title: string;
  id: string;
  img: string;
  slug?: string; // always English, used in the URL
};
export type NavLink = {
  label: string;
  href: string;
  gradient?: boolean;
  withTitle?: boolean; // true -> /category/title/id, false -> /category/id
  titleOnly?: boolean; // true -> /category/title (no id)
  items?: MenuItem[];
};

export const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

export const getItemHref = (link: NavLink, item: MenuItem) => {
  const slug = slugify(item.slug ?? item.title);

  return link.titleOnly
    ? `${link.href}/${slug}`
    : link.withTitle
      ? `${link.href}/${slug}/${item.id}`
      : `${link.href}/${item.id}`;
};

// base menu: dropdown items come from the API (Company pages are fixed routes)
export const navLinks: NavLink[] = [
  {
    label: "AI Transformation",
    href: "/ai-transformation",
    gradient: true,
    withTitle: true,
  },
  { label: "Services", href: "/services", withTitle: true },
  { label: "Products", href: "/products", withTitle: true },
  { label: "Industries", href: "/industries" },
  { label: "Portfolio", href: "/portfolio" },
  { label: "Career", href: "/career" },
  {
    label: "Company",
    href: "/company", // pages become /company/about-us, /company/our-team, ...
    titleOnly: true,
    items: [
      { title: "About Us", id: "1", img: "/img/about/3.jpg" },
      { title: "Awards", id: "2", img: "/img/nav/42.jpg" },
      { title: "Testimonials", id: "3", img: "/img/nav/43.jpg" },
      { title: "Our Team", id: "4", img: "/img/nav/44.webp" },
      { title: "Privacy Policy", id: "5", img: "/img/nav/45.jpg" },
      { title: "Terms & Conditions", id: "6", img: "/img/nav/46.jpg" },
    ],
  },
  { label: "Insights", href: "/blog" },
  { label: "Contact Us", href: "/contact" },
];

/* ---------- language ---------- */
const subscribe = (cb: () => void) => {
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, { attributeFilter: ["lang"] });
  return () => observer.disconnect();
};
const getLang = (): Lang =>
  document.documentElement.lang.startsWith("ar") ? "ar" : "en";

export const useLang = () =>
  useSyncExternalStore<Lang>(subscribe, getLang, () => "en");

// static Arabic text, keyed by the English text
const AR: Record<string, string> = {
  "AI Transformation": "التحول بالذكاء الاصطناعي",
  Services: "الخدمات",
  Products: "المنتجات",
  Industries: "القطاعات",
  Portfolio: "أعمالنا",
  Career: "الوظائف",
  Company: "الشركة",
  Insights: "المقالات",
  "Contact Us": "اتصل بنا",
  "About Us": "من نحن",
  Awards: "الجوائز",
  Testimonials: "آراء العملاء",
  "Our Team": "فريقنا",
  "Privacy Policy": "سياسة الخصوصية",
  "Terms & Conditions": "الشروط والأحكام",
};

/* ---------- dynamic data ---------- */
const FALLBACK_IMG = "/img/logo/logo.webp";

const COMPANY_SECTIONS: Record<string, SeoSection> = {
  "About Us": "about",
  Awards: "award",
  Testimonials: "testimonials",
  "Our Team": "ourTeam",
  "Privacy Policy": "privacy",
  "Terms & Conditions": "terms",
};

export const useNavLinks = (): NavLink[] => {
  const lang = useLang();
  const { data: ai } = useGetAITrasformationQuery();
  const { data: services } = useGetServicesQuery();
  const { data: products } = useGetProductsQuery();
  const { data: industries } = useGetIndustriesQuery();
  const { data: seoPages } = useGetSeoPagesQuery();

  // avoids hydration mismatch
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);

  const tr = (text: string) => (lang === "ar" ? (AR[text] ?? text) : text);

  const toItem = (
    id: string,
    title?: { en?: string; ar?: string },
    img?: string,
    slugSource?: string, // English text used in the URL (defaults to title.en)
  ): MenuItem => ({
    id,
    title: (title?.[lang] || title?.en || "").trim(),
    slug: (slugSource ?? title?.en)?.trim() ?? "",
    img: img || FALLBACK_IMG,
  });

  // "IT Solutions for" + "Healthcare" -> "IT Solutions for Healthcare" (per language)
  const joinText = (
    a?: { en?: string; ar?: string },
    b?: { en?: string; ar?: string },
  ) => ({
    en: `${a?.en ?? ""} ${b?.en ?? ""}`.trim(),
    ar: `${a?.ar || a?.en || ""} ${b?.ar || b?.en || ""}`.trim(),
  });

  const dynamicItems: Record<string, MenuItem[]> = mounted
    ? {
        "/ai-transformation": (ai?.trasformation ?? [])
          .filter((t) => t.status !== "inactive")
          .map((t) => toItem(t._id, t.title, t.img)),

        "/services": (services?.service ?? [])
          .filter((s) => !s.isDeleted)
          .map((s) => toItem(s._id, s.serviceName, s.img)),

        "/products": (products?.product ?? [])
          .filter((p) => !p.isDeleted)
          .map((p) => toItem(p._id, p.productName, p.images?.[0])),

        "/industries": (industries?.industry ?? [])
          .filter((i) => !i.isDeleted)
          .map((i) =>
            toItem(
              i._id,
              joinText(i.highlightText), // title + highlightText
              i.img,
              i.highlightText?.en, // URL slug: "healthcare", not "it-solutions-for"
            ),
          ),
      }
    : {};

  const seo = mounted ? seoPages?.[0] : undefined;

  return navLinks.map((link) => {
    const label = tr(link.label);

    if (link.href === "/company") {
      return {
        ...link,
        label,
        items: link.items?.map((item) => {
          const image = seo?.[`${COMPANY_SECTIONS[item.title]}BgImage`];

          return {
            ...item,
            title: tr(item.title),
            slug: item.title, // English, so the URL is /company/about-us in both languages
            img: image?.[lang] || image?.en || item.img,
          };
        }),
      };
    }

    const items = dynamicItems[link.href]?.filter((i) => i.title);
    return { ...link, label, items: items?.length ? items : link.items };
  });
};
