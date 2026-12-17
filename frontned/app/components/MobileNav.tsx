/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, Home, Menu, Users, X } from "lucide-react";
import Logo from "./Logo";
import MobileMenu from "./MobileMenu";

const tabs = [
  { label: "Home", href: "/", icon: Home },
  { label: "Services", href: "/services", icon: Briefcase },
  { label: "Career", href: "/career", icon: Users },
];

const itemClass =
  "relative z-10 flex flex-col items-center justify-center gap-1 text-[11px] font-semibold transition duration-300 active:scale-95";

const MobileNav = () => {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // close the drawer on any route change (covers links inside the drawer too)
  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const isActive = (href: string) =>
    href === "/"
      ? pathname === "/"
      : pathname === href || pathname.startsWith(`${href}/`);

  // 0..2 = tabs, 3 = Menu (active while the drawer is open), -1 = none
  const tabIndex = tabs.findIndex((t) => isActive(t.href));
  const activeIndex = open ? tabs.length : tabIndex;

  return (
    <div className="lg:hidden">
      {/* ---------- Top bar: dark capsule with centered logo ---------- */}
      <header className="fixed inset-x-3 top-[calc(0.75rem+env(safe-area-inset-top))] z-50">
        <div className="relative flex h-14 items-center justify-center overflow-hidden rounded-full border border-white/15 bg-neutral-950/90 shadow-[0_8px_30px_rgba(0,0,0,0.6)] backdrop-blur-xl">
          {/* top accent line */}
          <div className="absolute inset-x-8 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

          {/* logo (centered, fixed size) */}
          <div className="flex p-10 h-3 w-35 items-center justify-center [&_img]:h-full [&_img]:w-auto [&_img]:max-w-full [&_img]:object-contain [&_svg]:h-full [&_svg]:w-auto">
            <Logo />
          </div>
        </div>
      </header>

      {/* ---------- Bottom bar ---------- */}
      <nav
        aria-label="Mobile"
        className="fixed inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-50 mx-auto h-17 max-w-md rounded-full border border-white/15 bg-neutral-950/80 p-1.5 shadow-[0_8px_32px_rgba(0,0,0,0.6)] backdrop-blur-2xl"
      >
        <div className="relative grid h-full grid-cols-4">
          {/* sliding highlight */}
          <span
            aria-hidden="true"
            className={`absolute inset-y-0 left-0 w-1/4 rounded-full border border-[#4169E1]/50 bg-[#4169E1]/20 shadow-[0_0_20px_rgba(65,105,225,0.35)] transition-all duration-500 ease-[cubic-bezier(0.34,1.3,0.64,1)] ${
              activeIndex === -1 ? "opacity-0" : "opacity-100"
            }`}
            style={{
              transform: `translateX(${Math.max(activeIndex, 0) * 100}%)`,
            }}
          />

          {tabs.map(({ label, href, icon: Icon }, i) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={isActive(href) ? "page" : undefined}
              className={`${itemClass} ${
                activeIndex === i ? "text-white" : "text-white/55"
              }`}
            >
              <Icon className="h-5 w-5" />
              {label}
            </Link>
          ))}

          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className={`${itemClass} ${open ? "text-white" : "text-white/55"}`}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            Menu
          </button>
        </div>
      </nav>

      {/* ---------- Side drawer ---------- */}
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </div>
  );
};

export default MobileNav;
