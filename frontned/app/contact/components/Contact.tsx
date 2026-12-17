"use client";

import { useState, useSyncExternalStore } from "react";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import {
  ArrowUpRight,
  ChevronDown,
  Clock,
  Mail,
  MapPin,
  Phone,
  Send,
} from "lucide-react";
import { FaFacebook, FaLinkedin, FaWhatsapp, FaYoutube } from "react-icons/fa";
import { BsInstagram, BsTwitter } from "react-icons/bs";
// Change these paths to where your API slices live
import { useCreateContactMutation } from "@/store/contactApi";
import { useGetSettingsQuery, type ILocalizedText } from "@/store/settingApi";
// Check that these two hook names match the exports in your slices
import { useGetServicesQuery } from "@/store/servicesApi";
import { useGetProductsQuery } from "@/store/productsApi";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const cairo = Cairo({ subsets: ["arabic", "latin"] });

type Lang = "en" | "ar";

// Follows <html lang="..." dir="..."> and re-renders when either one changes
const subscribe = (onChange: () => void) => {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang", "dir"],
  });
  return () => observer.disconnect();
};

const getPageLang = (): Lang => {
  const { lang, dir } = document.documentElement;
  return lang.toLowerCase().startsWith("ar") || dir === "rtl" ? "ar" : "en";
};

const getServerLang = (): Lang => "en";

const UI = {
  en: {
    title: "Get in",
    highlight: "Touch",
    subTitle:
      "Have a project in mind or a question? Reach out and we will get back to you shortly.",
    call: "Call Us",
    email: "Email Us",
    visit: "Visit Us",
    hours: "Working Hours",
    follow: "Follow Us",
    head: "Head Office",
    branch: "Branch Office",
    formTitle: "Send us a message",
    name: "Your name",
    phone: "Phone number",
    emailField: "Email address",
    service: "Select service",
    product: "Select product",
    message: "Your message",
    send: "Send Message",
    sending: "Sending…",
    sent: "Thank you! Your message has been sent.",
    failed: "Your message wasn't sent. Please try again.",
    openMap: "Open in Maps",
    loading: "Loading…",
    error: "We couldn't load our contact details.",
    retry: "Try again",
    listError: "We couldn't load the services list. Try again",
  },
  ar: {
    title: "تواصل",
    highlight: "معنا",
    subTitle: "هل لديك مشروع أو سؤال؟ تواصل معنا وسنرد عليك قريبًا.",
    call: "اتصل بنا",
    email: "راسلنا",
    visit: "زورونا",
    hours: "ساعات العمل",
    follow: "تابعنا",
    head: "المكتب الرئيسي",
    branch: "المكتب الفرعي",
    formTitle: "أرسل لنا رسالة",
    name: "اسمك",
    phone: "رقم الهاتف",
    emailField: "البريد الإلكتروني",
    service: "اختر الخدمة",
    product: "اختر المنتج",
    message: "رسالتك",
    send: "إرسال الرسالة",
    sending: "جارٍ الإرسال…",
    sent: "شكرًا لك! تم إرسال رسالتك.",
    failed: "لم يتم إرسال رسالتك. يرجى المحاولة مرة أخرى.",
    openMap: "فتح في الخرائط",
    loading: "جارٍ التحميل…",
    error: "تعذّر تحميل بيانات التواصل.",
    retry: "حاول مرة أخرى",
    listError: "تعذّر تحميل قائمة الخدمات. حاول مرة أخرى",
  },
};

// The fields this form reads from a service or product
type CatalogItem = {
  _id: string;
  status?: string;
  isDeleted?: boolean;
  [key: string]: unknown;
};

// Keys checked, in order, to find an item's display name
const NAME_KEYS = [
  "name",
  "title",
  "serviceName",
  "productName",
  "heading",
  "label",
];

// Finds the array in a plain array or in { data | items | docs | results | ... }
const pickArray = (value: unknown): unknown[] | null => {
  if (Array.isArray(value)) return value;
  if (value && typeof value === "object") {
    const obj = value as Record<string, unknown>;
    for (const key of [
      "data",
      "items",
      "docs",
      "results",
      "services",
      "products",
    ]) {
      const found = pickArray(obj[key]);
      if (found) return found;
    }
  }
  return null;
};

// Drops hidden items
const toList = (response: unknown): CatalogItem[] =>
  ((pickArray(response) ?? []) as CatalogItem[]).filter(
    (item) => item?._id && !item.isDeleted && item.status !== "inactive",
  );

const EMPTY_FORM = {
  fullName: "",
  emailAddress: "",
  phone: "",
  services: "",
  products: "",
  message: "",
};

const toUrl = (url?: string) => {
  const value = url?.trim();
  if (!value) return "";
  return /^https?:\/\//i.test(value) ? value : `https://${value}`;
};

