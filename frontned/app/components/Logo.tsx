/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useGetSettingsQuery } from "@/store/settingApi";

const FALLBACK_LOGO = "/img/logo/logo.webp";

const Logo = ({
  className = "",
  link = true,
}: {
  className?: string;
  link?: boolean;
}) => {
  const { data: settings, isLoading } = useGetSettingsQuery();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const img =
    !mounted || isLoading ? (
      <span
        aria-busy="true"
        className="block h-12.5 w-24 animate-pulse rounded-lg bg-white/10 lg:h-20 lg:w-40 xl:h-24 xl:w-48"
      />
    ) : (
      <Image
        src={settings?.logo || FALLBACK_LOGO}
        alt="ATIS LOGO"
        width={300}
        height={100}
        priority
        className="h-auto max-h-12.5 w-auto max-w-full object-contain lg:max-h-20 xl:max-h-24"
      />
    );

  if (!link) return <span className={className}>{img}</span>;

  return (
    <Link
      href="/"
      aria-label="AL THARWANEYA INTEGRATED SOLUTIONS"
      className={className}
    >
      {img}
    </Link>
  );
};

export default Logo;
