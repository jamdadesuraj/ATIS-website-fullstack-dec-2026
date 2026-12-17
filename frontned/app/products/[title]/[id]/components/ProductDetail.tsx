"use client";

import React, { useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { skipToken } from "@reduxjs/toolkit/query";
import { Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight, Phone } from "lucide-react";
import {
  useGetProductsByIdQuery,
  useGetProductsQuery,
  type ILocalizedText,
} from "@/store/productsApi"; // adjust path
import { useGetSettingsQuery } from "@/store/settingApi"; // adjust path

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const FALLBACK_IMG = "/img/nav/24.jpeg";

// <html lang="en | ar"> se language
const subscribe = (cb: () => void) => {
  const observer = new MutationObserver(cb);
  observer.observe(document.documentElement, { attributeFilter: ["lang"] });
  return () => observer.disconnect();
};
const getLang = (): "en" | "ar" =>
  document.documentElement.lang.startsWith("ar") ? "ar" : "en";

// static text
const text = {
  en: {
    notFound: "Product not found",
    notFoundText:
      "The product you are looking for does not exist or was removed.",
    browse: "Browse Products",
    quote: "Get A Quote",
    call: "Call Now",
    specs: "Specifications",
    desc: "Description",
    related: "Related Products",
    viewImage: "View image",
  },
  ar: {
    notFound: "المنتج غير موجود",
    notFoundText: "المنتج الذي تبحث عنه غير موجود أو تمت إزالته.",
    browse: "تصفح المنتجات",
    quote: "اطلب عرض سعر",
    call: "اتصل الآن",
    specs: "المواصفات",
    desc: "الوصف",
    related: "منتجات ذات صلة",
    viewImage: "عرض الصورة",
  },
};

const toHref = (name: string | undefined, id: string) =>
  `/products/${encodeURIComponent(name || "product")}/${id}`;

/* ---------- skeleton ---------- */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-white/10 ${className}`} />
);

const DetailSkeleton = () => (
  <>
    <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
      <div>
        <Bar className="aspect-4/3 w-full rounded-3xl" />
        <div className="mt-4 grid grid-cols-4 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Bar key={i} className="aspect-4/3 rounded-2xl" />
          ))}
        </div>
      </div>
      <div className="flex flex-col justify-center space-y-4">
        <Bar className="h-7 w-28 rounded-full" />
        <Bar className="h-10 w-3/4" />
        <Bar className="h-4 w-full" />
        <Bar className="h-4 w-11/12" />
        <Bar className="h-4 w-2/3" />
        <div className="flex gap-3 pt-4">
          <Bar className="h-12 w-40 rounded-full" />
          <Bar className="h-12 w-36 rounded-full" />
        </div>
      </div>
    </div>

    <div className="mt-20">
      <Bar className="h-7 w-48" />
      <Bar className="mt-8 h-48 w-full rounded-3xl" />
    </div>
  </>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <div className="flex items-center gap-4">
    <h2 className={`${fraunces.className} text-xl font-semibold sm:text-2xl`}>
      {children}
    </h2>
    <span className="h-px flex-1 bg-linear-to-r from-[#4169E1]/60 via-white/10 to-transparent rtl:bg-linear-to-l" />
  </div>
);

const ProductDetail = () => {
  const { id } = useParams<{ id?: string }>();
  const [active, setActive] = useState(0);

  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";
  const ui = text[lang];

  const {
    currentData: product,
    isFetching,
    isError,
  } = useGetProductsByIdQuery(id ?? skipToken);
  const { data: all } = useGetProductsQuery();
  const { data: settings } = useGetSettingsQuery();

  const isLoading = isFetching && !product;
  const notFound = !isLoading && (isError || !product || product.isDeleted);

  const images = product?.images?.length ? product.images : [FALLBACK_IMG];
  const activeIndex = active < images.length ? active : 0;
  const specs = product?.specifications ?? [];
  const phone = settings?.mobileNo;
  const desc = t(product?.desc);

  const related = (all?.product ?? [])
    .filter((p) => !p.isDeleted && p._id !== id)
    .slice(0, 4);

  return (
    <section
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} relative overflow-hidden bg-[#070b1a] pb-20 pt-20 text-white lg:pl-28`}
    >
      {/* top line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      <div className="mx-auto max-w-7xl px-5 lg:px-10">
        {isLoading && <DetailSkeleton />}

        {notFound && (
          <div className="py-32 text-center">
            <h1
              className={`${fraunces.className} text-3xl font-semibold sm:text-4xl`}
            >
              {ui.notFound}
            </h1>
            <p className="mt-3 text-sm text-white/60">{ui.notFoundText}</p>
            <Link
              href="/products"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#4169E1] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#5a82ff]"
            >
              {ui.browse}
              <ArrowUpRight size={16} className="rtl:-scale-x-100" />
            </Link>
          </div>
        )}

        {product && !product.isDeleted && (
          <>
            {/* Top: gallery + info */}
            <div className="mt-8 grid gap-10 lg:grid-cols-2 lg:gap-14">
              {/* Gallery */}
              <div>
                <div className="relative aspect-4/3 overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/70">
                  <Image
                    key={activeIndex}
                    src={images[activeIndex]}
                    alt={t(product.productName)}
                    fill
                    priority
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>

                {images.length > 1 && (
                  <div className="mt-4 grid grid-cols-4 gap-3">
                    {images.map((img, i) => (
                      <button
                        key={`${img}-${i}`}
                        type="button"
                        onClick={() => setActive(i)}
                        aria-label={`${ui.viewImage} ${i + 1}`}
                        className={`relative aspect-4/3 overflow-hidden rounded-2xl border transition ${
                          activeIndex === i
                            ? "border-[#4169E1]"
                            : "border-white/10 opacity-60 hover:opacity-100"
                        }`}
                      >
                        <Image
                          src={img}
                          alt=""
                          fill
                          sizes="12vw"
                          className="object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Info */}
              <div className="flex flex-col justify-center">
                {t(product.category) && (
                  <span className="w-fit rounded-full border border-[#4169E1]/40 bg-[#4169E1]/10 px-4 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-[#8aa4ff]">
                    {t(product.category)}
                  </span>
                )}
                <h1
                  className={`${fraunces.className} mt-5 text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl`}
                >
                  {t(product.productName)}
                </h1>
                <p className="mt-4 text-[15px] leading-8 text-white/70">
                  {t(product.shortDesc)}
                </p>

                <div className="mt-8 flex flex-wrap gap-3">
                  <Link
                    href="/contact"
                    className="group inline-flex items-center gap-2 rounded-full bg-[#4169E1] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_40px_-10px_rgba(65,105,225,0.8)] transition hover:-translate-y-0.5 hover:bg-[#5a82ff]"
                  >
                    {ui.quote}
                    <ArrowUpRight
                      size={16}
                      className="transition group-hover:rotate-45 rtl:-scale-x-100"
                    />
                  </Link>
                  {phone && (
                    <a
                      href={`tel:${phone.replace(/\s/g, "")}`}
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:border-[#4169E1] hover:bg-[#4169E1]/10"
                    >
                      <Phone size={16} />
                      {ui.call}
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Specifications */}
            {specs.length > 0 && (
              <div className="mt-20">
                <SectionTitle>{ui.specs}</SectionTitle>

                <dl className="mt-8 grid overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/70 sm:grid-cols-2">
                  {specs.map((s, i) => (
                    <div
                      key={i}
                      className={`flex items-center justify-between gap-4 border-white/10 px-6 py-4 text-sm ${
                        i < specs.length - (specs.length % 2 || 2)
                          ? "border-b"
                          : "sm:border-b-0"
                      } ${i % 2 === 0 ? "sm:border-e" : ""} ${
                        i < specs.length - 1 ? "max-sm:border-b" : ""
                      }`}
                    >
                      <dt className="text-white/50">{t(s.label)}</dt>
                      <dd className="text-end font-medium text-white">
                        {t(s.value)}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {/* Description (HTML from the admin editor) */}
            {desc && (
              <div className="mt-20">
                <SectionTitle>{ui.desc}</SectionTitle>

                <div
                  className="mt-8 text-[15px] leading-8 text-white/70 [&_a]:text-[#8aa4ff] [&_a]:underline [&_h1]:mb-3 [&_h1]:mt-6 [&_h1]:text-2xl [&_h1]:font-semibold [&_h1]:text-white [&_h2]:mb-3 [&_h2]:mt-6 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:text-white [&_h3]:mb-2 [&_h3]:mt-5 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-white [&_li]:mb-1.5 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:ps-6 [&_p]:mb-4 [&_strong]:text-white [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:ps-6"
                  dangerouslySetInnerHTML={{ __html: desc }}
                />
              </div>
            )}
          </>
        )}

        {/* Related */}
        {related.length > 0 && !notFound && !isLoading && (
          <div className="mt-20">
            <SectionTitle>{ui.related}</SectionTitle>

            <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((r) => (
                <Link
                  key={r._id}
                  href={toHref(r.productName?.en, r._id)}
                  onClick={() => setActive(0)}
                  className="group relative block aspect-4/3 overflow-hidden rounded-3xl border border-white/10 transition duration-500 hover:-translate-y-1 hover:border-[#4169E1]/60"
                >
                  <Image
                    src={r.images?.[0] || FALLBACK_IMG}
                    alt={t(r.productName)}
                    fill
                    sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 100vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-linear-to-t from-[#070b1a] via-[#070b1a]/40 to-transparent" />
                  <span className="absolute inset-e-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/40 backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                    <ArrowUpRight size={16} className="rtl:-scale-x-100" />
                  </span>
                  <h3
                    className={`${fraunces.className} absolute inset-x-0 bottom-0 p-5 text-base font-semibold leading-snug transition group-hover:text-[#8aa4ff]`}
                  >
                    {t(r.productName)}
                  </h3>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductDetail;
