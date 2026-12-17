"use client";

import { useEffect } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { useGetSettingsQuery } from "@/store/settingApi";

type Props = {
  open: boolean;
  onClose: () => void;
  /** fallback: API mein video na ho tab use hota hai */
  src?: string;
  title?: string;
};

const isFile = (src: string) => /\.(mp4|webm|ogg)(\?.*)?$/i.test(src);

// YouTube watch / short link ko embed URL banata hai
const toEmbed = (src: string) => {
  const id = src.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/)|youtu\.be\/)([\w-]{11})/,
  )?.[1];
  return id ? `https://www.youtube.com/embed/${id}` : src;
};

const IntroVideoModal = ({
  open,
  onClose,
  src,
  title = "Intro video",
}: Props) => {
  const { data: settings, isLoading } = useGetSettingsQuery();
  const video = settings?.aboutIntroVideo || src;

  // close on Esc + lock page scroll while open
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null; // unmounting also stops the video

  const renderVideo = () => {
    // loading skeleton
    if (isLoading) {
      return (
        <div
          aria-busy="true"
          className="h-full w-full animate-pulse bg-white/10"
        />
      );
    }

    if (!video) {
      return (
        <p className="grid h-full w-full place-items-center text-sm text-white/60">
          Video not available
        </p>
      );
    }

    if (isFile(video)) {
      return <video src={video} controls autoPlay className="h-full w-full" />;
    }

    const embed = toEmbed(video);

    return (
      <iframe
        src={`${embed}${embed.includes("?") ? "&" : "?"}autoplay=1`}
        title={title}
        allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
        allowFullScreen
        className="h-full w-full"
      />
    );
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-100 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative aspect-video w-full max-w-4xl overflow-hidden rounded-xl bg-black shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close video"
          className="absolute right-3 top-3 z-10 rounded-full bg-black/60 p-2 text-white transition hover:bg-[#4169E1]"
        >
          <X size={20} />
        </button>

        {renderVideo()}
      </div>
    </div>,
    document.body,
  );
};

export default IntroVideoModal;
