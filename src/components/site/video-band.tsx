"use client";

import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { LikeButton } from "@/components/site/like-button";
import { VideoEmbed, videoCover } from "@/components/site/video-embed";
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
  const [likes, setLikes] = useState<Record<string, { liked: boolean; count: number }>>({});
  const [index, setIndex] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const touchStart = useRef<number | null>(null);
  const ids = [...new Set(entries.map((entry) => entry.project.id))].join();
  const count = entries.length;
  const activeIndex = count === 0 ? 0 : ((index % count) + count) % count;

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
    if (count < 2) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "ArrowRight") {
        setPlayingId(null);
        setIndex((value) => value + 1);
      }
      if (event.key === "ArrowLeft") {
        setPlayingId(null);
        setIndex((value) => value - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count]);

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

  function go(step: number) {
    setPlayingId(null);
    setIndex((value) => value + step);
  }

  function select(next: number) {
    setPlayingId(null);
    setIndex(next);
  }

  return (
    <div
      role="region"
      aria-roledescription="carrousel"
      aria-label={t("region")}
      className="mx-auto max-w-5xl"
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

      <div className="flex items-stretch gap-3 md:gap-4">
        {count > 1 ? (
          <button
            type="button"
            aria-label={t("previous")}
            onClick={() => go(-1)}
            className="my-auto hidden size-11 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition hover:border-brand hover:text-brand md:grid"
          >
            <ChevronLeft className="size-5" aria-hidden />
          </button>
        ) : null}

        <div className="min-w-0 flex-1">
          <div className="overflow-hidden rounded-2xl bg-black shadow-[0_8px_30px_rgba(11,22,48,0.12)]">
            {playingId === current.media.id ? (
              <VideoEmbed
                media={current.media}
                project={current.project}
                startActive
                onEnded={() => setPlayingId(null)}
              />
            ) : (
              <button
                type="button"
                onClick={() => setPlayingId(current.media.id)}
                className="group relative block aspect-video w-full overflow-hidden bg-black text-left"
              >
                <Poster entry={current} sizes="(min-width: 1024px) 64vw, 100vw" priority />
                <span className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                <span className="absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary text-primary-foreground transition group-hover:scale-105">
                  <Play className="size-5 fill-current" aria-hidden />
                </span>
                <span className="sr-only">{t("play", { title: current.project.title })}</span>
              </button>
            )}
          </div>

          <div className="mt-5 flex items-start justify-between gap-4">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                {category ? <span>{category}</span> : null}
                {category && duration ? <span aria-hidden>·</span> : null}
                {duration ? <span>{duration}</span> : null}
              </div>
              <div className="mt-2 flex items-center gap-3">
                <h3 className="truncate font-extrabold tracking-tight text-2xl text-foreground md:text-3xl">
                  {current.project.title}
                </h3>
                <LikeButton
                  projectId={current.project.id}
                  count={state?.count ?? current.project.likeCount}
                  liked={state?.liked ?? false}
                />
              </div>
              {current.project.excerpt || current.media.caption ? (
                <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
                  {current.project.excerpt || current.media.caption}
                </p>
              ) : null}
            </div>
            <p className="shrink-0 pt-1 text-sm font-medium tabular-nums text-muted-foreground">
              {activeIndex + 1} / {count}
            </p>
          </div>
        </div>

        {count > 1 ? (
          <button
            type="button"
            aria-label={t("next")}
            onClick={() => go(1)}
            className="my-auto hidden size-11 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition hover:border-brand hover:text-brand md:grid"
          >
            <ChevronRight className="size-5" aria-hidden />
          </button>
        ) : null}
      </div>

      {count > 1 ? (
        <div className="mt-5 flex items-center justify-center gap-3 md:hidden">
          <button
            type="button"
            aria-label={t("previous")}
            onClick={() => go(-1)}
            className="grid size-10 place-items-center rounded-full border border-border bg-card"
          >
            <ChevronLeft className="size-4" aria-hidden />
          </button>
          <button
            type="button"
            aria-label={t("next")}
            onClick={() => go(1)}
            className="grid size-10 place-items-center rounded-full border border-border bg-card"
          >
            <ChevronRight className="size-4" aria-hidden />
          </button>
        </div>
      ) : null}

      {count > 1 ? (
        <div className="mt-6 flex gap-3 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {entries.map((entry, i) => {
            const active = i === activeIndex;
            return (
              <button
                key={entry.media.id}
                type="button"
                onClick={() => select(i)}
                aria-label={entry.project.title}
                aria-current={active ? "true" : undefined}
                className={cn(
                  "relative aspect-video w-28 shrink-0 overflow-hidden rounded-lg border transition md:w-32",
                  active ? "border-brand ring-2 ring-brand/30" : "border-border opacity-75 hover:opacity-100",
                )}
              >
                <Poster entry={entry} sizes="128px" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

function Poster({
  entry,
  sizes,
  priority = false,
}: {
  entry: Entry;
  sizes: string;
  priority?: boolean;
}) {
  const image = videoCover(entry.project, entry.media);
  if (!image) return <span className="absolute inset-0 bg-secondary" />;
  return (
    <Image
      src={image}
      alt=""
      fill
      sizes={sizes}
      priority={priority}
      className="object-cover"
    />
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
