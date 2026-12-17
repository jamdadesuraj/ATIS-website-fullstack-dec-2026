"use client";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Cairo, Fraunces, Manrope } from "next/font/google";
import DOMPurify from "dompurify";
import { ArrowLeft, ArrowUpRight, Clock, Quote } from "lucide-react";
import { ILocalizedText, useGetBlogsQuery } from "@/store/blogsApi";
import { useLanguage } from "@/providers/LanguageContext";

const fraunces = Fraunces({ subsets: ["latin"] });
const manrope = Manrope({ subsets: ["latin"] });
const cairo = Cairo({ subsets: ["arabic", "latin"] });

const messages = {
  en: {
    back: "All Insights",
    by: "By",
    latest: "Latest Blogs",
    loading: "Loading article",
    notFound: "This article couldn't be loaded.",
    retry: "Try again",
  },
  ar: {
    back: "كل المقالات",
    by: "بقلم",
    latest: "أحدث المقالات",
    loading: "جارٍ تحميل المقال",
    notFound: "تعذر تحميل هذا المقال.",
    retry: "حاول مرة أخرى",
  },
};

const isRemote = (url: string) => /^(https?:)?\/\//.test(url);

// next/image needs a full URL or a path that starts with "/"
const imageSrc = (url: string) =>
  isRemote(url) || url.startsWith("/") ? url : `/${url}`;

// The description can be plain text or HTML from a rich text editor
const Body = ({ content }: { content: string }) => {
  if (/<\/?[a-z][^>]*>/i.test(content)) {
    return (
      <div
        className="mt-6 wrap-break-word text-[15px] leading-8 text-white/70 [&_a]:text-[#8aa4ff] [&_a]:underline [&_h2]:mt-12 [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-white [&_h3]:mt-8 [&_h3]:text-xl [&_h3]:font-semibold [&_h3]:text-white [&_img]:mt-6 [&_img]:rounded-2xl [&_li]:mt-2 [&_ol]:mt-6 [&_ol]:list-decimal [&_ol]:ps-6 [&_p]:mt-6 [&_ul]:mt-6 [&_ul]:list-disc [&_ul]:ps-6"
        // sanitized so saved content can't run scripts
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}
      />
    );
  }

  return content
    .split(/\n+/)
    .filter((line) => line.trim())
    .map((line, i) => (
      <p
        key={i}
        className="mt-6 wrap-break-word text-[15px] leading-8 text-white/70"
      >
        {line}
      </p>
    ));
};

const DetailsSkeleton = ({ label }: { label: string }) => (
  <div
    role="status"
    aria-label={label}
    className="mx-auto max-w-7xl animate-pulse px-5 lg:px-10"
  >
    <div className="h-4 w-28 rounded bg-white/10" />

    {/* header */}
    <div className="mx-auto mt-8 flex max-w-3xl flex-col items-center">
      <div className="h-7 w-32 rounded-full bg-[#4169E1]/30" />
      <div className="mt-5 h-10 w-full rounded-xl bg-white/15" />
      <div className="mt-3 h-10 w-2/3 rounded-xl bg-white/15" />
      <div className="mt-6 h-3 w-48 rounded bg-white/10" />
    </div>

    {/* cover */}
    <div className="mx-auto mt-12 aspect-video max-w-5xl rounded-3xl bg-white/10" />

    {/* content */}
    <div className="mx-auto mt-14 max-w-3xl space-y-4">
      {["w-full", "w-11/12", "w-full", "w-3/4", "w-full", "w-5/6"].map(
        (width, i) => (
          <div key={i} className={`h-3.5 rounded bg-white/10 ${width}`} />
        ),
      )}
    </div>
  </div>
);

