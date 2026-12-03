"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import Image from "next/image";
import { m, useReducedMotion } from "motion/react";
import { useTranslations } from "next-intl";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { LikeButton } from "@/components/site/like-button";
import { VideoEmbed, resolveVideoPoster, type VideoPosterSource } from "@/components/site/video-embed";
import { getLikeStates } from "@/lib/likes/actions";
import type { PublicMedia, PublicProject } from "@/lib/portfolio/queries";
import { cn } from "@/lib/utils";

type Entry = { project: PublicProject; media: PublicMedia };

export function VideoBand({
  entries,
  unavailable,
}: {
  entries: Entry[];
  unavailable: boolean;
}) {
  const t = useTranslations("video");
  const reduce = useReducedMotion();
  const [likes, setLikes] = useState<Record<string, { liked: boolean; count: number }>>({});
  const [index, setIndex] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const touchStart = useRef<number | null>(null);
  const regionRef = useRef<HTMLDivElement>(null);
  const ids = [...new Set(entries.map((entry) => entry.project.id))].join();
  const count = entries.length;
  const activeIndex = count === 0 ? 0 : ((index % count) + count) % count;

  /** 1 : centre seul · 2+ : gauche + centre + droite (boucle, l’autre vidéo peut apparaître des 2 côtés). */
  const offsets = useMemo(() => (count <= 1 ? [0] : [-1, 0, 1]), [count]);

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

  const go = useCallback((step: number) => {
    setPlayingId(null);
    setIndex((value) => value + step);
  }, []);

  const select = useCallback((next: number) => {
    setPlayingId(null);
    setIndex(next);
  }, []);

  useEffect(() => {
    if (count < 2) return;
    const node = regionRef.current;
    if (!node) return;

    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        go(1);
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        go(-1);
      }
    }

    node.addEventListener("keydown", onKey);
    return () => node.removeEventListener("keydown", onKey);
  }, [count, go]);

  if (unavailable) {
    return <Empty title={t("unavailable")} body="" />;
  }
  if (count === 0) {
    return <Empty title={t("emptyTitle")} body={t("emptyBody")} />;
  }

  const current = entries[activeIndex];
  const state = likes[current.project.id];
  const category = videoCategory(current.project);
  const duration = formatDuration(current.media.duration_seconds);
  const showChrome = count > 1;

  function slotIndex(offset: number) {
    return ((activeIndex + offset) % count + count) % count;
  }

  return (
    <div
      ref={regionRef}
      role="region"
      tabIndex={0}
      aria-roledescription="carrousel"
      aria-label={t("region")}
      className="relative outline-none"
      onTouchStart={(event) => {
        touchStart.current = event.changedTouches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        if (touchStart.current === null || count < 2) return;
        const delta = event.changedTouches[0].clientX - touchStart.current;
        touchStart.current = null;
        if (Math.abs(delta) < 48) return;
        go(delta < 0 ? 1 : -1);
      }}
    >
      <p className="sr-only" aria-live="polite">
        {activeIndex + 1} / {count} : {current.project.title}
      </p>

      <div className="relative mx-auto flex h-[min(52vw,26rem)] items-center justify-center overflow-x-clip md:h-[min(36vw,30rem)]">
        {offsets.map((offset) => {
          const i = slotIndex(offset);
          const entry = entries[i];
          const active = offset === 0;
          const playing = active && playingId === entry.media.id;
          const poster = resolveVideoPoster(entry.project, entry.media);

          return (
            <m.div
              key={`slot-${offset}-${entry.media.id}`}
              layout={!reduce}
              initial={false}
              animate={{
                x: offset === 0 ? "0%" : offset < 0 ? "-62%" : "62%",
                scale: active ? 1 : 0.8,
                opacity: active ? 1 : 0.5,
                zIndex: active ? 20 : 10,
              }}
              transition={reduce ? { duration: 0 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className={cn(
                "absolute top-1/2 left-1/2 w-[88%] max-w-4xl -translate-x-1/2 -translate-y-1/2 md:w-[60%]",
                !active && "cursor-pointer",
              )}
              onClick={() => {
                if (!active) select(i);
              }}
            >
              <div
                className={cn(
                  "relative aspect-video overflow-hidden rounded-2xl bg-black shadow-[0_16px_48px_rgba(0,0,0,0.35)]",
                  !active && "brightness-[0.45]",
                )}
              >
                {playing ? (
                  <VideoEmbed
                    media={entry.media}
                    project={entry.project}
                    startActive
                    onEnded={() => setPlayingId(null)}
                  />
                ) : (
                  <>
                    <VideoPoster source={poster} sizes={active ? "(min-width: 768px) 60vw, 88vw" : "35vw"} priority={active} />
                    {active ? (
                      <>
                        <div className="pointer-events-none absolute inset-x-0 top-0 bg-gradient-to-b from-black/75 via-black/30 to-transparent px-5 pt-5 pb-16 text-center">
                          <p className="font-extrabold tracking-tight text-lg text-white drop-shadow md:text-2xl">
                            {entry.project.title}
                          </p>
                          <p className="mt-1 text-xs font-medium tracking-[0.12em] text-white/80 uppercase">
                            {[category, duration].filter(Boolean).join(" · ") || "\u00a0"}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation();
                            setPlayingId(entry.media.id);
                          }}
                          className="absolute top-1/2 left-1/2 grid size-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-black shadow-lg transition hover:scale-105 md:size-[4.5rem]"
                          aria-label={t("play", { title: entry.project.title })}
                        >
                          <Play className="size-6 fill-current md:size-7" aria-hidden />
                        </button>
                      </>
                    ) : (
                      <span className="absolute inset-0 bg-black/30" aria-hidden />
                    )}
                  </>
                )}
              </div>
            </m.div>
          );
        })}

        {showChrome ? (
          <>
            <button
              type="button"
              aria-label={t("previous")}
              onClick={() => go(-1)}
              className="absolute top-1/2 left-[max(0.25rem,calc(50%-30%))] z-30 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-neutral-900 shadow-md transition hover:scale-105 md:left-[max(0.5rem,calc(50%-30%))] md:size-14"
            >
              <ChevronLeft className="size-5 md:size-6" aria-hidden />
            </button>
            <button
              type="button"
              aria-label={t("next")}
              onClick={() => go(1)}
              className="absolute top-1/2 right-[max(0.25rem,calc(50%-30%))] z-30 grid size-11 translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-neutral-900 shadow-md transition hover:scale-105 md:right-[max(0.5rem,calc(50%-30%))] md:size-14"
            >
              <ChevronRight className="size-5 md:size-6" aria-hidden />
            </button>
          </>
        ) : null}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
        {showChrome ? (
          <div className="flex items-center gap-2" role="tablist" aria-label={t("region")}>
            {entries.map((entry, i) => {
              const active = i === activeIndex;
              return (
                <button
                  key={entry.media.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={entry.project.title}
                  onClick={() => select(i)}
                  className={cn(
                    "size-2.5 rounded-full border border-foreground/70 transition md:size-3",
                    active ? "bg-foreground" : "bg-transparent hover:bg-foreground/30",
                  )}
                />
              );
            })}
          </div>
        ) : null}
        <LikeButton
          projectId={current.project.id}
          count={state?.count ?? current.project.likeCount}
          liked={state?.liked ?? false}
          onChange={(next) => setLikes((prev) => ({ ...prev, [current.project.id]: next }))}
        />
      </div>
    </div>
  );
}

