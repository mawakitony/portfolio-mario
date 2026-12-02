import { getTranslations } from "next-intl/server";
import { studioStats } from "@/lib/content/stats";
import { RevealOnScroll } from "@/components/site/motion/reveal-on-scroll";
import { motionPresets } from "@/components/site/motion/config";

const items = [
  { key: "creations" as const, value: studioStats.creations },
  { key: "clients" as const, value: studioStats.clients },
  { key: "years" as const, value: studioStats.years },
];

export async function StatsStrip() {
  const visible = items.filter((item) => item.value != null && item.value > 0);
  if (visible.length === 0) return null;

  const t = await getTranslations("stats");

  return (
    <section id="chiffres" className="scroll-mt-24 border-t border-border" aria-label={t("region")}>
      <div className="mx-auto grid w-full max-w-7xl gap-8 px-6 py-16 md:grid-cols-3 md:px-10">
        {visible.map((item, index) => (
          <RevealOnScroll key={item.key} motion={{ ...motionPresets.fade, delay: index * 60 }}>
            <p className="font-extrabold tracking-tight text-5xl text-foreground md:text-6xl">{item.value}</p>
            <p className="mt-2 text-sm font-medium tracking-[0.14em] text-muted-foreground uppercase">
              {t(item.key)}
            </p>
          </RevealOnScroll>
        ))}
      </div>
    </section>
  );
}
