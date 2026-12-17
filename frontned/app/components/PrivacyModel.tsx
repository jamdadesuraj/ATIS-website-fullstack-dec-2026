"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

const STORAGE_KEY = "privacy-consent";

type Consent = "accepted" | "rejected";

const PrivacyModel = () => {
  const [mounted, setMounted] = useState(false); // in the DOM
  const [visible, setVisible] = useState(false); // slide-in state

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch {
      // storage blocked: just show the popup each visit
    }
    if (saved === "accepted" || saved === "rejected") return;

    // Show shortly after the page opens
    const show = setTimeout(() => {
      setMounted(true);
      requestAnimationFrame(() => setVisible(true));
    }, 800);

    return () => clearTimeout(show);
  }, []);

  const decide = (choice: Consent) => {
    try {
      localStorage.setItem(STORAGE_KEY, choice);
    } catch {
      // ignore
    }
    setVisible(false);
    setTimeout(() => setMounted(false), 300);
  };

  if (!mounted) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="privacy-title"
      aria-describedby="privacy-desc"
      className={`fixed bottom-4 left-4 z-100 w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-[#290c69] p-5 text-white shadow-2xl ring-1 ring-white/10 transition-all duration-300 ease-out sm:bottom-6 sm:left-6 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0"
      }`}
    >
      <div className="flex items-start gap-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white/10">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-5 w-5"
            aria-hidden="true"
          >
            <path d="M12 3 5 6v5c0 4.5 2.9 8.3 7 10 4.1-1.7 7-5.5 7-10V6l-7-3Z" />
            <path d="m9 12 2 2 4-4" />
          </svg>
        </span>

        <div className="min-w-0">
          <h2 id="privacy-title" className="text-base font-semibold">
            Your privacy matters
          </h2>
          <p
            id="privacy-desc"
            className="mt-1.5 text-sm leading-relaxed text-slate-300"
          >
            We use cookies to improve your experience and understand how our
            site is used. Read our{" "}
            <Link
              href="/privacy-policy"
              className="font-medium text-white underline underline-offset-2 hover:text-slate-200"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => decide("rejected")}
          className="rounded-full border border-white/30 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Reject
        </button>
        <button
          type="button"
          onClick={() => decide("accepted")}
          className="rounded-full bg-[#FFC20E] px-4 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-[#ffd13f] focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Accept
        </button>
      </div>
    </div>
  );
};

export default PrivacyModel;
