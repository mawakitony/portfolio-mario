import { getTranslations } from "next-intl/server";
import { RevealOnScroll } from "@/components/site/motion/reveal-on-scroll";
import { motionPresets } from "@/components/site/motion/config";
import type { PublicTestimonial } from "@/lib/portfolio/testimonials";

export async function TestimonialsBoard({ items }: { items: PublicTestimonial[] }) {
  if (items.length === 0) return null;
  const t = await getTranslations("trust");

  return (
    <section id="temoignages" className="scroll-mt-24 border-t border-border">
      <div className="mx-auto w-full max-w-7xl px-6 py-20 md:px-10">
        <RevealOnScroll motion={motionPresets.fade}>
          <p className="text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase">{t("eyebrow")}</p>
        </RevealOnScroll>
        <RevealOnScroll motion={{ ...motionPresets.rise, delay: 60 }}>
          <h2 className="mt-4 max-w-3xl font-extrabold tracking-tight text-5xl md:text-7xl">{t("title")}</h2>
        </RevealOnScroll>
        <RevealOnScroll motion={{ ...motionPresets.fade, delay: 100 }}>
          <p className="mt-4 max-w-2xl text-muted-foreground">{t("lead")}</p>
        </RevealOnScroll>

        <div className="mt-14 grid gap-6 md:grid-cols-2">
          {items.map((item, index) => (
            <RevealOnScroll key={item.id} motion={{ ...motionPresets.fade, delay: index * 70 }}>
              <figure className="h-full border border-border bg-card p-6 shadow-[var(--shadow-card)] md:p-8">
                <blockquote className="text-lg leading-relaxed text-foreground md:text-xl">“{item.quote}”</blockquote>
                <figcaption className="mt-6 text-sm text-muted-foreground">
                  <span className="font-medium text-foreground">{item.authorName}</span>
                  {item.authorRole ? <span> — {item.authorRole}</span> : null}
                </figcaption>
              </figure>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