function VideoPoster({
  source,
  sizes,
  priority = false,
}: {
  source: VideoPosterSource;
  sizes: string;
  priority?: boolean;
}) {
  if (source.kind === "image") {
    return <Image src={source.src} alt="" fill sizes={sizes} priority={priority} className="object-cover" />;
  }

  if (source.kind === "video-frame") {
    return (
      <video
        src={`${source.src}#t=1`}
        muted
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full object-cover"
        aria-hidden
      />
    );
  }

  return (
    <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#011F65] via-[#0E4EB2] to-[#2078CF]">
      <p className="font-extrabold tracking-[0.2em] text-sm text-white/90 uppercase">MARDIGITAL</p>
    </div>
  );
}

function videoCategory(project: PublicProject) {
  const fromCategories = project.categories[0]?.name;
  if (fromCategories) return fromCategories;
  const hay = `${project.title} ${project.tools.join(" ")}`.toLowerCase();
  if (/\b(live|stream)\b/.test(hay)) return "Live";
  if (/\b(pub|ads?|spot|publicit)\b/.test(hay)) return "Pub";
  if (/\b(reportage|docu)\b/.test(hay)) return "Reportage";
  if (/\b(clip|music)\b/.test(hay)) return "Clip";
  return null;
}

function formatDuration(seconds: number | null | undefined) {
  if (seconds == null || !Number.isFinite(seconds) || seconds <= 0) return null;
  const total = Math.round(seconds);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="mx-auto max-w-xl border border-dashed border-border px-6 py-16 text-center">
      <p className="font-extrabold tracking-tight text-3xl">{title}</p>
      {body ? <p className="mt-3 text-sm text-muted-foreground">{body}</p> : null}
    </div>
  );
}
