/* eslint-disable react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useGetAITrasformationQuery } from "@/store/aiTrasformationApi";
import { useGetServicesQuery } from "@/store/servicesApi";
import { useGetProductsQuery } from "@/store/productsApi";
import { useGetIndustriesQuery } from "@/store/industryApi";
import { useGetSeoPagesQuery, type SeoSection } from "@/store/seoPagesApi";

export type MenuItem = { title: string; id: string; img: string };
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

export const getItemHref = (link: NavLink, item: MenuItem) =>
  link.titleOnly
    ? `${link.href}/${slugify(item.title)}`
    : link.withTitle
      ? `${link.href}/${slugify(item.title)}/${item.id}`
      : `${link.href}/${item.id}`;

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
    href: "/company",
    titleOnly: true,
    items: [
      { title: "About Us", id: "1", img: "/img/nav/41.avif" },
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

const toItem = (
  id: string,
  title?: { en?: string },
  img?: string,
): MenuItem => ({
  id,
  title: title?.en?.trim() ?? "",
  img: img || FALLBACK_IMG,
});

export const useNavLinks = (): NavLink[] => {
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

  if (!mounted) return navLinks;

  const dynamicItems: Record<string, MenuItem[]> = {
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
      .map((i) => toItem(i._id, i.title, i.img)),
  };

  const seo = seoPages?.[0];

  return navLinks.map((link) => {
    if (link.href === "/company") {
      return {
        ...link,
        items: link.items?.map((item) => ({
          ...item,
          img: seo?.[`${COMPANY_SECTIONS[item.title]}BgImage`]?.en || item.img,
        })),
      };
    }

    const items = dynamicItems[link.href]?.filter((i) => i.title);
    return items?.length ? { ...link, items } : link;
  });
};
