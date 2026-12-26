"use client";

import { useRef, useState } from "react";
import { Play } from "lucide-react";
import type { DemoVideo as Demo } from "@/types";

/** A silent, captioned screen recording. Nothing is downloaded until the visitor presses play. */
export function DemoVideo({ video, title }: { video: Demo; title: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const start = () => {
    setStarted(true);
    ref.current?.focus();
    void ref.current?.play().catch(() => {});
  };
  return (
    <figure id="demo" className="flex scroll-mt-28 flex-col gap-5 lg:flex-row lg:items-end lg:gap-10">
      {/* Sized so the whole player, controls included, fits on screen. */}
      <div className="relative w-full border border-line md:w-[min(100%,52rem,96svh)] lg:shrink-0 lg:max-w-[68%]">
        <video ref={ref} src={video.src} poster={video.poster} width={1600} height={1000} preload="none" muted playsInline controls={started} tabIndex={started ? 0 : -1} className="block h-auto w-full" aria-label={`${title} demo: ${video.description}`} />
        {!started && (
          <button type="button" onClick={start} className="group absolute inset-0 grid cursor-pointer place-items-center bg-obsidian/35 transition-colors hover:bg-obsidian/20" aria-label={`Play the ${title} demo, ${video.seconds} seconds, no sound`} data-cursor="Play">
            <span className="btn btn-solid pointer-events-none">
              <Play size={14} aria-hidden /> Watch the demo · {video.seconds}s
            </span>
          </button>
        )}
      </div>
      <figcaption className="max-w-xl text-sm leading-relaxed text-ash">{video.description} No sound; captions are in the video.</figcaption>
    </figure>
  );
}
