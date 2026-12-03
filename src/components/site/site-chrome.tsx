"use client";

import { ArrowUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import { SectionLink } from "@/components/site/section-link";

export function SiteChrome() {
  const t = useTranslations("chrome");
  const [progress, setProgress] = useState(0);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    function onScroll() {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(height > 0 ? Math.min(1, window.scrollY / height) : 0);
      setShowTop(window.scrollY > window.innerHeight * 0.85);
    }
    const frame = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <>
      <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5" aria-hidden>
        <div className="h-full origin-left bg-brand" style={{ transform: `scaleX(${progress})` }} />
      </div>
      {showTop ? (
        <SectionLink
          id="accueil"
          className="fixed right-4 bottom-[calc(5.25rem+env(safe-area-inset-bottom))] z-40 grid size-11 place-items-center rounded-full bg-brand text-brand-foreground shadow-[0_0_18px_color-mix(in_srgb,var(--brand)_35%,transparent)] transition duration-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-[0_0_24px_color-mix(in_srgb,var(--brand)_55%,transparent)] md:right-6 md:bottom-6"
        >
          <ArrowUp className="size-5" aria-hidden />
          <span className="sr-only">{t("backToTop")}</span>
        </SectionLink>
      ) : null}
    </>
  );
}
