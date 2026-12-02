"use client";

import { useTranslations } from "next-intl";

const crafts = ["Design", "Vidéo", "Photo", "Motion", "Live", "Formation"] as const;

export function CraftsMarquee() {
  const t = useTranslations("sections");
  const loop = [...crafts, ...crafts, ...crafts];

  return (
    <section aria-label={t("expertise")} className="overflow-hidden border-y border-border py-5">
      <div className="marquee-track flex w-max gap-10 whitespace-nowrap text-sm font-semibold tracking-[0.18em] text-muted-foreground uppercase motion-reduce:animate-none">
        {loop.map((craft, index) => (
          <span key={`${craft}-${index}`} className="inline-flex items-center gap-10">
            <span>{craft}</span>
            <span className="text-brand" aria-hidden>
              •
            </span>
          </span>
        ))}
      </div>
    </section>
  );
}
