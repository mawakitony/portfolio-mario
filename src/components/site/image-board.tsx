"use client";

import { ArrowRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { LikeButton } from "@/components/site/like-button";
import { MotionReveal } from "@/components/site/motion/motion-reveal";
import { RevealOnScroll } from "@/components/site/motion/reveal-on-scroll";
import { Link } from "@/i18n/navigation";
import { getLikeStates } from "@/lib/likes/actions";
import type { ImageCard } from "@/lib/portfolio/image-cards";
import { cn } from "@/lib/utils";

const previewCount = 6;

export type { ImageCard };

export function ImageBoard({
  cards,
  unavailable,
  preview = false,
}: {
  cards: ImageCard[];
  unavailable: boolean;
  preview?: boolean;
}) {
  const t = useTranslations("gallery");
  const reduce = useReducedMotion();
  const [likes, setLikes] = useState<Record<string, { liked: boolean; count: number }>>({});
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [filter, setFilter] = useState("all");
  const touchStart = useRef<number | null>(null);

  const filters = useMemo(() => {
    const map = new Map<string, string>();
    for (const card of cards) {
      for (const category of card.categories) map.set(category.slug, category.name);
    }
    return [...map.entries()].sort((a, b) => a[1].localeCompare(b[1], "fr"));
  }, [cards]);

  const filtered = useMemo(() => {
    if (filter === "all") return cards;
    return cards.filter((card) => card.categories.some((category) => category.slug === filter));
  }, [cards, filter]);

  const visible = preview ? filtered.slice(0, previewCount) : filtered;
  const open = openIndex === null ? null : visible[openIndex] ?? null;
  const ids = cards.map((card) => card.id).join();

  function applyFilter(next: string) {
    setFilter(next);
    setOpenIndex(null);
  }

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenIndex(null);
      if (event.key === "ArrowRight") setOpenIndex((index) => (index === null ? index : Math.min(visible.length - 1, index + 1)));
      if (event.key === "ArrowLeft") setOpenIndex((index) => (index === null ? index : Math.max(0, index - 1)));
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, visible.length]);

  useEffect(() => {
    const projectIds = ids.length > 0 ? ids.split(",") : [];
    if (projectIds.length === 0) return;
    let cancelled = false;
    getLikeStates(projectIds).then((result) => {
      if (!cancelled && result.ok) setLikes(result.states);
    });
    return () => {
      cancelled = true;
    };
  }, [ids]);

  if (unavailable) {
    return <Empty title={t("unavailable")} body="" />;
  }
  if (cards.length === 0) {
    return <Empty title={t("unavailable")} body="" />;
  }

  return (
    <div>
      {!preview && filters.length > 0 ? (
        <div className="mb-8 flex flex-wrap gap-2" role="tablist" aria-label="Filters">
          <FilterChip active={filter === "all"} onClick={() => applyFilter("all")}>
            {t("all")}
          </FilterChip>
          {filters.map(([slug, name]) => (
            <FilterChip key={slug} active={filter === slug} onClick={() => applyFilter(slug)}>
              {name}
            </FilterChip>
          ))}
        </div>
      ) : null}

      <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        <AnimatePresence mode="popLayout">
          {visible.map((card, index) => {
            const state = likes[card.id];
            return (
              <RevealOnScroll
                key={card.id}
                variant="staggerScale"
                className="mb-4 break-inside-avoid"
                delay={(index % 4) * 80}
              >
                <motion.article
                  layout={!reduce}
                  initial={reduce ? false : { opacity: 0, y: 16, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={reduce ? undefined : { opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35 }}
                  className="group relative overflow-hidden rounded-[1.35rem] border border-border bg-card shadow-[var(--shadow-card)]"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (card.src) setOpenIndex(index);
                    }}
                    className="relative block w-full text-left"
                  >
                    {card.src ? (
                      <MotionReveal variant="zoomOut" delay={(index % 4) * 0.06} className="relative aspect-[4/5] w-full">
                        <Image
                          src={card.src}
                          alt={card.alt}
                          fill
                          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                          className="object-cover transition-transform duration-700 motion-safe:group-hover:scale-[1.04]"
                        />
                      </MotionReveal>
                    ) : (
                      <span className="block aspect-[4/5] bg-card" />
                    )}
                    <span className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/10" />
                    <span className="absolute top-4 left-4 text-xs font-medium text-white">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className="absolute inset-x-0 bottom-0 translate-y-1 p-5 transition duration-300 motion-safe:group-hover:translate-y-0">
                      <span className="block text-lg font-medium text-white drop-shadow-sm">{card.title}</span>
                      {card.excerpt ? (
                        <span className="mt-1 line-clamp-2 block text-sm text-white/90">{card.excerpt}</span>
                      ) : null}
                    </span>
                    <span className="sr-only">{card.src ? t("enlarge", { title: card.title }) : card.title}</span>
                  </button>
                  <div className="absolute top-3 right-3 z-10">
                    <LikeButton
                      projectId={card.id}
                      count={state?.count ?? card.likeCount}
                      liked={state?.liked ?? false}
                      overlay
                    />
                  </div>
                </motion.article>
              </RevealOnScroll>
            );
          })}
        </AnimatePresence>
      </div>

      {preview ? (
        <div className="mt-10 flex justify-center">
          <Link
            href="/galerie"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-transform duration-300 motion-safe:hover:scale-[1.03]"
          >
            {t("seeMore")}
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>
      ) : null}

      {open?.src && typeof document !== "undefined"
        ? createPortal(
            <div
              className="lightbox-in fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 md:p-8"
              onClick={() => setOpenIndex(null)}
              onTouchStart={(event) => {
                touchStart.current = event.changedTouches[0]?.clientX ?? null;
              }}
              onTouchEnd={(event) => {
                const start = touchStart.current;
                const end = event.changedTouches[0]?.clientX;
                touchStart.current = null;
                if (start == null || end == null || openIndex == null) return;
                const delta = end - start;
                if (Math.abs(delta) < 48) return;
                if (delta < 0) setOpenIndex(Math.min(visible.length - 1, openIndex + 1));
                else setOpenIndex(Math.max(0, openIndex - 1));
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label={open.title}
                className="relative flex w-full max-w-5xl flex-col items-center"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(null)}
                  className="fixed top-4 right-4 grid size-10 place-items-center rounded-full border border-white/20 bg-black/70 text-white"
                >
                  <X className="size-4" aria-hidden />
                  <span className="sr-only">{t("close")}</span>
                </button>
                {openIndex !== null && openIndex > 0 ? (
                  <button
                    type="button"
                    onClick={() => setOpenIndex(openIndex - 1)}
                    className="fixed top-1/2 left-4 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/70 text-white"
                  >
                    <ChevronLeft className="size-4" aria-hidden />
                    <span className="sr-only">{t("previous")}</span>
                  </button>
                ) : null}
                {openIndex !== null && openIndex < visible.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setOpenIndex(openIndex + 1)}
                    className="fixed top-1/2 right-16 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/70 text-white"
                  >
                    <ChevronRight className="size-4" aria-hidden />
                    <span className="sr-only">{t("next")}</span>
                  </button>
                ) : null}
                <div className="lightbox-frame relative aspect-[4/5] w-full max-h-[75vh] md:aspect-[16/10]">
                  <Image src={open.src} alt={open.alt} fill sizes="90vw" className="object-contain" />
                </div>
                <div className="mt-4 flex w-full max-w-3xl flex-wrap items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-lg font-medium">{open.title}</p>
                    {open.excerpt ? <p className="mt-1 max-w-xl text-sm text-white/70">{open.excerpt}</p> : null}
                    <Link href={`/portfolio/${open.slug}`} className="nav-link mt-2 inline-block text-sm font-medium text-white/80">
                      {open.slug}
                    </Link>
                  </div>
                  <LikeButton
                    projectId={open.id}
                    count={likes[open.id]?.count ?? open.likeCount}
                    liked={likes[open.id]?.liked ?? false}
                    overlay
                  />
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

function FilterChip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        "rounded-full border px-3 py-1.5 text-xs font-medium tracking-[0.14em] uppercase transition",
        active ? "border-brand bg-brand text-brand-foreground" : "border-border text-muted-foreground hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card px-6 py-10 text-center">
      <p className="font-extrabold tracking-tight text-2xl">{title}</p>
      {body ? <p className="mt-2 text-sm text-muted-foreground">{body}</p> : null}
    </div>
  );
}