const mapLink = (q: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

// Accepts an embed URL or a pasted <iframe> tag, else builds one from the address
const embedSrc = (iframe: string | undefined, address: string) => {
  const value = iframe?.match(/src=["']([^"']+)["']/)?.[1] ?? iframe?.trim();
  if (value?.startsWith("https://")) return value;
  return `https://www.google.com/maps?q=${encodeURIComponent(address)}&output=embed`;
};

const cardClass = "rounded-3xl border border-white/10 bg-neutral-900/70 p-5";

const inputClass =
  "w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-[#4169E1] focus:bg-white/10";

const rowClass =
  "group/row flex items-center justify-between gap-3 rounded-xl px-3 py-2 text-sm text-white/80 transition hover:bg-white/5 hover:text-white";

const arrowClass =
  "shrink-0 text-white/30 transition group-hover/row:rotate-45 group-hover/row:text-[#8aa4ff]";

const CardHeading = ({
  icon: Icon,
  label,
  labelStyle,
}: {
  icon: React.ElementType;
  label: string;
  labelStyle: string;
}) => (
  <div className="mb-3 flex items-center gap-3 px-3">
    <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#4169E1]/15 text-[#8aa4ff]">
      <Icon size={18} />
    </span>
    <span className={`${labelStyle} text-[10px] font-semibold text-white/40`}>
      {label}
    </span>
  </div>
);

const InfoSkeleton = () => (
  <div
    aria-hidden
    className="space-y-4 animate-pulse motion-reduce:animate-none"
  >
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className={`${cardClass} space-y-3`}>
        <div className="h-10 w-10 rounded-xl bg-white/10" />
        <div className="h-4 w-2/3 rounded bg-white/10" />
        <div className="h-4 w-1/2 rounded bg-white/10" />
      </div>
    ))}
  </div>
);

