"use client";

import {
  Camera,
  Clapperboard,
  GraduationCap,
  Palette,
  Radio,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/utils";

const crafts: { label: string; Icon: LucideIcon }[] = [
  { label: "Design", Icon: Palette },
  { label: "Vidéo", Icon: Clapperboard },
  { label: "Photo", Icon: Camera },
  { label: "Motion", Icon: Sparkles },
  { label: "Live", Icon: Radio },
  { label: "Formation", Icon: GraduationCap },
];

type AppItem =
  | { name: string; kind: "svg" | "png"; src: string }
  | { name: string; kind: "text" };

const apps: AppItem[] = [
  { name: "Photoshop", src: "/icons/apps/photoshop.svg", kind: "svg" },
  { name: "Illustrator", src: "/icons/apps/illustrator.svg", kind: "svg" },
  { name: "Premiere Pro", src: "/icons/apps/premiere-pro.svg", kind: "svg" },
  { name: "After Effects", src: "/icons/apps/after-effects.svg", kind: "svg" },
  // Texte en attendant le fichier logo officiel Blackmagic.
  { name: "DaVinci Resolve", kind: "text" },
  { name: "CapCut", src: "/icons/apps/capcut.svg", kind: "svg" },
  { name: "vMix", src: "/icons/apps/vmix.png", kind: "png" },
];

export function CraftsMarquee() {
  const t = useTranslations("sections");
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        node.classList.toggle("marquee-paused", !entry.isIntersecting);
      },
      { threshold: 0.05 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const craftLoop = [...crafts, ...crafts, ...crafts];
  const appLoop = [...apps, ...apps, ...apps];

  return (
    <section
      ref={sectionRef}
      aria-label={t("expertise")}
      id="marquee"
      className="marquee-section band-soft overflow-hidden border-y border-border py-5"
    >
      <div className="marquee-row">
        <div className="marquee-track flex w-max gap-10 whitespace-nowrap text-sm font-medium tracking-[0.18em] text-muted-foreground uppercase">
          {craftLoop.map(({ label, Icon }, index) => (
            <span key={`${label}-${index}`} className="inline-flex h-6 items-center gap-3 md:h-7">
              <Icon className="size-4 shrink-0 text-brand" aria-hidden />
              <span>{label}</span>
            </span>
          ))}
        </div>
      </div>

      <div className="marquee-row mt-4">
        <div className="marquee-track marquee-track-reverse flex w-max items-center gap-10 whitespace-nowrap text-sm font-medium tracking-[0.14em] text-muted-foreground">
          {appLoop.map((app, index) => (
            <span
              key={`${app.name}-${index}`}
              className="app-logo-item inline-flex h-5 items-center gap-2.5 md:h-6"
              title={app.name}
            >
              {app.kind !== "text" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={app.src}
                  alt=""
                  width={24}
                  height={24}
                  className={cn("app-logo shrink-0 object-contain", app.kind === "png" && "app-logo-raster")}
                  loading="lazy"
                  decoding="async"
                />
              ) : null}
              <span>{app.name}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
