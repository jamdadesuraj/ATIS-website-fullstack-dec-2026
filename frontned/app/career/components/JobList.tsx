"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Briefcase, Clock, MapPin } from "lucide-react";
import { Fraunces, Manrope } from "next/font/google";
import { useGetCareersQuery, type ICareer } from "@/store/careerApi"; // adjust path

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const lang: "en" | "ar" = "en"; // swap with your locale hook if the site is bilingual
const FALLBACK_IMG = "/img/nav/1.jpg";

type Job = {
  id: string; // job _id -> /career/[id]
  title: string;
  department: string;
  location: string;
  type: string;
  experience: string;
  desc: string;
  img: string;
};

const toJob = (j: ICareer): Job => ({
  id: j._id,
  title: j.jobTitle?.[lang] ?? "",
  department: j.category?.[lang] ?? "",
  location: j.location?.[lang] ?? "",
  type: j.jobType?.[lang] ?? "",
  experience: j.experience?.[lang] ?? "",
  desc: j.shortDesc?.[lang] ?? "",
  img: j.img || FALLBACK_IMG,
});

/* ---------- helpers (outside the component) ---------- */
const onMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
};

/* ---------- skeleton ---------- */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-white/10 ${className}`} />
);

const JobSkeleton = () => (
  <div className="flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/70 p-3">
    <div className="relative aspect-4/3 overflow-hidden rounded-2xl border border-white/10">
      <div className="absolute inset-0 animate-pulse bg-white/5" />
      <Bar className="absolute left-3 top-3 h-6 w-24 rounded-full" />
      <Bar className="absolute right-3 top-3 h-10 w-10 rounded-full" />
      <Bar className="absolute bottom-3 left-4 h-9 w-12" />
    </div>
    <div className="flex flex-1 flex-col space-y-3 px-3 pb-4 pt-5">
      <Bar className="h-6 w-3/4" />
      <Bar className="h-3 w-full" />
      <Bar className="h-3 w-5/6" />
      <div className="flex gap-2 pt-2">
        <Bar className="h-6 w-24 rounded-full" />
        <Bar className="h-6 w-20 rounded-full" />
        <Bar className="h-6 w-16 rounded-full" />
      </div>
      <div className="flex items-center gap-3 pt-4">
        <Bar className="h-px flex-1" />
        <Bar className="h-3 w-16" />
      </div>
    </div>
  </div>
);

const JobList = () => {
  const ref = useRef<HTMLElement>(null);
  const [show, setShow] = useState(false);

  const { data, isLoading, isError } = useGetCareersQuery({
    careerStatus: "active",
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setShow(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // first section holds the heading + jobs
  const section = data?.[0];
  const jobs: Job[] = (section?.careerList ?? [])
    .filter((j) => j.status === "active")
    .map(toJob);

  // nothing to show after loading finished
  if (!isLoading && (isError || jobs.length === 0)) return null;

  return (
    <section
      ref={ref}
      id="job-openings"
      className={`${manrope.className} relative overflow-hidden bg-[#070b1a] py-24 text-white lg:pl-28`}
    >
      <style>{`
        @keyframes glowFloat { 0%,100%{transform:translate(-50%,0) scale(1)} 50%{transform:translate(-50%,30px) scale(1.12)} }
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
        @keyframes shine { 0%{transform:translateX(-150%) skewX(-20deg)} 100%{transform:translateX(500%) skewX(-20deg)} }
      `}</style>

      {/* top royal blue line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* top vertical line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center lg:pl-28">
        <div className="relative h-20 w-px bg-linear-to-b from-[#4169E1] via-[#4169E1]/70 to-transparent">
          <span
            className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#4169E1]"
            style={{ animation: "pulseDot 2.4s ease-in-out infinite" }}
          />
        </div>
      </div>

      {/* bottom royal blue line */}
      <div className="absolute inset-x-0 bottom-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* dot grid */}
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 70% 60% at 50% 30%, black, transparent)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 50% 30%, black, transparent)",
        }}
      />

      {/* royal blue glow */}
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-105 w-180 rounded-full bg-[#4169E1]/25 blur-[130px] lg:ml-14"
        style={{ animation: "glowFloat 9s ease-in-out infinite" }}
      />

      <div className="relative mx-auto max-w-7xl px-5 lg:px-10">
        {/* ---------- Heading ---------- */}
        <div
          className={`mx-auto max-w-3xl text-center transition-all duration-700 ${
            show ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
          }`}
        >
          {isLoading ? (
            <div className="flex flex-col items-center gap-4">
              <Bar className="h-9 w-80 max-w-full" />
              <Bar className="h-3 w-full max-w-xl" />
              <Bar className="h-3 w-2/3" />
            </div>
          ) : (
            <>
              <h2
                className={`${fraunces.className} mt-0 text-3xl font-semibold leading-tight sm:text-3xl lg:text-4xl`}
              >
                {section?.title?.[lang]}{" "}
                <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
                  {section?.highlightText?.[lang]}
                </span>
              </h2>

              <p className="mt-5 text-sm leading-7 text-white/60 sm:text-xs">
                {section?.subTitle?.[lang]}
              </p>
            </>
          )}
        </div>

        {/* ---------- Job cards ---------- */}
        <div className="mt-16 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {isLoading
            ? Array.from({ length: 4 }).map((_, i) => <JobSkeleton key={i} />)
            : jobs.map((job, i) => (
                <Link
                  key={job.id}
                  href={`/career/${job.id}`}
                  onMouseMove={onMove}
                  style={{
                    transitionDelay: show ? `${(i % 4) * 120 + 200}ms` : "0ms",
                  }}
                  className={`group relative flex flex-col overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/70 p-3 transition-all duration-700 hover:-translate-y-2 hover:border-[#4169E1]/70 hover:shadow-[0_25px_60px_-20px_rgba(65,105,225,0.55)] ${
                    show
                      ? "translate-y-0 opacity-100"
                      : "translate-y-16 opacity-0"
                  }`}
                >
                  {/* mouse spotlight */}
                  <span
                    className="pointer-events-none absolute inset-0 z-0 opacity-0 transition duration-500 group-hover:opacity-100"
                    style={{
                      background:
                        "radial-gradient(320px circle at var(--x,50%) var(--y,50%), rgba(65,105,225,0.22), transparent 65%)",
                    }}
                  />

                  {/* shine sweep */}
                  <span className="pointer-events-none absolute inset-y-0 left-0 z-20 w-1/4 bg-linear-to-r from-transparent via-white/15 to-transparent opacity-0 group-hover:opacity-100 group-hover:animate-[shine_1.2s_ease]" />

                  {/* image */}
                  <div className="relative z-10 aspect-4/3 overflow-hidden rounded-2xl border border-white/10">
                    <Image
                      src={job.img}
                      alt={job.title}
                      fill
                      sizes="(min-width: 1280px) 22vw, (min-width: 640px) 45vw, 100vw"
                      className="object-cover transition duration-700 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-linear-to-t from-neutral-950/80 via-transparent to-transparent" />

                    <span
                      className={`${fraunces.className} absolute bottom-3 left-4 text-4xl font-semibold text-white/85`}
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    {job.department && (
                      <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/40 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-white/80 backdrop-blur">
                        {job.department}
                      </span>
                    )}

                    <span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/40 text-white backdrop-blur transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                      <ArrowUpRight size={18} />
                    </span>
                  </div>

                  {/* text */}
                  <div className="relative z-10 flex flex-1 flex-col px-3 pb-4 pt-5">
                    <h3
                      className={`${fraunces.className} text-xl font-semibold transition group-hover:text-[#8aa4ff]`}
                    >
                      {job.title}
                    </h3>
                    <p className="mt-2 text-[13px] leading-6 text-white/55">
                      {job.desc}
                    </p>

                    {/* job meta */}
                    <ul className="mt-4 flex flex-wrap gap-2 text-[11px] text-white/70">
                      {job.location && (
                        <li className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                          <MapPin size={12} className="text-[#8aa4ff]" />
                          {job.location}
                        </li>
                      )}
                      {job.type && (
                        <li className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                          <Clock size={12} className="text-[#8aa4ff]" />
                          {job.type}
                        </li>
                      )}
                      {job.experience && (
                        <li className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-1">
                          <Briefcase size={12} className="text-[#8aa4ff]" />
                          {job.experience}
                        </li>
                      )}
                    </ul>

                    <div className="mt-auto flex items-center gap-3 pt-6">
                      <span className="h-px flex-1 bg-white/10">
                        <span className="block h-px w-0 bg-linear-to-r from-[#4169E1] to-indigo-300 transition-all duration-700 group-hover:w-full" />
                      </span>
                      <span className="text-[10px] font-semibold uppercase tracking-widest text-white/50 transition group-hover:text-[#8aa4ff]">
                        Apply Now
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
        </div>
      </div>
    </section>
  );
};

export default JobList;
