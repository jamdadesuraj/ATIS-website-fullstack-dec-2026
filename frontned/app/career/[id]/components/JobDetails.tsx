"use client";
import React, { useRef, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  IndianRupee,
  Loader2,
  MapPin,
  Send,
  Sparkles,
  UploadCloud,
  Users,
  X,
} from "lucide-react";
import { Fraunces, Manrope } from "next/font/google";
import { useGetCareersQuery } from "@/store/careerApi"; // adjust path
import {
  useCreateCareerFormMutation,
  type NoticePeriod,
} from "@/store/careerForm"; // adjust path

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });

const lang: "en" | "ar" = "en"; // swap with your locale hook if the site is bilingual

/* ------------------------------------------------------------------ */
/* Form helpers                                                        */
/* ------------------------------------------------------------------ */
type FormValues = {
  fullName: string;
  email: string;
  phone: string;
  location: string;
  experience: string;
  currentCtc: string;
  expectedCtc: string;
  noticePeriod: "" | NoticePeriod;
  linkedin: string;
  portfolio: string;
  message: string;
  agree: boolean;
};

type FormErrors = Partial<Record<keyof FormValues | "resume", string>>;

const initialValues: FormValues = {
  fullName: "",
  email: "",
  phone: "",
  location: "",
  experience: "",
  currentCtc: "",
  expectedCtc: "",
  noticePeriod: "",
  linkedin: "",
  portfolio: "",
  message: "",
  agree: false,
};

const experienceOptions = [
  "Fresher",
  "0-1 years",
  "1-2 years",
  "2-4 years",
  "4-6 years",
  "6+ years",
];

// value must match the NoticePeriod enum the backend expects
const noticeOptions: { value: NoticePeriod; label: string }[] = [
  { value: "immediate", label: "Immediate" },
  { value: "15 days", label: "15 days" },
  { value: "30 days", label: "30 days" },
  { value: "60 days", label: "60 days" },
  { value: "90 days", label: "90 days" },
];

const MAX_FILE_MB = 5;
const ALLOWED_EXT = [".pdf", ".doc", ".docx"];

