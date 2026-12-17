import React from "react";
import Link from "next/link";
import type { IconType } from "react-icons";
import { FiArrowRight } from "react-icons/fi";

type ThemeBtnProps = {
  text?: string;
  href?: string;
  icon?: IconType;
  className?: string;
  iconClassName?: string;
  drawerClassName?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const ThemeBtn = ({
  text = "Contact Us",
  href,
  icon: Icon = FiArrowRight,
  className = "",
  iconClassName = "",
  drawerClassName = "",
  type = "button",
  ...props
}: ThemeBtnProps) => {
  const styles = `group relative isolate inline-flex h-8 cursor-pointer items-center justify-center gap-3 overflow-hidden rounded-full border border-[#290c69] px-7 text-[8px] font-extrabold uppercase tracking-[0.15em] text-[#290c69] transition-colors duration-500 hover:text-white focus-visible:text-white ${className}`;

  const content = (
    <>
      {/* Sliding drawer */}
      <span
        className={`absolute inset-0 -z-10 -translate-x-full bg-[#290c69] transition-transform duration-500 ease-out group-hover:translate-x-0 group-focus-visible:translate-x-0 ${drawerClassName}`}
      />
      {text}
      <Icon
        aria-hidden="true"
        className={`h-4 w-4 transition-transform duration-500 group-hover:translate-x-1 ${iconClassName}`}
      />
    </>
  );

  return href ? (
    <Link href={href} className={styles}>
      {content}
    </Link>
  ) : (
    <button type={type} className={styles} {...props}>
      {content}
    </button>
  );
};

export default ThemeBtn;
