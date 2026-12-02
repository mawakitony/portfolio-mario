"use client";

import { Menu, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";
import { BrandLogo } from "@/components/site/brand-logo";
import { LocaleSwitcher } from "@/components/site/locale-switcher";
import { MotionReveal } from "@/components/site/motion/motion-reveal";
import { SectionLink } from "@/components/site/section-link";
import { siteSectionIds, siteSectionMessageKeys } from "@/components/site/sections";
import { ThemeToggle } from "@/components/site/theme-toggle";
import { usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

export function SiteHeader({
  name,
  logoUrl,
  logoLightUrl = null,
  logoDarkUrl = null,
}: {
  name: string;
  /** @deprecated Prefer logoDarkUrl / logoLightUrl */
  logoUrl?: string | null;
  logoLightUrl?: string | null;
  logoDarkUrl?: string | null;
}) {
  const darkLogo = logoDarkUrl ?? logoUrl ?? null;
  const lightLogo = logoLightUrl ?? null;
  const pathname = usePathname();
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("accueil");
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const panelId = useId();
  const onHome = pathname === "/";

  useEffect(() => {
    let lastY = window.scrollY;
    function onScroll() {
      const y = window.scrollY;
      setScrolled(y > 12);
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (open || reduce) {
        setHidden(false);
      } else if (y > 96 && y > lastY + 4) {
        setHidden(true);
      } else if (y < lastY - 4 || y < 24) {
        setHidden(false);
      }
      lastY = y;
    }
    const frame = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  useEffect(() => {
    if (!onHome) return;
    const nodes = siteSectionIds
      .map((section) => document.getElementById(section))
      .filter((node): node is HTMLElement => Boolean(node));
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible?.target.id) setActive(visible.target.id);
      },
      { rootMargin: "-30% 0px -55% 0px", threshold: [0.15, 0.35] },
    );
    for (const node of nodes) observer.observe(node);
    return () => observer.disconnect();
  }, [onHome]);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function closeMenu() {
    setOpen(false);
  }

  return (
    <MotionReveal
      as="header"
      variant="pageLoad"
      onScroll={false}
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b transition-[transform,colors,background-color] duration-300",
        hidden && !open ? "-translate-y-full" : "translate-y-0",
        open || scrolled
          ? "border-border bg-background/92 backdrop-blur-md"
          : "border-transparent bg-background/80 md:bg-transparent",
      )}
    >
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-3 px-4 md:px-10">
        <SectionLink
          id="accueil"
          onNavigate={closeMenu}
          className="min-w-0 truncate text-sm font-medium tracking-[0.18em] text-foreground uppercase"
        >
          <BrandLogo name={name} logoLightUrl={lightLogo} logoDarkUrl={darkLogo} />
        </SectionLink>
        <nav aria-label={t("main")} className="hidden items-center gap-4 lg:flex">
          {siteSectionIds.map((section, index) => (
            <MotionReveal key={section} as="span" variant="staggerDropDown" onScroll={false} delay={0.15 + index * 0.09}>
              <SectionLink
                id={section}
                current={onHome && active === section}
                className={cn(
                  "nav-link text-sm font-medium text-muted-foreground hover:text-foreground",
                  onHome && active === section && "text-foreground",
                )}
              >
                {t(siteSectionMessageKeys[section])}
              </SectionLink>
            </MotionReveal>
          ))}
          <LocaleSwitcher />
          <ThemeToggle />
          <SectionLink
            id="contact"
            className="rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
          >
            {t("collaborate")}
          </SectionLink>
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <LocaleSwitcher />
          <ThemeToggle />
          <button
            type="button"
            className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-border bg-card px-3 text-sm font-medium text-foreground"
            aria-expanded={open}
            aria-controls={panelId}
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X className="size-4" aria-hidden /> : <Menu className="size-4" aria-hidden />}
            {open ? t("close") : t("menu")}
          </button>
        </div>
      </div>
      {open ? (
        <nav
          id={panelId}
          aria-label={t("mobile")}
          className="fixed inset-x-0 top-16 bottom-0 overflow-y-auto border-t border-border bg-background px-4 py-4 shadow-[inset_0_1px_0_color-mix(in_srgb,var(--brand)_18%,transparent)] lg:hidden"
        >
          <ul className="grid">
            {siteSectionIds.map((section, index) => (
              <MotionReveal key={section} as="li" variant="staggerDropDown" onScroll={false} delay={index * 0.08} className="border-b border-border">
                <SectionLink
                  id={section}
                  onNavigate={closeMenu}
                  current={onHome && active === section}
                  className="block py-4 font-extrabold tracking-tight text-[1.75rem] leading-none break-words text-foreground"
                >
                  {t(siteSectionMessageKeys[section])}
                </SectionLink>
              </MotionReveal>
            ))}
          </ul>
        </nav>
      ) : null}
    </MotionReveal>
  );
}