const Contact = ({ lang: langProp }: { lang?: Lang }) => {
  const pageLang = useSyncExternalStore(subscribe, getPageLang, getServerLang);
  const lang = langProp ?? pageLang;

  const { data: settings, isLoading, isError, refetch } = useGetSettingsQuery();
  const [createContact, status] = useCreateContactMutation();
  const servicesQuery = useGetServicesQuery();
  const productsQuery = useGetProductsQuery();

  const [form, setForm] = useState(EMPTY_FORM);
  const [activeMap, setActiveMap] = useState(0);

  const isAr = lang === "ar";
  const ui = UI[lang];
  const tr = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en?.trim() || "";

  const bodyFont = isAr ? cairo.className : manrope.className;
  const headingFont = isAr ? cairo.className : fraunces.className;
  const labelStyle = isAr ? "" : "uppercase tracking-widest";

  const phones = [settings?.mobileNo, settings?.alternateMobileNo].filter(
    (p): p is string => Boolean(p?.trim()),
  );
  const emails = [settings?.mail, settings?.alternateEmail].filter(
    (m): m is string => Boolean(m?.trim()),
  );
  const offices = [
    {
      label: ui.head,
      value: tr(settings?.headOfficeAddress),
      iframe: settings?.headOfficeIframe,
    },
    {
      label: ui.branch,
      value: tr(settings?.branchOfficeAddress),
      iframe: settings?.branchOfficeIframe,
    },
  ].filter((o) => o.value);
  const office = offices[activeMap] ?? offices[0];

  const whatsappDigits = settings?.whatsappNo?.replace(/\D/g, "");
  const socials = [
    { name: "Facebook", href: toUrl(settings?.facebook), Icon: FaFacebook },
    { name: "Instagram", href: toUrl(settings?.instagram), Icon: BsInstagram },
    { name: "LinkedIn", href: toUrl(settings?.linkedin), Icon: FaLinkedin },
    { name: "Twitter", href: toUrl(settings?.twitter), Icon: BsTwitter },
    { name: "YouTube", href: toUrl(settings?.youtube), Icon: FaYoutube },
    {
      name: "WhatsApp",
      href:
        toUrl(settings?.whatsApp) ||
        (whatsappDigits ? `https://wa.me/${whatsappDigits}` : ""),
      Icon: FaWhatsapp,
    },
  ].filter((s) => s.href);

  const getName = (item: CatalogItem) => {
    for (const key of NAME_KEYS) {
      const value = item[key];
      if (typeof value === "string" && value.trim()) return value.trim();
      if (value && typeof value === "object") {
        const label = tr(value as ILocalizedText);
        if (label) return label;
      }
    }
    return "";
  };

  // Services and products are independent lists
  const serviceOptions = toList(servicesQuery.data);
  const products = toList(productsQuery.data);

  const onChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    if (status.isSuccess || status.isError) status.reset();
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { services: serviceId, products: productId, ...fields } = form;

    try {
      await createContact({
        ...fields,
        ...(serviceId ? { services: serviceId } : {}),
        ...(productId ? { products: productId } : {}),
      }).unwrap();
      setForm(EMPTY_FORM);
    } catch {
      // status.isError shows the message, and the typed values stay in place
    }
  };

  const selects = [
    {
      name: "services" as const,
      placeholder: servicesQuery.isLoading ? ui.loading : ui.service,
      options: serviceOptions,
      disabled: !serviceOptions.length,
      required: false,
    },
    {
      name: "products" as const,
      placeholder: productsQuery.isLoading ? ui.loading : ui.product,
      options: products,
      disabled: !products.length,
      required: false,
    },
  ];

  return (
    // pl-28 = sidebar width, on the left in both languages
    <section
      id="contact"
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${bodyFont} relative overflow-hidden bg-[#070b1a] pb-20 pt-24 text-white lg:pl-28`}
    >
      {/* top line */}
      <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#4169E1] to-transparent" />

      {/* top vertical line */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex justify-center lg:pl-28">
        <div className="relative h-16 w-px bg-linear-to-b from-[#4169E1] via-[#4169E1]/70 to-transparent">
          <span
            className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rounded-full bg-[#4169E1]"
            style={{ animation: "pulseDot 2.4s ease-in-out infinite" }}
          />
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-5 lg:px-10">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <h2
            className={`${headingFont} text-3xl font-semibold leading-tight sm:text-4xl`}
          >
            {ui.title}{" "}
            <span className="bg-linear-to-r from-[#4169E1] to-indigo-300 bg-clip-text text-transparent">
              {ui.highlight}
            </span>
          </h2>
          <p className="mt-3 text-sm leading-7 text-white/60">{ui.subTitle}</p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
          {/* Info */}
          <div className="flex flex-col gap-4">
            {isLoading ? (
              <div role="status">
                <span className="sr-only">{ui.loading}</span>
                <InfoSkeleton />
              </div>
            ) : isError && !settings ? (
              <div className={`${cardClass} text-center`}>
                <p className="text-sm text-white/60">{ui.error}</p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="mt-4 rounded-lg bg-[#4169E1] px-5 py-2 text-sm font-semibold"
                >
                  {ui.retry}
                </button>
              </div>
            ) : (
              <>
                {phones.length > 0 && (
                  <div className={cardClass}>
                    <CardHeading
                      icon={Phone}
                      label={ui.call}
                      labelStyle={labelStyle}
                    />
                    {phones.map((p) => (
                      <a
                        key={p}
                        href={`tel:${p.replace(/\s/g, "")}`}
                        className={rowClass}
                      >
                        <span dir="ltr">{p}</span>
                        <ArrowUpRight size={16} className={arrowClass} />
                      </a>
                    ))}
                  </div>
                )}

                {emails.length > 0 && (
                  <div className={cardClass}>
                    <CardHeading
                      icon={Mail}
                      label={ui.email}
                      labelStyle={labelStyle}
                    />
                    {emails.map((m) => (
                      <a key={m} href={`mailto:${m}`} className={rowClass}>
                        <span className="min-w-0 break-all">{m}</span>
                        <ArrowUpRight size={16} className={arrowClass} />
                      </a>
                    ))}
                  </div>
                )}

                {offices.length > 0 && (
                  <div className={cardClass}>
                    <CardHeading
                      icon={MapPin}
                      label={ui.visit}
                      labelStyle={labelStyle}
                    />
                    {offices.map((o) => (
                      <a
                        key={o.label}
                        href={mapLink(o.value)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={rowClass}
                      >
                        <span>
                          <span
                            className={`${labelStyle} block text-[10px] font-semibold text-[#8aa4ff]`}
                          >
                            {o.label}
                          </span>
                          <span className="mt-0.5 block">{o.value}</span>
                        </span>
                        <ArrowUpRight size={16} className={arrowClass} />
                      </a>
                    ))}
                  </div>
                )}

                {tr(settings?.workingHrs) && (
                  <div className={cardClass}>
                    <CardHeading
                      icon={Clock}
                      label={ui.hours}
                      labelStyle={labelStyle}
                    />
                    <p className="whitespace-pre-line px-3 text-sm text-white/80">
                      {tr(settings?.workingHrs)}
                    </p>
                  </div>
                )}

                {socials.length > 0 && (
                  <div className={cardClass}>
                    <span
                      className={`${labelStyle} block px-3 text-[10px] font-semibold text-white/40`}
                    >
                      {ui.follow}
                    </span>
                    <div className="mt-4 flex flex-wrap gap-3 px-3">
                      {socials.map(({ name, href, Icon }) => (
                        <a
                          key={name}
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={name}
                          className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/5 text-white/70 transition hover:-translate-y-1 hover:border-[#4169E1] hover:bg-[#4169E1] hover:text-white"
                        >
                          <Icon size={18} />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Form */}
          <form
            onSubmit={onSubmit}
            className="flex flex-col gap-4 self-start rounded-3xl border border-white/10 bg-neutral-900/70 p-6 sm:p-8"
          >
            <h3 className={`${headingFont} text-xl font-semibold`}>
              {ui.formTitle}
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                name="fullName"
                value={form.fullName}
                onChange={onChange}
                required
                autoComplete="name"
                minLength={2}
                maxLength={100}
                aria-label={ui.name}
                placeholder={ui.name}
                className={inputClass}
              />
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={onChange}
                required
                autoComplete="tel"
                pattern="[+\(\)\d\s\-]{6,25}"
                maxLength={25}
                aria-label={ui.phone}
                placeholder={ui.phone}
                className={`${inputClass} ${isAr ? "text-right" : ""}`}
              />
            </div>

            <input
              name="emailAddress"
              type="email"
              value={form.emailAddress}
              onChange={onChange}
              required
              autoComplete="email"
              maxLength={150}
              aria-label={ui.emailField}
              placeholder={ui.emailField}
              className={inputClass}
            />

            <div className="grid gap-4 sm:grid-cols-2">
              {selects.map((s) => (
                <div key={s.name} className="relative">
                  <select
                    name={s.name}
                    value={form[s.name]}
                    onChange={onChange}
                    disabled={s.disabled}
                    required={s.required}
                    aria-label={s.placeholder}
                    className={`${inputClass} appearance-none pe-10 disabled:cursor-not-allowed disabled:opacity-50`}
                  >
                    <option value="" className="bg-neutral-900 text-white">
                      {s.placeholder}
                    </option>
                    {s.options.map((o) => (
                      <option
                        key={o._id}
                        value={o._id}
                        className="bg-neutral-900 text-white"
                      >
                        {getName(o)}
                      </option>
                    ))}
                  </select>
                  <ChevronDown
                    size={16}
                    className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-white/40"
                  />
                </div>
              ))}
            </div>

            {(servicesQuery.isError || productsQuery.isError) && (
              <button
                type="button"
                onClick={() => {
                  servicesQuery.refetch();
                  productsQuery.refetch();
                }}
                className="text-start text-sm text-red-400 underline"
              >
                {ui.listError}
              </button>
            )}

            <textarea
              name="message"
              value={form.message}
              onChange={onChange}
              required
              rows={5}
              minLength={5}
              maxLength={2000}
              aria-label={ui.message}
              placeholder={ui.message}
              className={`${inputClass} resize-none`}
            />

            <button
              type="submit"
              disabled={status.isLoading}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-[#4169E1] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_10px_40px_-10px_rgba(65,105,225,0.8)] transition hover:-translate-y-0.5 hover:bg-[#5a82ff] disabled:cursor-wait disabled:opacity-60"
            >
              {status.isLoading ? ui.sending : ui.send}
              <Send size={16} className="rtl:-scale-x-100" />
            </button>

            <p aria-live="polite" className="text-center text-sm">
              {status.isSuccess && (
                <span className="text-[#8aa4ff]">{ui.sent}</span>
              )}
              {status.isError && (
                <span className="text-red-400">{ui.failed}</span>
              )}
            </p>
          </form>
        </div>

        {/* Map */}
        {isLoading ? (
          <div
            aria-hidden
            className="mt-6 h-80 animate-pulse rounded-3xl bg-white/5 motion-reduce:animate-none sm:h-96"
          />
        ) : (
          office && (
            <div className="mt-6">
              <div className="mb-4 flex flex-wrap gap-2">
                {offices.map((o, i) => (
                  <button
                    key={o.label}
                    type="button"
                    onClick={() => setActiveMap(i)}
                    aria-pressed={office === o}
                    className={`rounded-full border px-5 py-2 text-xs font-semibold transition ${
                      office === o
                        ? "border-[#4169E1] bg-[#4169E1] text-white"
                        : "border-white/15 bg-white/5 text-white/70 hover:border-[#4169E1]/60 hover:text-white"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>

              <div className="relative overflow-hidden rounded-3xl border border-white/10">
                <iframe
                  key={office.label}
                  title={office.label}
                  src={embedSrc(office.iframe, office.value)}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-80 w-full grayscale invert-[0.92] contrast-[0.9] sm:h-96"
                />
                <a
                  href={mapLink(office.value)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute bottom-4 end-4 inline-flex items-center gap-2 rounded-full bg-[#4169E1] px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition hover:bg-[#5a82ff]"
                >
                  {ui.openMap}
                  <ArrowUpRight size={14} />
                </a>
              </div>
            </div>
          )
        )}
      </div>
    </section>
  );
};

export default Contact;
