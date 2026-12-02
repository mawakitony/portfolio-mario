"use client";

import {
  Aperture,
  Clapperboard,
  ChevronDown,
  GraduationCap,
  MonitorPlay,
  PenTool,
  Radio,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useState, type PointerEvent } from "react";
import { RevealOnScroll } from "@/components/site/motion/reveal-on-scroll";
import { cn } from "@/lib/utils";

export type ServiceItem = {
  key: string;
  slug: string;
  title: string;
  summary: string | null;
};

const icons: Record<string, LucideIcon> = {
  branding: PenTool,
  "design-graphique": Sparkles,
  "motion-design": Clapperboard,
  "production-video": MonitorPlay,
  photographie: Aperture,
  "live-streaming": Radio,
  formation: GraduationCap,
};

export function ExpertiseStrip({ services }: { services: ServiceItem[] }) {
  const t = useTranslations("sections");
  return (
    <div className="mt-16">
      <p className="text-xs font-medium tracking-[0.22em] text-brand uppercase">{t("expertise")}</p>
      <ul className="mt-4 grid grid-cols-[repeat(auto-fit,minmax(10.5rem,1fr))] gap-3">
        {services.map((service, index) => {
          const Icon = icons[service.slug] ?? Sparkles;
          return (
            <li key={service.key}>
              <RevealOnScroll variant="staggerDropDown" delay={index * 100}>
                <article className="group flex h-full flex-col justify-between gap-8 rounded-2xl border border-border bg-gradient-to-b from-card to-secondary px-4 py-5 transition duration-300 motion-safe:hover:-translate-y-1 motion-safe:hover:shadow-[0_12px_28px_color-mix(in_srgb,var(--brand)_22%,transparent)]">
                  <span className="flex items-center justify-between text-brand">
                    <span className="text-xs font-medium">{String(index + 1).padStart(2, "0")}</span>
                    <Icon className="size-4 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:rotate-6" aria-hidden />
                  </span>
                  <span className="text-sm font-medium text-foreground">{service.title}</span>
                </article>
              </RevealOnScroll>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function ServiceBoard({ services }: { services: ServiceItem[] }) {
  const [open, setOpen] = useState<string | null>(services[0]?.key ?? null);

  return (
    <>
      <ul className="mt-10 hidden gap-4 md:grid md:grid-cols-6">
        {services.map((service, index) => {
          const Icon = icons[service.slug] ?? Sparkles;
          const wide = index === 0 || index === 3 || index === 6;
          return (
            <li key={service.key} id={service.slug} className={`scroll-mt-24 ${wide ? "md:col-span-3" : "md:col-span-2"}`}>
              <RevealOnScroll variant="staggerDropDown" delay={index * 100}>
                <TiltCard>
                  <article className="group relative flex h-full min-h-52 flex-col justify-between gap-8 overflow-hidden border border-border bg-gradient-to-br from-card to-secondary p-6 transition duration-300 hover:border-brand">
                    <span
                      className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      style={{
                        background:
                          "radial-gradient(420px circle at var(--spot-x, 50%) var(--spot-y, 50%), color-mix(in srgb, var(--brand) 28%, transparent), transparent 55%)",
                      }}
                    />
                    <span className="relative flex items-center justify-between">
                      <span className="text-xs font-medium text-brand">{String(index + 1).padStart(2, "0")}</span>
                      <Icon className="size-5 text-brand motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:-translate-y-0.5 motion-safe:group-hover:rotate-6" aria-hidden />
                    </span>
                    <span className="relative">
                      <span className="block font-extrabold tracking-tight text-3xl text-foreground">{service.title}</span>
                      {service.summary ? <span className="mt-3 block text-sm text-muted-foreground">{service.summary}</span> : null}
                    </span>
                  </article>
                </TiltCard>
              </RevealOnScroll>
            </li>
          );
        })}
      </ul>

      <ul className="mt-10 grid gap-3 md:hidden">
        {services.map((service, index) => {
          const Icon = icons[service.slug] ?? Sparkles;
          const expanded = open === service.key;
          return (
            <li key={service.key} id={service.slug} className="scroll-mt-24">
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? null : service.key)}
                className="flex w-full items-center justify-between gap-4 border border-border bg-card px-4 py-4 text-left"
              >
                <span className="flex items-center gap-3">
                  <span className="text-xs font-medium text-brand">{String(index + 1).padStart(2, "0")}</span>
                  <span className="font-extrabold tracking-tight text-2xl text-foreground">{service.title}</span>
                </span>
                <ChevronDown className={cn("size-4 text-muted-foreground transition", expanded && "rotate-180")} aria-hidden />
              </button>
              {expanded ? (
                <div className="border border-t-0 border-border bg-secondary/50 px-4 py-4">
                  <p className="flex items-start gap-3 text-sm text-muted-foreground">
                    <Icon className="mt-0.5 size-4 shrink-0 text-brand" aria-hidden />
                    <span>{service.summary}</span>
                  </p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function TiltCard({ children }: { children: React.ReactNode }) {
  function onMove(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const node = event.currentTarget;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    const rotateY = (x - 0.5) * 8;
    const rotateX = (0.5 - y) * 8;
    node.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
    node.style.setProperty("--spot-x", `${x * 100}%`);
    node.style.setProperty("--spot-y", `${y * 100}%`);
  }

  function onLeave(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.style.transform = "";
  }

  return (
    <div className="h-full transition-transform duration-200 will-change-transform" onPointerMove={onMove} onPointerLeave={onLeave}>
      {children}
    </div>
  );
}
