import { getTranslations } from "next-intl/server";
import { RevealOnScroll } from "@/components/site/motion/reveal-on-scroll";
import { motionPresets } from "@/components/site/motion/config";
import { TestimonialsShowcase } from "@/components/site/testimonials-showcase";
import type { PublicTestimonial } from "@/lib/portfolio/testimonials";

export async function TestimonialsBoard({ items }: { items: PublicTestimonial[] }) {
  const t = await getTranslations("trust");

  return (
    <section id="temoignages" className="band-soft scroll-mt-24 border-t border-border">
      <div className="mx-auto w-full max-w-7xl px-6 py-20 md:px-10">
        <RevealOnScroll motion={motionPresets.fade}>
          <p className="text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase">{t("eyebrow")}</p>
        </RevealOnScroll>
        <RevealOnScroll motion={{ ...motionPresets.rise, delay: 60 }}>
          <h2 className="mt-4 max-w-3xl font-extrabold tracking-tight text-5xl md:text-7xl">
            {t.rich("titleRich", {
              accent: (chunk) => <span className="text-brand italic">{chunk}</span>,
            })}
          </h2>
        </RevealOnScroll>
        <RevealOnScroll motion={{ ...motionPresets.fade, delay: 100 }}>
          <p className="mt-4 max-w-2xl text-muted-foreground">{t("lead")}</p>
        </RevealOnScroll>

        <RevealOnScroll motion={{ ...motionPresets.fade, delay: 120 }}>
          <TestimonialsShowcase items={items} />
        </RevealOnScroll>
      </div>
    </section>
  );
}