const BlogDetails = () => {
  // the link is /blog/{postId}, so the folder is app/blog/[id]/page.tsx
  const params = useParams<{ id?: string; blogId?: string }>();
  const postId = params.blogId ?? params.id;

  const { lang, isAr } = useLanguage();
  const m = messages[lang];
  const headingFont = isAr ? cairo.className : fraunces.className;
  const tagStyle = isAr ? "text-xs" : "text-[10px] uppercase tracking-widest";

  // same query as the home page, so it is reused from the cache
  const { data, isLoading, isUninitialized, isError, isFetching, refetch } =
    useGetBlogsQuery({ blogStatus: "active" });
  const loading = isLoading || isUninitialized || (isError && isFetching);

  // newest first: MongoDB ids start with the creation time
  const posts = (data ?? [])
    .flatMap((section) => section.blogList ?? [])
    .filter((p) => p.status === "active")
    .sort((a, b) => b._id.localeCompare(a._id));

  const post = posts.find((p) => p._id === postId);
  const latest = posts.filter((p) => p._id !== postId).slice(0, 3);

  const local = (value?: ILocalizedText) =>
    value?.[lang]?.trim() || value?.en || "";

  const author = local(post?.author);
  const quote = local(post?.blockquote);

  return (
    <article
      dir={isAr ? "rtl" : "ltr"}
      lang={lang}
      className={`${isAr ? cairo.className : manrope.className} relative min-h-screen overflow-hidden bg-[#070b1a] pb-20 pt-24 text-white lg:pl-28`}
    >
      <style>{`
        @keyframes pulseDot { 0%,100%{opacity:1; box-shadow:0 0 0 0 rgba(65,105,225,.6)} 50%{opacity:.7; box-shadow:0 0 0 8px rgba(65,105,225,0)} }
      `}</style>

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

      {loading ? (
        <DetailsSkeleton label={m.loading} />
      ) : !post ? (
        <div className="mx-auto mt-24 max-w-md px-5 text-center text-sm text-white/60">
          <p>{m.notFound}</p>
          <div className="mt-6 flex justify-center gap-3">
            <button
              type="button"
              onClick={() => refetch()}
              className="cursor-pointer rounded-full border border-[#4169E1] px-5 py-2 text-xs font-semibold text-white hover:bg-[#4169E1]"
            >
              {m.retry}
            </button>
            <Link
              href="/blog"
              className="rounded-full border border-white/20 px-5 py-2 text-xs font-semibold text-white hover:border-white/50"
            >
              {m.back}
            </Link>
          </div>
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-5 lg:px-10">
          {/* Back */}
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-sm text-white/60 transition hover:text-white"
          >
            <ArrowLeft size={16} className="rtl:-scale-x-100" />
            {m.back}
          </Link>

          {/* Header */}
          <header className="mx-auto mt-8 max-w-3xl text-center">
            {local(post.category) && (
              <span
                className={`inline-block rounded-full border border-[#4169E1]/40 bg-[#4169E1]/10 px-4 py-1.5 font-semibold text-[#8aa4ff] ${tagStyle}`}
              >
                {local(post.category)}
              </span>
            )}
            <h1
              className={`${headingFont} mt-5 text-3xl font-semibold sm:text-4xl lg:text-5xl ${
                isAr
                  ? "leading-relaxed sm:leading-relaxed lg:leading-relaxed"
                  : "leading-tight sm:leading-tight lg:leading-tight"
              }`}
            >
              {local(post.title)}
            </h1>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-white/50">
              {local(post.readTime) && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={14} />
                  {local(post.readTime)}
                </span>
              )}
              {author && (
                <span>
                  {m.by} {author}
                </span>
              )}
            </div>
          </header>

          {/* Cover */}
          {post.img && (
            <div className="relative mx-auto mt-12 aspect-video max-w-5xl overflow-hidden rounded-3xl border border-white/10">
              <Image
                src={imageSrc(post.img)}
                alt={local(post.title)}
                fill
                priority
                unoptimized={isRemote(post.img)}
                sizes="(min-width: 1024px) 64rem, 100vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-linear-to-t from-[#070b1a]/40 to-transparent" />
            </div>
          )}

          {/* Content */}
          <div className="mx-auto mt-14 max-w-3xl">
            {local(post.shortDesc) && (
              <p className="text-lg leading-8 text-white/90">
                {local(post.shortDesc)}
              </p>
            )}

            <Body content={local(post.desc)} />

            {quote && (
              <blockquote className="relative my-12 overflow-hidden rounded-3xl border border-[#4169E1]/30 bg-linear-to-br from-[#4169E1]/15 via-neutral-900/70 to-neutral-900/70 p-8 sm:p-10">
                <span className="absolute inset-y-8 inset-s-0 w-0.75 rounded-full bg-linear-to-b from-[#4169E1] to-transparent" />
                <Quote
                  size={44}
                  className="absolute inset-e-6 top-6 text-[#4169E1]/30"
                />
                <p
                  className={`${headingFont} relative text-xl leading-relaxed text-white sm:text-2xl`}
                >
                  {quote}
                </p>
                {author && (
                  <footer className="relative mt-6 flex items-center gap-3 text-sm text-[#8aa4ff]">
                    <span className="h-px w-8 bg-[#4169E1]" />
                    {author}
                  </footer>
                )}
              </blockquote>
            )}

            {/* Author */}
            {author && (
              <div className="mt-14 flex items-center gap-4 rounded-3xl border border-white/10 bg-neutral-900/70 p-6">
                <span
                  className={`${headingFont} grid h-12 w-12 shrink-0 place-items-center rounded-full bg-linear-to-br from-[#4169E1] to-indigo-400 text-lg font-semibold`}
                >
                  {author.charAt(0)}
                </span>
                <p className={`${headingFont} text-base font-semibold`}>
                  {author}
                </p>
              </div>
            )}
          </div>

          {/* Latest blogs */}
          {latest.length > 0 && (
            <div className="mt-20">
              <div className="flex items-center gap-4">
                <h3
                  className={`${headingFont} text-xl font-semibold sm:text-2xl`}
                >
                  {m.latest}
                </h3>
                <span className="h-px flex-1 bg-linear-to-r from-[#4169E1]/60 via-white/10 to-transparent rtl:bg-linear-to-l" />
              </div>

              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {latest.map((r) => (
                  <Link
                    key={r._id}
                    href={`/blog/${r._id}`}
                    className="group block overflow-hidden rounded-3xl border border-white/10 bg-neutral-900/70 p-3 transition hover:-translate-y-1 hover:border-[#4169E1]/60"
                  >
                    <div className="relative aspect-video overflow-hidden rounded-2xl bg-white/5">
                      {r.img && (
                        <Image
                          src={imageSrc(r.img)}
                          alt={local(r.title)}
                          fill
                          unoptimized={isRemote(r.img)}
                          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 100vw"
                          className="object-cover transition duration-700 group-hover:scale-105"
                        />
                      )}
                    </div>
                    <div className="flex items-end justify-between gap-4 px-2 pb-2 pt-5">
                      <div>
                        <p
                          className={`font-semibold text-[#8aa4ff] ${tagStyle}`}
                        >
                          {local(r.category)}
                        </p>
                        <h4
                          className={`${headingFont} mt-2 line-clamp-2 text-lg font-semibold leading-snug transition group-hover:text-[#8aa4ff]`}
                        >
                          {local(r.title)}
                        </h4>
                      </div>
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/20 bg-white/5 transition duration-300 group-hover:rotate-45 group-hover:border-[#4169E1] group-hover:bg-[#4169E1]">
                        <ArrowUpRight size={16} className="rtl:-scale-x-100" />
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
};

export default BlogDetails;
