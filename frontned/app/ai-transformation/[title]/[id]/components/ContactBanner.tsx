import React from "react";
import Link from "next/link";
import { Manrope } from "next/font/google";
import { ArrowUpRight } from "lucide-react";

const manrope = Manrope({ subsets: ["latin"], weight: ["700", "800"] });

const ContactBanner = () => {
  return (
    <section
      className={`${manrope.className} relative overflow-hidden bg-[#0e0e12] py-24 text-white lg:pl-28 lg:py-32`}
    >
      {/* top line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* soft glow */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#4169E1]/10 blur-[120px]" />

      <div className="relative flex flex-col items-center px-5 text-center">
        {/* outlined text */}
        <h2
          className="text-4xl font-extrabold uppercase leading-none text-transparent sm:text-6xl lg:text-7xl"
          style={{ WebkitTextStroke: "1px rgba(255,255,255,0.14)" }}
        >
          Work With Us
        </h2>

        {/* big text */}
        <p className="mt-4 text-7xl font-extrabold uppercase leading-none text-white/8 sm:text-9xl lg:text-[11rem]">
          Let&apos;s Talk
        </p>

        {/* circle button */}
        <Link
          href="/contact"
          aria-label="Contact with us"
          className="group relative z-10 -mt-12 flex h-44 w-44 items-center justify-center gap-3 rounded-full border border-white/20 bg-linear-to-br from-[#4169E1]/15 to-white/5 backdrop-blur transition duration-500 hover:scale-105 hover:border-[#4169E1] hover:bg-[#4169E1] hover:shadow-[0_20px_60px_-15px_rgba(65,105,225,0.8)] sm:-mt-20 sm:h-48 sm:w-48"
        >
          <span className="text-left text-base font-bold leading-snug">
            Contact
            <br />
            With Us.
          </span>
          <ArrowUpRight
            size={20}
            className="self-center transition duration-300 group-hover:rotate-45"
          />
        </Link>
      </div>
    </section>
  );
};

export default ContactBanner;
