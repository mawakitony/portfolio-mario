"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, X } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { createPortal } from "react-dom";
import { LikeButton } from "@/components/site/like-button";
import { getConfiguredSocialLinks } from "@/config/site";
import { Link } from "@/i18n/navigation";
import { getLikeStates } from "@/lib/likes/actions";
import type { ImageCard } from "@/lib/portfolio/image-cards";
import { cn } from "@/lib/utils";

const LOOP_MIN = 4;
const STRIP_DURATION_S = 48;

const socialIcons: Record<string, React.ReactNode> = {
  Behance: (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
      <path d="M8.2 11.2c.8-.3 1.4-1 1.4-2 0-1.6-1.2-2.4-3-2.4H3v10.4h3.8c2 0 3.4-1 3.4-2.8 0-1.3-.8-2.2-2-2.4Zm-3.4-2.8h2c.8 0 1.3.4 1.3 1.1s-.5 1.1-1.4 1.1H4.8V8.4Zm2.2 6.6H4.8v-2.4h2.3c.9 0 1.5.4 1.5 1.2s-.6 1.2-1.6 1.2ZM14.2 8.2c-2.6 0-4.2 1.8-4.2 4.4s1.6 4.5 4.3 4.5c1.6 0 2.8-.6 3.5-1.7h.1v1.4h1.8V12c0-2.4-1.8-3.8-5.5-3.8Zm.1 7.2c-1.1 0-1.9-.7-1.9-1.8s.8-1.8 1.9-1.8 1.8.7 1.8 1.8-.7 1.8-1.8 1.8ZM15.2 6.2h4.2V4.6h-4.2v1.6Z" />
    </svg>
  ),
  Instagram: (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-none stroke-current">
      <rect x="4" y="4" width="16" height="16" rx="4" strokeWidth="1.6" />
      <circle cx="12" cy="12" r="3.5" strokeWidth="1.6" />
      <circle cx="17.2" cy="6.8" r="0.8" fill="currentColor" stroke="none" />
    </svg>
  ),
  YouTube: (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
      <path d="M21 8.2a3 3 0 0 0-2.1-2.1C17.2 5.6 12 5.6 12 5.6s-5.2 0-6.9.5A3 3 0 0 0 3 8.2 31 31 0 0 0 2.5 12 31 31 0 0 0 3 15.8a3 3 0 0 0 2.1 2.1c1.7.5 6.9.5 6.9.5s5.2 0 6.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-3.8 31 31 0 0 0-.5-3.8ZM10.5 14.8V9.2L15.2 12l-4.7 2.8Z" />
    </svg>
  ),
  LinkedIn: (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
      <path d="M6.7 9.2H4V20h2.7V9.2ZM5.3 4A1.6 1.6 0 1 0 5.3 7.2 1.6 1.6 0 0 0 5.3 4ZM20 20h-2.7v-5.6c0-1.6-.6-2.6-2-2.6-1 0-1.6.7-1.9 1.4-.1.2-.1.6-.1.9V20H10.6s.1-9.3 0-10.8h2.7v1.5c.4-.6 1.2-1.8 3.1-1.8 2.2 0 3.6 1.4 3.6 4.5V20Z" />
    </svg>
  ),
  WhatsApp: (
    <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
      <path d="M12.04 4a7.9 7.9 0 0 0-6.8 11.9L4 20l4.2-1.1A7.9 7.9 0 1 0 12.04 4Zm0 1.45a6.45 6.45 0 0 1 5.4 9.95 6.4 6.4 0 0 1-5.4 2.85 6.4 6.4 0 0 1-3.05-.76l-.22-.12-2.5.66.67-2.43-.14-.24A6.45 6.45 0 0 1 12.04 5.45Zm3.55 9.1c-.15.42-.87.8-1.22.85-.31.05-.7.07-1.13-.07-.26-.08-.6-.19-.1.04-1.03-.43-1.7-1.52-1.75-1.59-.05-.07-.84-1.12-.84-2.14s.53-1.52.72-1.63c.18-.11.4-.14.53-.14h.39c.12 0 .29-.05.45.34.17.4.57 1.4.62 1.5.05.1.08.22 0 .35-.07.14-.11.22-.22.34-.11.11-.23.25-.33.34-.11.1-.22.2-.1.4.13.2.57.94 1.22 1.52.84.74 1.55.97 1.77 1.08.22.11.35.09.48-.05.13-.15.55-.64.7-.86.14-.22.29-.18.48-.11.19.07 1.21.57 1.42.67.21.1.35.15.4.23.05.08.05.48-.1.9Z" />
    </svg>
  ),
};

