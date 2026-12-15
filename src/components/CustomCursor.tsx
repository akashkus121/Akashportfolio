import React, { useEffect, useRef, useState } from "react";

type CursorIntent = "default" | "pointer" | "grab" | "text";

export default function CustomCursor({ theme = "dark" }: { theme?: "dark" | "light" }) {
  const isLight = theme === "light";
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [intent, setIntent] = useState<CursorIntent>("default");
  const [badgeLabel, setBadgeLabel] = useState<string>("");

  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const posRef = useRef({ x: -100, y: -100, rx: -100, ry: -100 });

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

    const updateAvailability = () => {
      setEnabled(finePointer.matches && !reducedMotion.matches);
    };
    updateAvailability();

    finePointer.addEventListener?.("change", updateAvailability);
    reducedMotion.addEventListener?.("change", updateAvailability);
    return () => {
      finePointer.removeEventListener?.("change", updateAvailability);
      reducedMotion.removeEventListener?.("change", updateAvailability);
    };
  }, []);

  useEffect(() => {
    if (!enabled) {
      document.documentElement.classList.remove("custom-cursor-active");
      return;
    }

    document.documentElement.classList.add("custom-cursor-active");
    let rafId = 0;

    const onMouseMove = (e: MouseEvent) => {
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      const customCursorAttr = target.closest<HTMLElement>("[data-cursor]");
      if (customCursorAttr) {
        const mode = customCursorAttr.dataset.cursor || "";
        if (mode === "pan") {
          setIntent("grab");
          setBadgeLabel("PAN / DRAG");
          return;
        }
        if (mode === "companion") {
          setIntent("pointer");
          setBadgeLabel("SAY HI!");
          return;
        }
        if (mode === "like") {
          setIntent("pointer");
          setBadgeLabel("LIKE ♥");
          return;
        }
      }

      const interactive = target.closest("a, button, [role='button'], summary, select");
      if (interactive) {
        setIntent("pointer");
        setBadgeLabel(interactive.tagName === "A" ? "OPEN" : "");
        return;
      }

      const grabbable = target.closest(".cursor-grab, .cursor-move, .touch-none");
      if (grabbable) {
        setIntent("grab");
        setBadgeLabel("DRAG 3D");
        return;
      }

      const textTarget = target.closest("input, textarea");
      if (textTarget) {
        setIntent("text");
        setBadgeLabel("");
        return;
      }

      setIntent("default");
      setBadgeLabel("");
    };

    const onMouseDown = () => setPressed(true);
    const onMouseUp = () => setPressed(false);
    const onMouseLeave = () => setVisible(false);
    const onMouseEnter = () => setVisible(true);

    const render = () => {
      const p = posRef.current;
      p.rx += (p.x - p.rx) * 0.2;
      p.ry += (p.y - p.ry) * 0.2;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) translate(-50%, -50%) scale(${
          pressed ? 0.7 : 1
        })`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${p.rx}px, ${p.ry}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(render);
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown);
    window.addEventListener("mouseup", onMouseUp);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("mouseenter", onMouseEnter);
    rafId = window.requestAnimationFrame(render);

    return () => {
      document.documentElement.classList.remove("custom-cursor-active");
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
    };
  }, [enabled, pressed]);

  if (!enabled || !visible) return null;

  const ringSize =
    intent === "grab" ? 48 : intent === "pointer" ? 42 : intent === "text" ? 20 : 32;
  const ringColor =
    intent === "pointer" || intent === "grab"
      ? isLight
        ? "#D97706"
        : "#F2A65A"
      : isLight
      ? "#0284C7"
      : "#5EC8DE";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[120]">
      {/* Lag-damped Outer Blueprint Reticle Ring */}
      <div
        ref={ringRef}
        className="fixed top-0 left-0 flex items-center justify-center rounded-full border transition-[width,height,border-color,background-color] duration-150"
        style={{
          width: ringSize,
          height: ringSize,
          borderColor: ringColor,
          backgroundColor:
            intent === "pointer" || intent === "grab"
              ? "rgba(242, 166, 90, 0.1)"
              : "rgba(94, 200, 222, 0.04)",
          boxShadow: `0 0 18px ${ringColor}40`,
          transform: pressed ? "scale(0.85)" : undefined,
        }}
      >
        {/* Crosshair Ticks */}
        <span
          className="absolute -top-1 left-1/2 -translate-x-1/2 h-1.5 w-[1px]"
          style={{ backgroundColor: ringColor }}
        />
        <span
          className="absolute -bottom-1 left-1/2 -translate-x-1/2 h-1.5 w-[1px]"
          style={{ backgroundColor: ringColor }}
        />
        <span
          className="absolute -left-1 top-1/2 -translate-y-1/2 w-1.5 h-[1px]"
          style={{ backgroundColor: ringColor }}
        />
        <span
          className="absolute -right-1 top-1/2 -translate-y-1/2 w-1.5 h-[1px]"
          style={{ backgroundColor: ringColor }}
        />

        {/* Contextual Action Pill */}
        {badgeLabel && (
          <span
            className="absolute left-full ml-2.5 px-1.5 py-0.5 rounded-sm font-mono text-[9px] tracking-widest whitespace-nowrap border backdrop-blur-md"
            style={{
              backgroundColor: isLight ? "rgba(255, 255, 255, 0.94)" : "rgba(10, 26, 46, 0.9)",
              borderColor: `${ringColor}80`,
              color: ringColor,
            }}
          >
            {badgeLabel}
          </span>
        )}
      </div>

      {/* Zero-lag Center Pointer Core */}
      <div
        ref={dotRef}
        className="fixed top-0 left-0 rounded-full transition-[background-color] duration-150"
        style={{
          width: pressed ? 9 : 6,
          height: pressed ? 9 : 6,
          backgroundColor: intent === "pointer" ? "#5EC8DE" : "#F2A65A",
          boxShadow: "0 0 10px rgba(242, 166, 90, 0.9)",
        }}
      />
    </div>
  );
}