const inputCls =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/30 transition focus:border-[#4169E1] focus:bg-white/[0.07] focus:outline-none focus:ring-2 focus:ring-[#4169E1]/30";

const Field = ({
  label,
  required,
  error,
  children,
  className = "",
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) => (
  <label className={`block ${className}`}>
    <span className="mb-1.5 block text-xs font-medium text-white/70">
      {label}
      {required && <span className="ms-0.5 text-[#8aa4ff]">*</span>}
    </span>
    {children}
    {error && (
      <span className="mt-1 block text-[11px] text-rose-400">{error}</span>
    )}
  </label>
);

/* ------------------------------------------------------------------ */
/* Small presentational helpers                                        */
/* ------------------------------------------------------------------ */
const Bar = ({ className = "" }: { className?: string }) => (
  <div className={`animate-pulse rounded-md bg-white/10 ${className}`} />
);

const Block = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <div className="mt-8">
    <h2
      className={`${fraunces.className} flex items-center gap-3 text-xl font-semibold`}
    >
      {title}
    </h2>
    <div className="mt-4">{children}</div>
  </div>
);

const List = ({ items }: { items: string[] }) => (
  <ul className="space-y-3">
    {items.map((item, i) => (
      <li
        key={`${item}-${i}`}
        className="flex items-start gap-3 text-sm leading-6 text-white/65"
      >
        <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#4169E1]" />
        <span>{item}</span>
      </li>
    ))}
  </ul>
);

// text fields may hold HTML (rich-text editor) or plain lines
const isHtml = (s: string) => /<\/?[a-z][\s\S]*>/i.test(s);
const toLines = (s: string) =>
  s
    .split(/\r?\n/)
    .map((l) => l.replace(/^[-•*]\s*/, "").trim())
    .filter(Boolean);

const richCls =
  "text-sm leading-7 text-white/65 [&_a]:text-[#8aa4ff] [&_a]:underline [&_li]:mb-1.5 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mb-3 [&_strong]:text-white [&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ul>li::marker]:text-[#4169E1]";

const RichList = ({ text }: { text: string }) =>
  isHtml(text) ? (
    <div className={richCls} dangerouslySetInnerHTML={{ __html: text }} />
  ) : (
    <List items={toLines(text)} />
  );

const RichText = ({ text }: { text: string }) =>
  isHtml(text) ? (
    <div className={richCls} dangerouslySetInnerHTML={{ __html: text }} />
  ) : (
    <p className="whitespace-pre-line text-sm leading-7 text-white/65">
      {text}
    </p>
  );

const DetailsSkeleton = () => (
  <div className="relative mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[1.35fr_1fr] lg:gap-10 lg:px-10">
    <div>
      <div className="rounded-3xl border border-white/10 bg-neutral-900/70 p-6 sm:p-8">
        <Bar className="h-6 w-32 rounded-full" />
        <Bar className="mt-4 h-10 w-3/4" />
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Bar key={i} className="h-10 rounded-xl" />
          ))}
        </div>
      </div>
      {Array.from({ length: 3 }).map((_, i) => (
        <div key={i} className="mt-8 space-y-3">
          <Bar className="h-6 w-48" />
          <Bar className="h-3 w-full" />
          <Bar className="h-3 w-11/12" />
          <Bar className="h-3 w-2/3" />
        </div>
      ))}
    </div>
    <Bar className="h-130 rounded-3xl" />
  </div>
);

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */
const JobDetails = () => {
  const params = useParams<{ id?: string }>();
  const id = Array.isArray(params.id) ? params.id[0] : params.id;

  const { data, isLoading, isError } = useGetCareersQuery({
    careerStatus: "active",
  });
  const [createCareerForm, { isLoading: submitting }] =
    useCreateCareerFormMutation();

  const jobRaw = (data ?? [])
    .flatMap((s) => s.careerList)
    .find((j) => j._id === id && j.status === "active");

  const [values, setValues] = useState<FormValues>(initialValues);
  const [resume, setResume] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [dragging, setDragging] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const set =
    (key: keyof FormValues) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => {
      setValues((v) => ({ ...v, [key]: e.target.value }));
      setErrors((er) => ({ ...er, [key]: undefined }));
    };

  const pickFile = (file: File | undefined | null) => {
    if (!file) return;
    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    if (!ALLOWED_EXT.includes(ext)) {
      setErrors((er) => ({ ...er, resume: "Upload a PDF, DOC or DOCX file." }));
      return;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      setErrors((er) => ({
        ...er,
        resume: `File must be smaller than ${MAX_FILE_MB} MB.`,
      }));
      return;
    }
    setResume(file);
    setErrors((er) => ({ ...er, resume: undefined }));
  };

  const validate = (): FormErrors => {
    const e: FormErrors = {};
    if (!values.fullName.trim()) e.fullName = "Full name is required.";
    if (!/^\S+@\S+\.\S+$/.test(values.email)) e.email = "Enter a valid email.";
    if (!/^[+\d][\d\s-]{8,15}$/.test(values.phone.trim()))
      e.phone = "Enter a valid phone number.";
    if (!values.location.trim()) e.location = "Current location is required.";
    if (!values.experience) e.experience = "Select your experience.";
    if (!values.noticePeriod) e.noticePeriod = "Select your notice period.";
    if (!resume) e.resume = "Please upload your resume.";
    if (!values.agree) e.agree = "Please accept to continue.";
    return e;
  };

  const onSubmit = async (ev: React.FormEvent<HTMLFormElement>) => {
    ev.preventDefault();
    if (!jobRaw) return;
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    try {
      const fd = new FormData();
      fd.append("jobTitle", jobRaw._id); // ref to the job
      fd.append("fullName", values.fullName.trim());
      fd.append("emailAddress", values.email.trim());
      fd.append("phone", values.phone.trim());
      fd.append("currentLocation", values.location.trim());
      fd.append("totalExperience", values.experience);
      fd.append("noticPeriod", values.noticePeriod);
      fd.append("agree", "true"); // consent is required by the backend validation
      if (values.currentCtc.trim())
        fd.append("currentCTC", values.currentCtc.trim());
      if (values.expectedCtc.trim())
        fd.append("expectedCTC", values.expectedCtc.trim());
      if (values.linkedin.trim()) fd.append("linkdin", values.linkedin.trim());
      if (values.portfolio.trim())
        fd.append("portfolio", values.portfolio.trim());
      if (values.message.trim()) fd.append("message", values.message.trim());
      if (resume) fd.append("resume", resume);

      await createCareerForm(fd).unwrap();

      setStatus("success");
      setValues(initialValues);
      setResume(null);
    } catch {
      setStatus("error");
    }
  };

  /* ---------- map API job to the UI ---------- */
  const job = jobRaw && {
    title: jobRaw.jobTitle?.[lang] ?? "",
    department: jobRaw.category?.[lang] ?? "",
    location: jobRaw.location?.[lang] ?? "",
    type: jobRaw.jobType?.[lang] ?? "",
    experience: jobRaw.experience?.[lang] ?? "",
    salary: jobRaw.salaryRange?.[lang] ?? "",
    openings: jobRaw.openings?.[lang] ?? "",
    overview: jobRaw.role?.[lang] ?? "",
    responsibilities: jobRaw.responsibilities?.[lang] ?? "",
    requirements: jobRaw.requirements?.[lang] ?? "",
    skills: (jobRaw.Skills ?? [])
      .map((s) => s.lable?.[lang])
      .filter(Boolean) as string[],
    offers: (jobRaw.whatWeOffer ?? [])
      .map((s) => s.lable?.[lang])
      .filter(Boolean) as string[],
  };

  const meta = job
    ? [
        { icon: MapPin, label: job.location },
        { icon: Clock, label: job.type },
        { icon: Briefcase, label: job.experience },
        { icon: IndianRupee, label: job.salary },
        {
          icon: Users,
          label: job.openings ? `${job.openings} Openings` : "",
        },
      ].filter((m) => m.label)
    : [];

  const notFound = !isLoading && (isError || !job);

  return (
    <section
      id="job-details"
      className={`${manrope.className} relative overflow-hidden bg-[#070b1a] py-16 text-white lg:pl-28`}
    >
      {/* background accents */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage:
            "radial-gradient(ellipse 70% 50% at 50% 20%, black, transparent)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 50% at 50% 20%, black, transparent)",
        }}
      />

      {isLoading && <DetailsSkeleton />}

      {notFound && (
        <div className="relative mx-auto max-w-xl px-5 py-24 text-center">
          <h1
            className={`${fraunces.className} text-3xl font-semibold sm:text-4xl`}
          >
            Job not found
          </h1>
          <p className="mt-3 text-sm text-white/60">
            This position is no longer open or the link is incorrect.
          </p>
          <Link
            href="/career"
            className="mt-8 inline-flex rounded-full bg-[#4169E1] px-7 py-3.5 text-sm font-semibold text-white transition hover:bg-[#5a82ff]"
          >
            View all openings
          </Link>
        </div>
      )}

      {job && (
        <div className="relative mx-auto grid max-w-7xl gap-8 px-5 lg:grid-cols-[1.35fr_1fr] lg:gap-10 lg:px-10">
          {/* ================= LEFT: job details ================= */}
          <div className="min-w-0">
            {/* header card */}
            <div className="rounded-3xl border border-white/10 bg-neutral-900/70 p-6 sm:p-8">
              {job.department && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4169E1]/40 bg-[#4169E1]/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-widest text-[#8aa4ff]">
                  <Sparkles size={12} />
                  {job.department}
                </span>
              )}

              <h1
                className={`${fraunces.className} mt-4 text-3xl font-semibold leading-tight sm:text-4xl`}
              >
                {job.title}
              </h1>

              {meta.length > 0 && (
                <ul className="mt-5 grid grid-cols-1 gap-3 text-[13px] text-white/70 sm:grid-cols-2 xl:grid-cols-3">
                  {meta.map(({ icon: Icon, label }) => (
                    <li
                      key={label}
                      className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/5 px-3 py-2.5"
                    >
                      <Icon size={15} className="shrink-0 text-[#8aa4ff]" />
                      <span className="truncate">{label}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {job.overview && (
              <Block title="About the Role">
                <RichText text={job.overview} />
              </Block>
            )}

            {job.responsibilities && (
              <Block title="Key Responsibilities">
                <RichList text={job.responsibilities} />
              </Block>
            )}

            {job.requirements && (
              <Block title="Requirements">
                <RichList text={job.requirements} />
              </Block>
            )}

            {job.skills.length > 0 && (
              <Block title="Skills">
                <div className="flex flex-wrap gap-2">
                  {job.skills.map((s, i) => (
                    <span
                      key={`${s}-${i}`}
                      className="rounded-full border border-[#4169E1]/30 bg-[#4169E1]/10 px-3.5 py-1.5 text-xs font-medium text-[#b6c6ff]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </Block>
            )}

            {job.offers.length > 0 && (
              <Block title="What We Offer">
                <List items={job.offers} />
              </Block>
            )}
          </div>

          {/* ================= RIGHT: apply form ================= */}
          <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
            <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/80 p-6 shadow-[0_30px_80px_-30px_rgba(65,105,225,0.45)] sm:p-8">
              <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

              {status === "success" ? (
                <div className="py-10 text-center">
                  <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#4169E1]/15 text-[#8aa4ff] ring-1 ring-[#4169E1]/40">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3
                    className={`${fraunces.className} mt-5 text-2xl font-semibold`}
                  >
                    Application Submitted!
                  </h3>
                  <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-white/60">
                    Thank you for applying for {job.title}. Our HR team will
                    review your profile and get back to you soon.
                  </p>
                  <button
                    type="button"
                    onClick={() => setStatus("idle")}
                    className="mt-6 rounded-full border border-white/15 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-white/80 transition hover:border-[#4169E1] hover:bg-[#4169E1]"
                  >
                    Submit another
                  </button>
                </div>
              ) : (
                <form onSubmit={onSubmit} noValidate>
                  <h2
                    className={`${fraunces.className} text-2xl font-semibold`}
                  >
                    Apply for this job
                  </h2>
                  <p className="mt-1.5 text-xs text-white/50">
                    Fields marked <span className="text-[#8aa4ff]">*</span> are
                    required.
                  </p>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <Field
                      label="Full Name"
                      required
                      error={errors.fullName}
                      className="sm:col-span-2"
                    >
                      <input
                        className={inputCls}
                        placeholder="John Doe"
                        value={values.fullName}
                        onChange={set("fullName")}
                        autoComplete="name"
                      />
                    </Field>

                    <Field label="Email" required error={errors.email}>
                      <input
                        type="email"
                        className={inputCls}
                        placeholder="you@email.com"
                        value={values.email}
                        onChange={set("email")}
                        autoComplete="email"
                      />
                    </Field>

                    <Field label="Phone" required error={errors.phone}>
                      <input
                        type="tel"
                        className={inputCls}
                        placeholder="+91 98765 43210"
                        value={values.phone}
                        onChange={set("phone")}
                        autoComplete="tel"
                      />
                    </Field>

                    <Field
                      label="Current Location"
                      required
                      error={errors.location}
                    >
                      <input
                        className={inputCls}
                        placeholder="Pune, Maharashtra"
                        value={values.location}
                        onChange={set("location")}
                      />
                    </Field>

                    <Field
                      label="Total Experience"
                      required
                      error={errors.experience}
                    >
                      <select
                        className={`${inputCls} appearance-none`}
                        value={values.experience}
                        onChange={set("experience")}
                      >
                        <option value="" className="bg-neutral-900">
                          Select
                        </option>
                        {experienceOptions.map((o) => (
                          <option key={o} value={o} className="bg-neutral-900">
                            {o}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="Current CTC (LPA)">
                      <input
                        className={inputCls}
                        placeholder="e.g. 4.5"
                        inputMode="decimal"
                        value={values.currentCtc}
                        onChange={set("currentCtc")}
                      />
                    </Field>

                    <Field label="Expected CTC (LPA)">
                      <input
                        className={inputCls}
                        placeholder="e.g. 6"
                        inputMode="decimal"
                        value={values.expectedCtc}
                        onChange={set("expectedCtc")}
                      />
                    </Field>

                    <Field
                      label="Notice Period"
                      required
                      error={errors.noticePeriod}
                      className="sm:col-span-2"
                    >
                      <select
                        className={`${inputCls} appearance-none`}
                        value={values.noticePeriod}
                        onChange={set("noticePeriod")}
                      >
                        <option value="" className="bg-neutral-900">
                          Select
                        </option>
                        {noticeOptions.map((o) => (
                          <option
                            key={o.value}
                            value={o.value}
                            className="bg-neutral-900"
                          >
                            {o.label}
                          </option>
                        ))}
                      </select>
                    </Field>

                    <Field label="LinkedIn Profile">
                      <input
                        type="url"
                        className={inputCls}
                        placeholder="linkedin.com/in/username"
                        value={values.linkedin}
                        onChange={set("linkedin")}
                      />
                    </Field>

                    <Field label="Portfolio / GitHub">
                      <input
                        type="url"
                        className={inputCls}
                        placeholder="https://"
                        value={values.portfolio}
                        onChange={set("portfolio")}
                      />
                    </Field>

                    {/* resume upload */}
                    <div className="sm:col-span-2">
                      <span className="mb-1.5 block text-xs font-medium text-white/70">
                        Resume <span className="text-[#8aa4ff]">*</span>
                      </span>

                      {resume ? (
                        <div className="flex items-center gap-3 rounded-xl border border-[#4169E1]/40 bg-[#4169E1]/10 px-4 py-3">
                          <FileText
                            size={20}
                            className="shrink-0 text-[#8aa4ff]"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm">{resume.name}</p>
                            <p className="text-[11px] text-white/50">
                              {(resume.size / 1024 / 1024).toFixed(2)} MB
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setResume(null);
                              if (fileRef.current) fileRef.current.value = "";
                            }}
                            aria-label="Remove file"
                            className="grid h-8 w-8 place-items-center rounded-full text-white/60 transition hover:bg-white/10 hover:text-white"
                          >
                            <X size={16} />
                          </button>
                        </div>
                      ) : (
                        <div
                          onDragOver={(e) => {
                            e.preventDefault();
                            setDragging(true);
                          }}
                          onDragLeave={() => setDragging(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setDragging(false);
                            pickFile(e.dataTransfer.files?.[0]);
                          }}
                          onClick={() => fileRef.current?.click()}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ")
                              fileRef.current?.click();
                          }}
                          className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed px-4 py-7 text-center transition ${
                            dragging
                              ? "border-[#4169E1] bg-[#4169E1]/10"
                              : "border-white/20 bg-white/5 hover:border-[#4169E1]/60 hover:bg-white/[0.07]"
                          }`}
                        >
                          <UploadCloud size={26} className="text-[#8aa4ff]" />
                          <p className="mt-2 text-sm text-white/80">
                            Drag &amp; drop or{" "}
                            <span className="font-semibold text-[#8aa4ff]">
                              browse
                            </span>
                          </p>
                          <p className="mt-1 text-[11px] text-white/40">
                            PDF, DOC or DOCX, up to {MAX_FILE_MB} MB
                          </p>
                        </div>
                      )}

                      <input
                        ref={fileRef}
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={(e) => pickFile(e.target.files?.[0])}
                      />
                      {errors.resume && (
                        <span className="mt-1 block text-[11px] text-rose-400">
                          {errors.resume}
                        </span>
                      )}
                    </div>

                    <Field
                      label="Cover Letter / Message"
                      className="sm:col-span-2"
                    >
                      <textarea
                        rows={4}
                        className={`${inputCls} resize-none`}
                        placeholder="Tell us why you are a great fit for this role..."
                        value={values.message}
                        onChange={set("message")}
                      />
                    </Field>
                  </div>

                  {/* consent */}
                  <label className="mt-5 flex cursor-pointer items-start gap-3">
                    <input
                      type="checkbox"
                      checked={values.agree}
                      onChange={(e) => {
                        setValues((v) => ({ ...v, agree: e.target.checked }));
                        setErrors((er) => ({ ...er, agree: undefined }));
                      }}
                      className="mt-0.5 h-4 w-4 shrink-0 accent-[#4169E1]"
                    />
                    <span className="text-[12px] leading-5 text-white/55">
                      I agree to the processing of my personal data for
                      recruitment purposes.
                    </span>
                  </label>
                  {errors.agree && (
                    <span className="mt-1 block text-[11px] text-rose-400">
                      {errors.agree}
                    </span>
                  )}

                  {status === "error" && (
                    <p className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300">
                      Something went wrong while submitting. Please try again.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="group mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-[#4169E1] to-indigo-500 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_15px_40px_-15px_rgba(65,105,225,0.8)] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={17} className="animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      <>
                        Submit Application
                        <Send
                          size={16}
                          className="transition group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1"
                        />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </aside>
        </div>
      )}
    </section>
  );
};

export default JobDetails;
