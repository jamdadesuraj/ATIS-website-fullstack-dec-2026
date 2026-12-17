"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, Menu } from "lucide-react";
import SideNavbar from "./SideNavbar";
import MobileMenu from "./MobileMenu";
import ThemeBtn from "./ThemeBtn";
import { getItemHref, useNavLinks } from "../data/navData";

const Navbar = () => {
  const pathname = usePathname();
  const navLinks = useNavLinks();
  const [menuOpen, setMenuOpen] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  const activeLink = navLinks.find((l) => l.label === hovered);

  // current page highlight (also matches child routes)
  const isCurrent = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`);

  return (
    <>
      <SideNavbar />

      <header
        className="fixed inset-x-0 top-0 z-40 bg-black/40 backdrop-blur-md lg:left-28"
        onMouseLeave={() => setHovered(null)}
      >
        <div className="flex h-24 items-center justify-between gap-6 px-5 lg:px-10">
          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((l) => {
              const current = isCurrent(l.href);
              const open = hovered === l.label;

              return (
                <div
                  key={l.label}
                  onMouseEnter={() => setHovered(l.items ? l.label : null)}
                >
                  <Link
                    href={l.href}
                    className={`relative flex items-center gap-1 py-2 text-[10px] font-semibold uppercase transition hover:text-[#4169E1] ${
                      l.gradient
                        ? "bg-linear-to-r from-indigo-400 to-fuchsia-500 bg-clip-text text-transparent"
                        : current || open
                          ? "text-[#4169E1]"
                          : "text-white"
                    }`}
                  >
                    {l.label}
                    {l.items && (
                      <ChevronDown
                        size={14}
                        className={`transition ${open ? "rotate-180" : ""}`}
                      />
                    )}
                    {/* active underline */}
                    <span
                      className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-[#4169E1] transition-transform duration-300 ${
                        current ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </Link>
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-5">
            <ThemeBtn
              text="Get A Quote"
              href="/contact"
              className="hidden! xl:inline-flex! bg-white border-white"
            />
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Open menu"
              className="text-white lg:hidden"
            >
              <Menu size={30} />
            </button>
          </div>
        </div>

        {/* Mega menu */}
        {activeLink?.items && (
          <div className="absolute inset-x-0 top-full hidden max-h-[calc(100vh-6rem)] overflow-y-auto border-t border-white/10 bg-neutral-950/95 backdrop-blur-xl lg:block">
            <div className="grid w-full grid-cols-7 gap-4 px-4 py-6 xl:px-6">
              {activeLink.items.map((i) => {
                const href = getItemHref(activeLink, i);
                const current = pathname === href;

                return (
                  <Link
                    key={i.id}
                    href={href}
                    onClick={() => setHovered(null)}
                    className="group block"
                  >
                    <div
                      className={`relative aspect-4/3 overflow-hidden rounded-xl border transition group-hover:border-[#4169E1] ${
                        current ? "border-[#4169E1]" : "border-white/10"
                      }`}
                    >
                      <Image
                        src={i.img}
                        alt={i.title}
                        fill
                        sizes="(min-width: 1024px) 14vw, 200px"
                        className="object-cover transition duration-500 group-hover:scale-110"
                      />
                      <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
                    </div>
                    <p
                      className={`mt-3 text-[10px] font-medium transition group-hover:text-[#4169E1] ${
                        current ? "text-[#4169E1]" : "text-white"
                      }`}
                    >
                      {i.title}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </header>

      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
    </>
  );
};

export default Navbar;
