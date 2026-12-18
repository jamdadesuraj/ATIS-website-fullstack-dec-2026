/* eslint-disable react-hooks/set-state-in-effect */
"use client";
import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, X } from "lucide-react";
import ThemeBtn from "./ThemeBtn";
import { getItemHref, useNavLinks } from "../data/navData";
import LangToggle from "./LanguageToggle";

type Props = { open: boolean; onClose: () => void };

const MobileMenu = ({ open, onClose }: Props) => {
  const pathname = usePathname();
  const navLinks = useNavLinks(); // translated labels + API dropdown items
  const [expanded, setExpanded] = useState<string | null>(null);

  // collapse any open section when the drawer closes
  useEffect(() => {
    if (!open) setExpanded(null);
  }, [open]);

  // lock page scroll + close on Escape while the drawer is open
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <>
      {/* overlay */}
      <div
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 z-60 bg-black/60 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
      />

      {/* drawer (opens from the right) */}
      <aside
        inert={!open}
        aria-label="Menu"
        className={`fixed inset-y-0 right-0 z-70 flex w-[85%] max-w-sm flex-col border-l border-white/10 bg-neutral-950 text-white shadow-[-20px_0_60px_-20px_rgba(65,105,225,0.4)] transition-transform duration-300 ease-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* blue accent line */}
        <div className="absolute inset-y-0 left-0 w-px bg-linear-to-b from-transparent via-[#4169E1] to-transparent" />

        <div className="flex h-20 shrink-0 items-center justify-between px-5 pt-[env(safe-area-inset-top)]">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 transition hover:border-[#4169E1] hover:bg-[#4169E1]"
          >
            <X size={20} />
          </button>
        </div>

        <ul className="flex-1 overflow-y-auto px-5 pb-6">
          {navLinks.map((l) => {
            const isOpen = expanded === l.href;

            return (
              <li key={l.href} className="border-b border-white/10">
                {l.items ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setExpanded(isOpen ? null : l.href)}
                      aria-expanded={isOpen}
                      className="flex w-full items-center justify-between py-4 text-lg"
                    >
                      {l.label}
                      <ChevronDown
                        className={`transition ${isOpen ? "rotate-180 text-[#4169E1]" : ""}`}
                      />
                    </button>

                    {isOpen && (
                      <div className="grid grid-cols-2 gap-3 pb-4">
                        {l.items.map((i) => {
                          // same helper the desktop Navbar uses, so the key
                          // and the link are always defined and unique
                          // e.g. Company -> /company/about-us
                          const href = getItemHref(l, i);
                          const current = pathname === href;

                          return (
                            <Link
                              key={href}
                              href={href}
                              onClick={onClose}
                              aria-current={current ? "page" : undefined}
                              className="block"
                            >
                              <div
                                className={`relative aspect-4/3 overflow-hidden rounded-lg border ${
                                  current
                                    ? "border-[#4169E1]"
                                    : "border-transparent"
                                }`}
                              >
                                <Image
                                  src={i.img}
                                  alt={i.title}
                                  fill
                                  sizes="40vw"
                                  className="object-cover"
                                />
                              </div>
                              <p
                                className={`mt-2 text-sm ${
                                  current ? "text-[#4169E1]" : ""
                                }`}
                              >
                                {i.title}
                              </p>
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <Link
                    href={l.href}
                    onClick={onClose}
                    aria-current={pathname === l.href ? "page" : undefined}
                    className={`block py-4 text-lg transition hover:text-[#8aa4ff] ${
                      pathname === l.href ? "text-[#4169E1]" : ""
                    }`}
                  >
                    {l.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        <div className="shrink-0 border-t border-white/10 px-5 py-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
          <ThemeBtn
            text="Enquiry"
            href="/contact"
            className="w-full bg-white"
          />
        </div>

        <div className="px-5 py-3">
          <LangToggle />
        </div>
      </aside>
    </>
  );
};

export default MobileMenu;
