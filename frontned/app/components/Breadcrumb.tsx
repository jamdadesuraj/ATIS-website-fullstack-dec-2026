import React from "react";
import Link from "next/link";

export interface BreadcrumbItem {
  label: string;
  /** Omit href for the current (last) page. */
  href?: string;
}

export interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
  ariaLabel?: string;
  /** "light" = white text for dark/image backgrounds, "dark" = default text. */
  variant?: "light" | "dark";
}

const styles = {
  light: {
    link: "text-white/70 hover:text-white",
    current: "text-white",
    separator: "text-white/40",
  },
  dark: {
    link: "text-gray-500 hover:text-gray-900",
    current: "text-gray-900",
    separator: "text-gray-300",
  },
};

const Breadcrumb = ({
  items,
  className = "",
  ariaLabel = "Breadcrumb",
  variant = "dark",
}: BreadcrumbProps) => {
  if (!items.length) return null;
  const s = styles[variant];

  return (
    <nav aria-label={ariaLabel} className={className}>
      <ol className="flex flex-wrap items-center gap-2 text-xs">
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          return (
            <li
              key={`${item.label}-${index}`}
              className="flex items-center gap-2"
            >
              {isLast || !item.href ? (
                <span
                  aria-current={isLast ? "page" : undefined}
                  className={`font-semibold ${s.current}`}
                >
                  {item.label}
                </span>
              ) : (
                <Link
                  href={item.href}
                  className={`font-medium transition-colors ${s.link} focus-visible:outline-none focus-visible:underline`}
                >
                  {item.label}
                </Link>
              )}
              {!isLast && (
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  className={`h-4 w-4 rtl:rotate-180 ${s.separator}`}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <polyline points="9 18 15 12 9 6" />
                </svg>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};

export default Breadcrumb;
