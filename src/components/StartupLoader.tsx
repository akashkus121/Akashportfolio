import React, { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";

interface StartupLoaderProps {
  avatarSrc: string;
  onComplete: () => void;
  theme?: "dark" | "light";
}

const bootStages = [
  "INITIALIZING 3D WEBGL ENGINE",
  "LOADING 3D ASSETS & PROJECTS",
  "SYNCING LIVE TELEMETRY",
  "SYSTEMS NOMINAL · READY",
];

export default function StartupLoader({ avatarSrc, onComplete, theme = "dark" }: StartupLoaderProps) {
  const isLight = theme === "light";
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
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center px-6 transition-all duration-500 ${
        isLight ? "bg-[#F3F7FC]" : "bg-[#06111F]"
      } ${
        exiting ? "opacity-0 scale-105 pointer-events-none" : "opacity-100 scale-100"
      }`}
      role="status"
      aria-label="Loading portfolio"
    >
      {/* Background blueprint grid */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 opacity-45 ${
          isLight ? "grid-paper-light" : "grid-paper"
        }`}
      />

      {/* Glowing 3D Orbital Ring + Avatar */}
      <div className="relative flex items-center justify-center w-40 h-40 sm:w-48 sm:h-48">
        <div
          className="absolute inset-0 rounded-full border animate-spin"
          style={{
            animationDuration: "6s",
            borderColor: isLight ? "rgba(2,132,199,0.4)" : "rgba(94,200,222,0.45)",
            borderTopColor: isLight ? "#D97706" : "#F2A65A",
          }}
        />
        <div
          className="absolute inset-3 rounded-full border border-dashed animate-spin"
          style={{
            animationDuration: "9s",
            animationDirection: "reverse",
            borderColor: isLight ? "rgba(217,119,6,0.45)" : "rgba(242,166,90,0.45)",
          }}
        />
        <div
          className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-full overflow-hidden border-2 shadow-2xl"
          style={{
            borderColor: isLight ? "#0284C7" : "#5EC8DE",
            boxShadow: isLight
              ? "0 0 36px rgba(2, 132, 199, 0.25)"
              : "0 0 36px rgba(94, 200, 222, 0.35)",
          }}
        >
          <img
            src={avatarSrc}
            alt="Akash Kushwaha"
            className="w-full h-full object-cover object-top"
          />
        </div>
      </div>

      {/* Telemetry Readout */}
      <div className="relative mt-7 w-full max-w-xs text-center">
        <div
          className="inline-flex items-center gap-1.5 text-[11px] font-mono tracking-[0.25em] mb-2"
          style={{ color: isLight ? "#0284C7" : "#5EC8DE" }}
        >
          <Sparkles size={12} color={isLight ? "#D97706" : "#F2A65A"} />
          <span>AKASH KUSHWAHA // 3D</span>
        </div>

        <p
          className="font-mono text-xs tracking-wider min-h-[18px]"
          style={{ color: isLight ? "#0F172A" : "#EAF0F6" }}
        >
          {bootStages[stageIndex]}
        </p>

        {/* Progress Bar */}
        <div
          className="mt-4 h-1.5 w-full overflow-hidden rounded-full border"
          style={{
            backgroundColor: isLight ? "#E2E8F0" : "#132A4A",
            borderColor: isLight ? "rgba(148,163,184,0.5)" : "rgba(61,110,143,0.4)",
          }}
        >
          <div
            className="h-full rounded-full transition-[width] duration-75"
            style={{
              width: `${progress}%`,
              background: isLight
                ? "linear-gradient(90deg, #0284C7, #D97706)"
                : "linear-gradient(90deg, #5EC8DE, #F2A65A)",
            }}
          />
        </div>

        <div
          className="mt-2.5 flex items-center justify-between font-mono text-[11px]"
          style={{ color: isLight ? "#475569" : "#8CA0B8" }}
        >
          <span>BOOT SEQUENCE</span>
          <span style={{ color: isLight ? "#D97706" : "#F2A65A" }} className="font-semibold">
            {progress}%
          </span>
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
