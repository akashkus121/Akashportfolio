import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

interface StartupLoaderProps {
  avatarSrc: string;
  onComplete: () => void;
}

const bootStages = [
  "INITIALIZING 3D WEBGL ENGINE",
  "LOADING ANIME AVATAR & ASSETS",
  "SYNCING LIVE TELEMETRY",
  "SYSTEMS NOMINAL · READY",
];

export default function StartupLoader({ avatarSrc, onComplete }: StartupLoaderProps) {
  const [progress, setProgress] = useState(0);
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) {
      setProgress(100);
      setExiting(true);
      const t = window.setTimeout(onComplete, 250);
      return () => window.clearTimeout(t);
    }

    const start = performance.now();
    const duration = 1650;
    let rafId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setExiting(true);
        window.setTimeout(onComplete, 480);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onComplete]);

  const stageIndex =
    progress < 30 ? 0 : progress < 65 ? 1 : progress < 95 ? 2 : 3;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#06111F] px-6 transition-all duration-500 ${
        exiting ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
      }`}
      role="status"
      aria-label="Loading portfolio"
    >
      {/* Background blueprint grid */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35 grid-paper"
      />

      {/* Glowing 3D Orbital Ring + Avatar */}
      <div className="relative flex items-center justify-center w-40 h-40 sm:w-48 sm:h-48">
        <div
          className="absolute inset-0 rounded-full border border-[#5EC8DE]/45 animate-spin"
          style={{ animationDuration: "6s", borderTopColor: "#F2A65A" }}
        />
        <div
          className="absolute inset-3 rounded-full border border-dashed border-[#F2A65A]/45 animate-spin"
          style={{ animationDuration: "9s", animationDirection: "reverse" }}
        />
        <div
          className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 shadow-2xl"
          style={{
            borderColor: "#5EC8DE",
            boxShadow: "0 0 36px rgba(94, 200, 222, 0.35)",
          }}
        >
          <img
            src={avatarSrc}
            alt="Akash Kushwaha 3D Anime Avatar"
            className="w-full h-full object-cover object-top"
          />
        </div>
      </div>

      {/* Telemetry Readout */}
      <div className="relative mt-7 w-full max-w-xs text-center">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-[0.25em] text-[#5EC8DE] mb-2">
          <Sparkles size={12} color="#F2A65A" />
          <span>AKASH KUSHWAHA // 3D</span>
        </div>

        <p className="font-mono text-xs text-[#EAF0F6] tracking-wider min-h-[18px]">
          {bootStages[stageIndex]}
        </p>

        {/* Progress Bar */}
        <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[#132A4A] border border-[#3D6E8F]/40">
          <div
            className="h-full rounded-full transition-[width] duration-75"
            style={{
              width: `${progress}%`,
              background: "linear-gradient(90deg, #5EC8DE, #F2A65A)",
              boxShadow: "0 0 12px rgba(94, 200, 222, 0.7)",
            }}
          />
        </div>

        <div className="mt-2.5 flex items-center justify-between font-mono text-[11px] text-[#8CA0B8]">
          <span>BOOT SEQUENCE</span>
          <span className="text-[#F2A65A] font-semibold">{progress}%</span>
        </div>

        <button
          type="button"
          onClick={() => {
            setExiting(true);
            window.setTimeout(onComplete, 250);
          }}
          className="mt-5 font-mono text-[10px] tracking-widest text-[#8CA0B8] hover:text-[#5EC8DE] transition-colors uppercase"
        >
          [ Skip Intro → ]
        </button>
      </div>
    </div>
  );
}
