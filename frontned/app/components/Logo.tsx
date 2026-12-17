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
        className="block h-12.5 w-24 animate-pulse rounded-lg bg-white/10"
      />
    ) : (
      <Image
        src={settings?.logo || FALLBACK_LOGO}
        alt="ATIS LOGO"
        width={150}
        height={50}
        priority
        className="h-auto max-h-12.5 w-auto max-w-full object-contain"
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
