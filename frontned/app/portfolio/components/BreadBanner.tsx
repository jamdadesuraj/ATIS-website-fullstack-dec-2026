import React from "react";
import Image from "next/image";
import Breadcrumb, { BreadcrumbItem } from "@/app/components/Breadcrumb";
import { Fraunces } from "next/font/google";

const fraunces = Fraunces({ subsets: ["latin"] });

export interface PageHeaderProps {
  breadcrumbs: BreadcrumbItem[];
  title: string;
  subtitle?: string;
  /** Path in /public or a remote URL (remote hosts must be allowed in next.config). */
  logoSrc: string;
  logoAlt?: string;
  backgroundSrc: string;
  className?: string;
}

const PageHeader = ({
  breadcrumbs,
  title,
  subtitle,
  logoSrc,
  logoAlt = "Logo",
  backgroundSrc,
  className = "",
}: PageHeaderProps) => {
  return (
    <header
      className={`relative isolate w-full min-w-0 overflow-hidden rounded-2xl ${className}`}
    >
      {/* Background image + overlay */}
      <Image
        src={backgroundSrc}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-slate-950/90 via-slate-900/70 to-slate-900/30" />

      {/* Banner: content pinned to the bottom.
          pt-28 / sm:pt-32 keeps it clear of the fixed navbar (h-24) */}
      <div className="flex min-h-75 w-full flex-col justify-end px-5 pb-6 pt-28 sm:min-h-85 sm:px-8 sm:pb-8 sm:pt-32 lg:min-h-100 lg:px-38 lg:pb-10 lg:pt-32">
        <div className="flex items-end justify-between gap-4 sm:gap-8">
          {/* Breadcrumb + title + subtitle (bottom-left) */}
          <div className="min-w-0 max-w-2xl flex-1">
            <Breadcrumb
              items={breadcrumbs}
              variant="light"
              className="mb-3 sm:mb-4"
            />

            <h1
              className={`${fraunces.className} text-xl font-bold leading-tight tracking-tight text-white sm:text-3xl lg:text-4xl`}
            >
              {title}
            </h1>

            {subtitle && (
              <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-white/75 sm:mt-3 sm:line-clamp-none">
                {subtitle}
              </p>
            )}
          </div>

          {/* Logo (bottom-right) */}
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/10 p-2 shadow-lg ring-1 ring-white/20 backdrop-blur-md sm:h-24 sm:w-24 sm:p-3 lg:h-28 lg:w-28">
            <Image
              src={logoSrc}
              alt={logoAlt}
              width={96}
              height={96}
              className="h-full w-full object-contain"
            />
          </div>
        </div>
      </div>
    </header>
  );
};

export default PageHeader;
