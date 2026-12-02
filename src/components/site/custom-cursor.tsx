"use client";

import { useEffect, useState } from "react";

export function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [hovering, setHovering] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pointerQuery = window.matchMedia("(pointer: fine)");

    function syncEnabled() {
      setEnabled(!motionQuery.matches && pointerQuery.matches);
    }

    syncEnabled();
    motionQuery.addEventListener("change", syncEnabled);
    pointerQuery.addEventListener("change", syncEnabled);
    return () => {
      motionQuery.removeEventListener("change", syncEnabled);
      pointerQuery.removeEventListener("change", syncEnabled);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;

    function onMove(event: MouseEvent) {
      setPosition({ x: event.clientX, y: event.clientY });
      setVisible(true);
    }

    function onLeave() {
      setVisible(false);
    }

    function onOver(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      setHovering(Boolean(target.closest("a, button, [role='button'], input, textarea, label, summary")));
    }

    window.addEventListener("mousemove", onMove, { passive: true });
    window.addEventListener("mouseover", onOver, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    document.documentElement.classList.add("has-custom-cursor");

    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseover", onOver);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      document.documentElement.classList.remove("has-custom-cursor");
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div
      className="pointer-events-none fixed top-0 left-0 z-[80] mix-blend-difference"
      style={{
        transform: `translate3d(${position.x}px, ${position.y}px, 0)`,
        opacity: visible ? 1 : 0,
      }}
      aria-hidden
    >
      <span
        className="absolute block size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white transition-transform duration-150"
        style={{ transform: `translate(-50%, -50%) scale(${hovering ? 0.5 : 1})` }}
      />
      <span
        className="absolute block size-8 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/70 transition-[width,height,opacity] duration-200"
        style={{
          width: hovering ? 44 : 32,
          height: hovering ? 44 : 32,
          opacity: hovering ? 0.9 : 0.55,
          transform: "translate(-50%, -50%)",
        }}
      />
    </div>
  );
}
