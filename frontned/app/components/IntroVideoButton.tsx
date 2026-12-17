"use client";
import { useState } from "react";
import { PlayCircle } from "lucide-react";
import IntroVideoModal from "./IntroVideoModal";

const VIDEO_SRC = "/img/2.mp4"; // or "https://www.youtube.com/embed/VIDEO_ID"

const IntroVideoButton = () => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex cursor-pointer w-full flex-col items-center gap-2 bg-white py-6 text-xs font-bold text-black"
      >
        <PlayCircle size={40} className="text-[#4169E1]" strokeWidth={1.5} />
        ABOUT US
      </button>

      <IntroVideoModal
        open={open}
        onClose={() => setOpen(false)}
        src={VIDEO_SRC}
      />
    </>
  );
};

export default IntroVideoButton;
