import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Move,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  X,
} from "lucide-react";

export interface ProjectSlide {
  src: string;
  label: string;
  caption: string;
}

interface MovingProjectGalleryProps {
  projectName: string;
  slides: ProjectSlide[];
  accentColor?: string;
  amberColor?: string;
  theme?: "dark" | "light";
}

export default function MovingProjectGallery({
  projectName,
  slides,
  accentColor = "#5EC8DE",
  amberColor = "#F2A65A",
  theme = "dark",
}: MovingProjectGalleryProps) {
  const isLight = theme === "light";
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [dragOffset, setDragOffset] = useState(0);
  const [isDraggingSlide, setIsDraggingSlide] = useState(false);

  // Lightbox Pan & Zoom state
  const [inspectorOpen, setInspectorOpen] = useState(false);
  const [zoom, setZoom] = useState(1.15);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanningModal, setIsPanningModal] = useState(false);

  const swipeStartX = useRef<number | null>(null);
  const panStartRef = useRef<{ x: number; y: number; origX: number; origY: number } | null>(null);

  useEffect(() => {
    if (!isPlaying || inspectorOpen || slides.length <= 1) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length);
    }, 4200);
    return () => window.clearInterval(timer);
  }, [isPlaying, inspectorOpen, slides.length]);

  useEffect(() => {
    if (!inspectorOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setInspectorOpen(false);
      if (e.key === "ArrowRight") goToSlide((activeIndex + 1) % slides.length);
      if (e.key === "ArrowLeft") goToSlide((activeIndex - 1 + slides.length) % slides.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [inspectorOpen, activeIndex, slides.length]);

  const goToSlide = (idx: number) => {
    setActiveIndex(idx);
    setPan({ x: 0, y: 0 });
  };

  // Horizontal drag-to-pan between slides on the card viewport
  const onStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    swipeStartX.current = e.clientX;
    setIsDraggingSlide(true);
  };

  const onStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartX.current === null) return;
    const delta = e.clientX - swipeStartX.current;
    setDragOffset(Math.max(-90, Math.min(90, delta)));
  };

  const onStagePointerUp = () => {
    if (swipeStartX.current === null) return;
    if (dragOffset < -42) {
      goToSlide((activeIndex + 1) % slides.length);
    } else if (dragOffset > 42) {
      goToSlide((activeIndex - 1 + slides.length) % slides.length);
    }
    swipeStartX.current = null;
    setDragOffset(0);
    setIsDraggingSlide(false);
  };

  // Modal pan & zoom handlers
  const openInspector = () => {
    setZoom(1.2);
    setPan({ x: 0, y: 0 });
    setInspectorOpen(true);
  };

  const onModalPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsPanningModal(true);
    panStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      origX: pan.x,
      origY: pan.y,
    };
  };

  const onModalPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPanningModal || !panStartRef.current) return;
    const dx = e.clientX - panStartRef.current.x;
    const dy = e.clientY - panStartRef.current.y;
    const bound = 280 * zoom;
    setPan({
      x: Math.max(-bound, Math.min(bound, panStartRef.current.origX + dx)),
      y: Math.max(-bound, Math.min(bound, panStartRef.current.origY + dy)),
    });
  };

  const onModalPointerUp = () => {
    setIsPanningModal(false);
    panStartRef.current = null;
  };

  const activeSlide = slides[activeIndex] ?? slides[0];

  return (
    <>
      <div className="mt-5 mb-5">
        {/* Main Moving 3D Viewport */}
        <div
          data-cursor="pan"
          onPointerDown={onStagePointerDown}
          onPointerMove={onStagePointerMove}
          onPointerUp={onStagePointerUp}
          onPointerLeave={onStagePointerUp}
          className="group relative aspect-video w-full overflow-hidden rounded-sm border select-none touch-pan-y cursor-grab active:cursor-grabbing"
          style={{
            borderColor: `${accentColor}44`,
            backgroundColor: "#071323",
          }}
        >
          {/* Animated Moving Slides */}
          {slides.map((slide, idx) => {
            const isActive = idx === activeIndex;
            const offsetPercent = (idx - activeIndex) * 100;
            return (
              <div
                key={slide.label}
                className="absolute inset-0 transition-all duration-700 ease-out"
                style={{
                  transform: `translateX(calc(${offsetPercent}% + ${isActive ? dragOffset : 0}px)) scale(${isActive ? 1 : 0.94})`,
                  opacity: isActive ? 1 : 0.25,
                  pointerEvents: isActive ? "auto" : "none",
                }}
              >
                <img
                  src={slide.src}
                  alt={`${projectName} — ${slide.label}`}
                  draggable={false}
                  className={`h-full w-full object-cover ${
                    isPlaying && isActive && !isDraggingSlide
                      ? idx % 2 === 0
                        ? "animate-kenburns-a"
                        : "animate-kenburns-b"
                      : ""
                  }`}
                />
              </div>
            );
          })}

          {/* Subtle blueprint vignette & top HUD */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(10,26,46,0.55) 0%, transparent 28%, transparent 65%, rgba(10,26,46,0.88) 100%)",
            }}
          />

          {/* Top Bar HUD */}
          <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2 z-10">
            <span
              className="inline-flex items-center gap-1.5 px-2 py-1 rounded-sm text-[10px] font-mono tracking-wider backdrop-blur-md border"
              style={{
                backgroundColor: "rgba(10,26,46,0.75)",
                borderColor: `${accentColor}45`,
                color: accentColor,
              }}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${isPlaying ? "animate-pulse" : ""}`}
                style={{ backgroundColor: isPlaying ? amberColor : "#8CA0B8" }}
              />
              {String(activeIndex + 1).padStart(2, "0")}/{String(slides.length).padStart(2, "0")} ·{" "}
              {activeSlide.label}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsPlaying((v) => !v)}
                aria-label={isPlaying ? "Pause moving preview" : "Play moving preview"}
                className="p-1.5 rounded-sm border backdrop-blur-md transition-colors hover:bg-white/10"
                style={{
                  backgroundColor: "rgba(10,26,46,0.75)",
                  borderColor: `${accentColor}45`,
                  color: "#EAF0F6",
                }}
              >
                {isPlaying ? <Pause size={13} /> : <Play size={13} />}
              </button>
              <button
                type="button"
                onClick={openInspector}
                aria-label={`Pan and zoom ${projectName} preview`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-sm border backdrop-blur-md text-[10px] font-mono tracking-wider transition-colors hover:bg-white/10"
                style={{
                  backgroundColor: "rgba(10,26,46,0.75)",
                  borderColor: `${amberColor}70`,
                  color: amberColor,
                }}
              >
                <Maximize2 size={11} />
                <span className="hidden sm:inline">PAN IT</span>
              </button>
            </div>
          </div>

          {/* Left / Right Nav Arrows */}
          {slides.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => goToSlide((activeIndex - 1 + slides.length) % slides.length)}
                aria-label="Previous project frame"
                className="absolute left-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full border backdrop-blur-md opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity hover:bg-white/15"
                style={{
                  backgroundColor: "rgba(10,26,46,0.75)",
                  borderColor: `${accentColor}50`,
                  color: "#EAF0F6",
                }}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                onClick={() => goToSlide((activeIndex + 1) % slides.length)}
                aria-label="Next project frame"
                className="absolute right-2 top-1/2 -translate-y-1/2 z-10 p-1.5 rounded-full border backdrop-blur-md opacity-80 md:opacity-0 md:group-hover:opacity-100 transition-opacity hover:bg-white/15"
                style={{
                  backgroundColor: "rgba(10,26,46,0.75)",
                  borderColor: `${accentColor}50`,
                  color: "#EAF0F6",
                }}
              >
                <ChevronRight size={16} />
              </button>
            </>
          )}

          {/* Bottom Caption & Progress Dots */}
          <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-end justify-between gap-3 z-10 pointer-events-none">
            <p className="text-[11px] font-mono text-[#EAF0F6]/90 truncate">
              {activeSlide.caption}
            </p>
            <div className="flex items-center gap-1.5 pointer-events-auto shrink-0">
              {slides.map((s, idx) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => goToSlide(idx)}
                  aria-label={`View ${s.label}`}
                  className="h-1.5 rounded-full transition-all"
                  style={{
                    width: idx === activeIndex ? "20px" : "6px",
                    backgroundColor: idx === activeIndex ? amberColor : "rgba(234,240,246,0.35)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Continuously Moving Filmstrip Marquee */}
        <div
          className="relative mt-2.5 overflow-hidden rounded-sm border py-1.5"
          style={{
            borderColor: `${accentColor}35`,
            backgroundColor: isLight ? "rgba(241, 245, 249, 0.9)" : "rgba(7,19,35,0.65)",
          }}
        >
          <div className={`flex gap-2 w-max ${isPlaying ? "animate-marquee-strip" : ""} hover:[animation-play-state:paused]`}>
            {[...slides, ...slides].map((slide, idx) => {
              const realIdx = idx % slides.length;
              const isCurrent = realIdx === activeIndex;
              return (
                <button
                  key={`${slide.label}-${idx}`}
                  type="button"
                  onClick={() => goToSlide(realIdx)}
                  className="relative flex items-center gap-2 px-1.5 py-1 rounded-sm border transition-all shrink-0"
                  style={{
                    borderColor: isCurrent ? amberColor : `${accentColor}38`,
                    backgroundColor: isCurrent
                      ? isLight
                        ? "rgba(217,119,6,0.14)"
                        : "rgba(242,166,90,0.12)"
                      : isLight
                      ? "rgba(255,255,255,0.9)"
                      : "rgba(15,36,64,0.65)",
                  }}
                >
                  <img
                    src={slide.src}
                    alt={slide.label}
                    className="h-9 w-16 object-cover rounded-[2px]"
                  />
                  <span
                    className="text-[10px] font-mono pr-1 whitespace-nowrap"
                    style={{ color: isCurrent ? amberColor : isLight ? "#475569" : "#8CA0B8" }}
                  >
                    {slide.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Interactive Pan & Zoom Lightbox Modal */}
      {inspectorOpen && (
        <div
          className={`fixed inset-0 z-50 flex flex-col backdrop-blur-lg ${
            isLight ? "bg-[#F3F7FC]/95" : "bg-[#06111F]/95"
          }`}
          role="dialog"
          aria-modal="true"
          aria-label={`${projectName} interactive pan and zoom viewer`}
        >
          {/* Top Modal Toolbar */}
          <div
            className="flex flex-wrap items-center justify-between gap-3 px-4 md:px-8 py-3 border-b"
            style={{ borderColor: `${accentColor}33` }}
          >
            <div>
              <p className="text-[11px] font-mono tracking-widest" style={{ color: amberColor }}>
                INTERACTIVE PAN &amp; ZOOM INSPECTOR
              </p>
              <h4
                className="text-sm md:text-base font-semibold"
                style={{ color: isLight ? "#0F172A" : "#EAF0F6" }}
              >
                {projectName} — {activeSlide.label}
              </h4>
            </div>

            <div className="flex items-center gap-2">
              <span
                className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-mono mr-2"
                style={{ color: isLight ? "#475569" : "#8CA0B8" }}
              >
                <Move size={13} color={accentColor} /> Drag image to pan
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                aria-label="Zoom out"
                className="p-2 rounded-sm border transition-colors"
                style={{
                  borderColor: `${accentColor}50`,
                  color: isLight ? "#0F172A" : "#EAF0F6",
                }}
              >
                <ZoomOut size={16} />
              </button>
              <span className="text-xs font-mono min-w-[46px] text-center" style={{ color: accentColor }}>
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(3, Number((z + 0.25).toFixed(2))))}
                aria-label="Zoom in"
                className="p-2 rounded-sm border transition-colors"
                style={{
                  borderColor: `${accentColor}50`,
                  color: isLight ? "#0F172A" : "#EAF0F6",
                }}
              >
                <ZoomIn size={16} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoom(1.15);
                  setPan({ x: 0, y: 0 });
                }}
                aria-label="Reset pan and zoom"
                className="p-2 rounded-sm border transition-colors"
                style={{
                  borderColor: `${accentColor}50`,
                  color: isLight ? "#0F172A" : "#EAF0F6",
                }}
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                onClick={() => setInspectorOpen(false)}
                aria-label="Close inspector"
                className="p-2 rounded-sm border"
                style={{ borderColor: `${amberColor}80`, color: amberColor }}
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Pannable Canvas */}
          <div
            onPointerDown={onModalPointerDown}
            onPointerMove={onModalPointerMove}
            onPointerUp={onModalPointerUp}
            onPointerLeave={onModalPointerUp}
            onWheel={(e) => {
              e.preventDefault();
              setZoom((z) =>
                Math.max(1, Math.min(3, Number((z - e.deltaY * 0.001).toFixed(2))))
              );
            }}
            className="relative flex-1 overflow-hidden flex items-center justify-center cursor-grab active:cursor-grabbing touch-none select-none p-4"
          >
            <img
              src={activeSlide.src}
              alt={`${projectName} — ${activeSlide.label}`}
              draggable={false}
              className="max-h-[75vh] max-w-[92vw] rounded-sm border shadow-2xl transition-transform duration-75"
              style={{
                borderColor: `${accentColor}66`,
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
              }}
            />
          </div>

          {/* Frame Selector Strip */}
          <div
            className="flex items-center justify-center gap-3 px-4 py-3 border-t overflow-x-auto"
            style={{ borderColor: `${accentColor}33` }}
          >
            {slides.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                onClick={() => goToSlide(idx)}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-sm border text-xs font-mono shrink-0 transition-colors"
                style={{
                  borderColor: idx === activeIndex ? amberColor : `${accentColor}40`,
                  backgroundColor:
                    idx === activeIndex
                      ? isLight
                        ? "rgba(217,119,6,0.14)"
                        : "rgba(242,166,90,0.14)"
                      : isLight
                      ? "rgba(255,255,255,0.9)"
                      : "rgba(15,36,64,0.8)",
                  color: idx === activeIndex ? amberColor : isLight ? "#0F172A" : "#EAF0F6",
                }}
              >
                <img src={s.src} alt={s.label} className="h-7 w-12 object-cover rounded-[2px]" />
                <span>{s.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  );
}