export function ImagesShowcase({
  cards,
  unavailable,
}: {
  cards: ImageCard[];
  unavailable: boolean;
}) {
  const t = useTranslations("sections");
  const tg = useTranslations("gallery");
  const social = useMemo(() => getConfiguredSocialLinks(), []);
  const [likes, setLikes] = useState<Record<string, { liked: boolean; count: number }>>({});
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [animDelay, setAnimDelay] = useState("0s");
  const trackRef = useRef<HTMLDivElement>(null);
  const dragOrigin = useRef(0);
  const dragStartX = useRef(0);
  const touchStart = useRef<number | null>(null);

  const withSrc = useMemo(() => cards.filter((card) => Boolean(card.src)), [cards]);
  const looping = withSrc.length >= LOOP_MIN && !reduceMotion;
  const loop = useMemo(() => {
    if (withSrc.length === 0) return [];
    if (!looping) return withSrc;
    return [...withSrc, ...withSrc];
  }, [withSrc, looping]);

  const ids = withSrc.map((card) => card.id).join();
  const open = openIndex === null ? null : withSrc[openIndex] ?? null;

  function setLike(projectId: string, state: { liked: boolean; count: number }) {
    setLikes((prev) => ({ ...prev, [projectId]: state }));
  }

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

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

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpenIndex(null);
      if (event.key === "ArrowRight") {
        setOpenIndex((index) => (index === null ? index : Math.min(withSrc.length - 1, index + 1)));
      }
      if (event.key === "ArrowLeft") {
        setOpenIndex((index) => (index === null ? index : Math.max(0, index - 1)));
      }
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, withSrc.length]);

  function openCard(card: ImageCard) {
    const index = withSrc.findIndex((item) => item.id === card.id && item.src === card.src);
    if (index >= 0) setOpenIndex(index);
  }

  function readTrackX() {
    const track = trackRef.current;
    if (!track) return 0;
    const matrix = new DOMMatrix(getComputedStyle(track).transform);
    return matrix.m41;
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!looping) return;
    const track = trackRef.current;
    if (!track) return;
    const x = readTrackX();
    dragOrigin.current = event.clientX;
    dragStartX.current = x;
    track.style.animation = "none";
    track.style.transform = `translate3d(${x}px,0,0)`;
    setIsDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    const track = trackRef.current;
    if (!track) return;
    const x = dragStartX.current + (event.clientX - dragOrigin.current);
    track.style.transform = `translate3d(${x}px,0,0)`;
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (!isDragging) return;
    setIsDragging(false);
    try {
      event.currentTarget.releasePointerCapture(event.pointerId);
    } catch {
      /* ignore */
    }

    const track = trackRef.current;
    if (!track || !looping) return;

    const x = readTrackX();
    const loopWidth = track.scrollWidth / 2;
    if (loopWidth <= 0) {
      track.style.transform = "";
      track.style.animation = "";
      return;
    }

    // Reprend l’anim au même offset (modulo une moitié de piste) → pas de saut.
    const progress = ((-x % loopWidth) + loopWidth) % loopWidth;
    const delay = -(progress / loopWidth) * STRIP_DURATION_S;
    setAnimDelay(`${delay}s`);
    track.style.transform = "";
    track.style.animation = "";
  }

  if (unavailable || withSrc.length === 0) {
    return (
      <div className="px-6 py-20 md:px-10">
        <p className="font-extrabold tracking-tight text-3xl">{tg("unavailable")}</p>
      </div>
    );
  }

  const animPaused = paused || isDragging;

  return (
    <div className="overflow-x-clip py-16 md:py-20">
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-6 md:px-10 lg:grid-cols-[minmax(0,38%)_minmax(0,62%)] lg:items-center lg:gap-12">
        <div className="min-w-0">
          <h2 className="max-w-full font-extrabold tracking-tight text-[clamp(3rem,4.5vw,5.5rem)] leading-[1.05] text-balance text-foreground">
            {t("imagesTitle")}
          </h2>
          <p className="mt-4 max-w-md text-sm text-muted-foreground md:text-base">{t("imagesLead")}</p>

          {social.length > 0 ? (
            <ul className="mt-8 flex flex-wrap gap-3">
              {social.map((item) => (
                <li key={item.key}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={item.label}
                    className="grid size-[52px] place-items-center rounded-full border border-foreground/35 text-foreground transition hover:border-brand hover:bg-brand hover:text-brand-foreground"
                  >
                    {socialIcons[item.label] ?? <span className="text-xs font-medium">{item.label.slice(0, 1)}</span>}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/galerie"
              className="inline-flex rounded-full bg-foreground px-5 py-3 text-sm font-medium text-background transition hover:opacity-90"
            >
              {t("imagesGalleryCta")}
            </Link>
            <a
              href="#contact"
              className="inline-flex rounded-full border border-foreground/40 px-5 py-3 text-sm font-medium text-foreground transition hover:border-brand hover:text-brand"
            >
              {t("imagesProjectCta")}
            </a>
          </div>
        </div>

        <div className="min-w-0 lg:justify-self-stretch">
          {looping ? (
            <div className="mb-5 flex justify-center">
              <button
                type="button"
                onClick={() => setPaused((value) => !value)}
                className="rounded-full border border-border px-4 py-2 text-xs font-medium tracking-[0.04em] text-muted-foreground transition hover:border-foreground hover:text-foreground"
                aria-pressed={paused}
              >
                {paused ? t("imagesResume") : t("imagesPause")}
              </button>
            </div>
          ) : null}

          {/* Mobile */}
          <div className="flex gap-5 overflow-x-auto pb-2 snap-x snap-mandatory [-ms-overflow-style:none] [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
            {withSrc.map((card) => (
              <StripCard
                key={card.id}
                card={card}
                like={likes[card.id]}
                onOpen={() => openCard(card)}
                onLike={(state) => setLike(card.id, state)}
                className="h-[min(68vw,360px)] w-auto shrink-0 snap-center"
                openLabel={t("imagesOpen", { title: card.title })}
              />
            ))}
          </div>

          {/* Desktop — bande après la colonne, fondu à gauche, débord à droite */}
          <div
            className={cn(
              "images-strip-viewport relative hidden lg:block",
              looping ? "overflow-hidden" : "overflow-visible",
              animPaused && "is-paused",
            )}
            style={looping ? { marginRight: "calc(50% - 50vw)" } : undefined}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onPointerCancel={onPointerUp}
          >
            <div
              ref={trackRef}
              className={cn(
                "images-strip-track flex w-max gap-5",
                looping ? "cursor-grab active:cursor-grabbing" : "images-strip-static justify-center",
              )}
              style={
                looping
                  ? ({
                      ["--strip-shift" as string]: "-50%",
                      ["--strip-duration" as string]: `${STRIP_DURATION_S}s`,
                      animationDelay: animDelay,
                    } as React.CSSProperties)
                  : undefined
              }
            >
              {loop.map((card, index) => {
                const duplicate = looping && index >= withSrc.length;
                return (
                  <StripCard
                    key={`${card.id}-${index}`}
                    card={card}
                    like={likes[card.id]}
                    onOpen={() => openCard(card)}
                    onLike={(state) => setLike(card.id, state)}
                    className="h-[420px] w-auto shrink-0"
                    openLabel={t("imagesOpen", { title: card.title })}
                    inertDuplicate={duplicate}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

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
                if (delta < 0) setOpenIndex(Math.min(withSrc.length - 1, openIndex + 1));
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
                  <span className="sr-only">{tg("close")}</span>
                </button>
                {openIndex !== null && openIndex > 0 ? (
                  <button
                    type="button"
                    onClick={() => setOpenIndex(openIndex - 1)}
                    className="fixed top-1/2 left-4 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/70 text-white"
                  >
                    <ChevronLeft className="size-4" aria-hidden />
                    <span className="sr-only">{tg("previous")}</span>
                  </button>
                ) : null}
                {openIndex !== null && openIndex < withSrc.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setOpenIndex(openIndex + 1)}
                    className="fixed top-1/2 right-16 grid size-10 -translate-y-1/2 place-items-center rounded-full border border-white/20 bg-black/70 text-white"
                  >
                    <ChevronRight className="size-4" aria-hidden />
                    <span className="sr-only">{tg("next")}</span>
                  </button>
                ) : null}
                <div className="lightbox-frame relative aspect-[3/4] w-full max-h-[75vh]">
                  <Image src={open.src} alt={open.alt} fill sizes="90vw" className="object-contain" />
                </div>
                <div className="mt-4 flex w-full max-w-3xl flex-wrap items-end justify-between gap-4 text-white">
                  <div>
                    <p className="text-lg font-medium">{open.title}</p>
                    {open.excerpt ? <p className="mt-1 max-w-xl text-sm text-white/70">{open.excerpt}</p> : null}
                  </div>
                  <LikeButton
                    projectId={open.id}
                    count={likes[open.id]?.count ?? open.likeCount}
                    liked={likes[open.id]?.liked ?? false}
                    overlay
                    onChange={(state) => setLike(open.id, state)}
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

function StripCard({
  card,
  like,
  onOpen,
  onLike,
  className,
  openLabel,
  inertDuplicate = false,
}: {
  card: ImageCard;
  like?: { liked: boolean; count: number };
  onOpen: () => void;
  onLike?: (state: { liked: boolean; count: number }) => void;
  className?: string;
  openLabel: string;
  /** Copie de boucle : hors AT / hors tab, likes toujours synchronisés. */
  inertDuplicate?: boolean;
}) {
  return (
    <article
      className={cn(
        "group relative flex aspect-[4/5] flex-col overflow-hidden rounded-[24px] bg-secondary",
        className,
      )}
      aria-hidden={inertDuplicate || undefined}
    >
      <button
        type="button"
        onClick={onOpen}
        tabIndex={inertDuplicate ? -1 : undefined}
        className="relative min-h-0 flex-1 w-full text-left"
      >
        {card.src ? (
          <Image
            src={card.src}
            alt={inertDuplicate ? "" : card.alt}
            fill
            sizes="(min-width: 1024px) 336px, 70vw"
            className="object-contain p-2"
          />
        ) : null}
        {!inertDuplicate ? <span className="sr-only">{openLabel}</span> : null}
      </button>
      <div className="absolute inset-x-0 bottom-0 z-10 flex items-center justify-between gap-2 bg-black/45 px-3 py-2.5 backdrop-blur-[2px]">
        <div className="scale-90 origin-left">
          <LikeButton
            projectId={card.id}
            count={like?.count ?? card.likeCount}
            liked={like?.liked ?? false}
            overlay
            onChange={onLike}
            tabIndex={inertDuplicate ? -1 : undefined}
          />
        </div>
        <button
          type="button"
          onClick={onOpen}
          tabIndex={inertDuplicate ? -1 : undefined}
          className="grid size-10 shrink-0 place-items-center rounded-full bg-white text-black shadow-md transition hover:scale-105"
          aria-label={inertDuplicate ? undefined : openLabel}
        >
          <ArrowUpRight className="size-3.5" aria-hidden />
        </button>
      </div>
    </article>
  );
}
