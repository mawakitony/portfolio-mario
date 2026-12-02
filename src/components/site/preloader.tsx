"use client";

import { useEffect, useState } from "react";

const SESSION_KEY = "mardigital-preloader-seen";

export function Preloader({ brand = "MARDIGITAL" }: { brand?: string }) {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (sessionStorage.getItem(SESSION_KEY)) return;
    } catch {
      return;
    }

    setVisible(true);
    const started = performance.now();
    const duration = 1200;
    let frame = 0;

    function tick(now: number) {
      const ratio = Math.min(1, (now - started) / duration);
      setProgress(Math.round(ratio * 100));
      if (ratio < 1) {
        frame = window.requestAnimationFrame(tick);
        return;
      }
      try {
        sessionStorage.setItem(SESSION_KEY, "1");
      } catch {
        /* ignore */
      }
      window.setTimeout(() => setVisible(false), 180);
    }

    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, []);

  if (!visible) return null;

  return (
    <div
      className="fixed inset-0 z-[90] grid place-items-center bg-background text-foreground transition-opacity duration-200"
      style={{ opacity: progress >= 100 ? 0 : 1 }}
      aria-hidden
    >
      <div className="grid gap-6 text-center">
        <p className="font-display text-4xl tracking-tight md:text-6xl">{brand}</p>
        <div className="mx-auto h-px w-40 overflow-hidden bg-border">
          <div className="h-full bg-brand transition-[width] duration-100" style={{ width: `${progress}%` }} />
        </div>
        <p className="text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase">{progress}</p>
      </div>
    </div>
  );
}
