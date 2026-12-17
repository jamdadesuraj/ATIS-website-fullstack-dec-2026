"use client";

import React, { useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Fraunces, Manrope } from "next/font/google";
import { ArrowUpRight } from "lucide-react";
import { useGetProductsQuery, type ILocalizedText } from "@/store/productsApi";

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

/* ---------- skeleton ---------- */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-white/10 ${className}`} />
);

const ProductSkeleton = () => (
  <div className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/70 p-3">
    <Bar className="aspect-4/3 w-full rounded-2xl" />
    <div className="flex flex-1 flex-col justify-between gap-5 px-2 pb-2 pt-5">
      <Bar className="h-4 w-3/4" />
      <div className="flex items-center gap-3">
        <Bar className="h-3 w-20" />
        <Bar className="h-px flex-1" />
        <Bar className="h-9 w-9 rounded-full" />
      </div>
    </div>
  </div>
);

const ProductList = ({ currentId }: { currentId?: string }) => {
  const { id } = useParams<{ id?: string }>();
  const activeId = currentId ?? id;

  const lang = useSyncExternalStore<"en" | "ar">(
    subscribe,
    getLang,
    () => "en",
  );
  const t = (value?: ILocalizedText) => value?.[lang] || value?.en || "";

  const { data, isLoading, isError } = useGetProductsQuery();

  const items = (data?.product ?? []).filter(
    (p) => !p.isDeleted && p._id !== activeId,
  );

  // nothing to show after loading finished
  if (!isLoading && (isError || data?.isDeleted || items.length === 0))
    return null;

  return (
    <section
      id="product-list"
      dir={lang === "ar" ? "rtl" : "ltr"}
      className={`${manrope.className} relative overflow-hidden bg-[#070b1a] py-20 text-white lg:pl-28`}
    >
      <style>{`
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
      `}</style>

      {/* top line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* top vertical line connected to the top edge */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center lg:pl-28">
        <div className="relative h-20 w-px bg-linear-to-b from-[#4169E1] via-[#4169E1]/70 to-transparent">
          <span
            className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#4169E1]"
            style={{ animation: "pulseDot 2.4s ease-in-out infinite" }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 lg:px-10">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          {isLoading ? (
            <>
              <Bar className="mx-auto h-9 w-72" />
              <Bar className="mx-auto mt-4 h-4 w-full max-w-md" />
            </>
          ) : (
            <>
              <h2
                className={`${fraunces.className} text-3xl font-semibold leading-tight sm:text-4xl`}
              >
                {t(data?.title)}{" "}
                <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
                  {t(data?.highlightText)}
                </span>
              </h2>
              <p className="mt-3 text-sm leading-7 text-white/60">
                {t(data?.subTitle)}
              </p>
            </>
          )}
        </div>

        {/* Grid */}
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => (
                <ProductSkeleton key={i} />
              ))
            : items.map((p) => (
                <Link
                  key={p._id}
                  href={`/products/${encodeURIComponent(p.productName?.en || "product")}/${p._id}`}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/70 p-3 transition duration-500 hover:-translate-y-1 hover:border-[#4169E1]/60"
                >
                  {/* image */}
                  <div className="relative aspect-4/3 overflow-hidden rounded-2xl">
                    <Image
                      src={p.images?.[0] || FALLBACK_IMG}
                      alt={t(p.productName)}
                      fill
                      sizes="(min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                      className="object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-black/40 to-transparent" />
                  </div>

                  {/* info */}
                  <div className="flex flex-1 flex-col justify-between gap-5 px-2 pb-2 pt-5">
                    <h3
                      className={`${fraunces.className} text-base font-semibold leading-snug transition group-hover:text-[#8aa4ff]`}
                    >
                      {t(p.productName)}
                    </h3>

                    <div className="flex items-center gap-3">
                      <span className="text-xs font-semibold text-white/60 transition group-hover:text-white">
                        {lang === "ar" ? "عرض التفاصيل" : "View Details"}
                      </span>
                      <span className="h-px flex-1 bg-white/10">
                        <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                      </span>
                      <span className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-white/5 transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                        <ArrowUpRight size={16} className="rtl:-scale-x-100" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
};

export default ProductList;
