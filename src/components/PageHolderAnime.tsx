import React, { useState } from "react";

interface PageHolderAnimeProps {
  src: string;
  side: "left" | "right";
  tag: string;
  caption: string;
  theme?: "dark" | "light";
}

export default function PageHolderAnime({
  src,
  side,
  tag,
  caption,
  theme = "dark",
}: PageHolderAnimeProps) {
  const [nudge, setNudge] = useState(false);
  const isLeft = side === "left";
  const isLight = theme === "light";

  // Softly fade only the bottom shirt cut so his face & gripping fingers stay 100% crisp
  const bottomFeather = "linear-gradient(to bottom, #000 0%, #000 84%, transparent 100%)";

  return (
    <div
      className="hidden xl:block pointer-events-auto z-20 select-none absolute top-10"
      style={
        isLeft
          ? { right: "calc(100% - 24px)" }
          : { left: "calc(100% - 24px)" }
      }
    >
      <button
        type="button"
        onClick={() => {
          setNudge(true);
          window.setTimeout(() => setNudge(false), 500);
        }}
        data-cursor="companion"
        aria-label={`Akash 3D character holding ${tag} section`}
        className={`group relative block focus:outline-none transition-transform duration-300 ${
          nudge ? "scale-105" : "scale-100"
        } ${isLeft ? "hover:-translate-x-1" : "hover:translate-x-1"}`}
      >
        {/* Hover Speech Bubble */}
        <div
          className={`pointer-events-none absolute -top-14 w-48 rounded-sm border px-3 py-1.5 text-left backdrop-blur-xl shadow-xl opacity-0 translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0 ${
            isLeft ? "left-0" : "right-0"
          }`}
          style={{
            backgroundColor: isLight ? "rgba(255, 255, 255, 0.95)" : "rgba(10, 26, 46, 0.95)",
            borderColor: isLeft
              ? isLight
                ? "rgba(2, 132, 199, 0.55)"
                : "rgba(94, 200, 222, 0.65)"
              : isLight
              ? "rgba(217, 119, 6, 0.55)"
              : "rgba(242, 166, 90, 0.65)",
          }}
        >
          <p
            className="font-mono text-[9px] tracking-widest"
            style={{
              color: isLeft ? (isLight ? "#0284C7" : "#5EC8DE") : isLight ? "#D97706" : "#F2A65A",
            }}
          >
            {tag}
          </p>
          <p
            className="text-[11px] leading-snug mt-0.5"
            style={{ color: isLight ? "#0F172A" : "#EAF0F6" }}
          >
            {caption}
          </p>
        </div>

        {/* True Transparent Cutout: Body sits outside card, ONLY fingers grip the card border */}
        <div className="w-[118px] 2xl:w-[132px]">
          <img
            src={src}
            alt={`Akash holding ${tag}`}
            draggable={false}
            className="w-full h-auto object-contain transition-transform duration-500 group-hover:scale-[1.03]"
            style={{
              WebkitMaskImage: bottomFeather,
              maskImage: bottomFeather,
              filter: "drop-shadow(0 12px 20px rgba(0, 0, 0, 0.55))",
            }}
          />
        </div>
      </button>
    </div>
  );
}

/* Clean Non-Overlapping Transparent Cutout Strip for Mobile / Tablet / Laptop (< xl) */
export function PageHolderMobileBadge({
  src,
  side,
  tag,
  caption,
  theme = "dark",
}: PageHolderAnimeProps) {
  const isLeft = side === "left";
  const isLight = theme === "light";
  const bottomFeather = "linear-gradient(to bottom, #000 0%, #000 84%, transparent 100%)";

  return (
    <div
      className={`xl:hidden flex items-end gap-3 mb-3 ${
        isLeft ? "flex-row" : "flex-row-reverse text-right"
      }`}
    >
      <div className="shrink-0 w-20 sm:w-24">
        <img
          src={src}
          alt={`Akash ${tag}`}
          draggable={false}
          className="w-full h-auto object-contain"
          style={{
            WebkitMaskImage: bottomFeather,
            maskImage: bottomFeather,
            filter: "drop-shadow(0 10px 18px rgba(0, 0, 0, 0.5))",
          }}
        />
      </div>
      <div
        className="mb-2 px-3 py-2 rounded-sm border backdrop-blur-md"
        style={{
          backgroundColor: isLight ? "rgba(255, 255, 255, 0.88)" : "rgba(10, 26, 46, 0.82)",
          borderColor: isLeft
            ? isLight
              ? "rgba(2, 132, 199, 0.45)"
              : "rgba(94, 200, 222, 0.45)"
            : isLight
            ? "rgba(217, 119, 6, 0.45)"
            : "rgba(242, 166, 90, 0.45)",
        }}
      >
        <p
          className="font-mono text-[9px] tracking-widest"
          style={{
            color: isLeft ? (isLight ? "#0284C7" : "#5EC8DE") : isLight ? "#D97706" : "#F2A65A",
          }}
        >
          {tag}
        </p>
        <p className="text-xs mt-0.5" style={{ color: isLight ? "#0F172A" : "#EAF0F6" }}>
          {caption}
        </p>
      </div>
    </div>
  );
}
