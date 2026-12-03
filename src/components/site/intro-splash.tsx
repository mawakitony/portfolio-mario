"use client";

import { AnimatePresence, m, useReducedMotion } from "motion/react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import mark from "@/app/icon.png";

const INTRO_MS = 2000;
const STORAGE_KEY = "mardigital-intro-v1";

export function IntroSplash({
  name,
  logoUrl = null,
}: {
  name: string;
  logoUrl?: string | null;
}) {
  const t = useTranslations("chrome");
  const reduce = useReducedMotion();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (reduce) {
      setVisible(false);
      return;
    }
    try {
      if (sessionStorage.getItem(STORAGE_KEY)) {
        setVisible(false);
        return;
      }
    } catch {
      /* private mode */
    }

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => {
      try {
        sessionStorage.setItem(STORAGE_KEY, "1");
      } catch {
        /* ignore */
      }
      setVisible(false);
    }, INTRO_MS);

    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
  }, [reduce]);

  useEffect(() => {
    if (visible) return;
    document.body.style.overflow = "";
  }, [visible]);

  const src = logoUrl || mark;

  return (
    <AnimatePresence>
      {visible ? (
        <m.div
          key="intro"
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-hidden bg-[var(--brand-night)]"
          role="status"
          aria-live="polite"
          aria-label={t("intro")}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] } }}
        >
          <m.div
            className="pointer-events-none absolute inset-0"
            aria-hidden
            initial={{ opacity: 0.35 }}
            animate={{ opacity: [0.35, 0.7, 0.45] }}
            transition={{ duration: 2, ease: "easeInOut" }}
            style={{
              background:
                "radial-gradient(55% 45% at 50% 45%, color-mix(in srgb, var(--brand) 42%, transparent), transparent 70%)",
            }}
          />

          <div className="relative flex flex-col items-center gap-6 px-6">
            <m.div
              className="relative grid size-[7.5rem] place-items-center md:size-36"
              initial={{ opacity: 0, scale: 0.72, filter: "blur(8px)" }}
              animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              <m.span
                className="absolute inset-[-18%] rounded-full border border-brand/40"
                aria-hidden
                initial={{ opacity: 0, scale: 0.85 }}
                animate={{ opacity: [0, 1, 0.35], scale: [0.85, 1.05, 1.18] }}
                transition={{ duration: 1.6, ease: "easeOut", delay: 0.15 }}
              />
              <m.span
                className="absolute inset-[-6%] rounded-[1.6rem] bg-brand/15"
                aria-hidden
                animate={{ rotate: [0, 8, 0] }}
                transition={{ duration: 1.8, ease: "easeInOut" }}
              />
              <Image
                src={src}
                alt=""
                width={160}
                height={160}
                priority
                className="relative z-[1] h-[4.75rem] w-auto object-contain md:h-24"
              />
            </m.div>

            <m.p
              className="font-extrabold tracking-[0.28em] text-sm text-white uppercase md:text-base"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              {name}
            </m.p>

            <m.div
              className="h-px w-16 origin-left bg-brand"
              aria-hidden
              initial={{ scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <m.div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-[var(--brand-night)] to-transparent"
            aria-hidden
            initial={{ opacity: 0.6 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2 }}
          />
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}
