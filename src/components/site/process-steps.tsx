import { getTranslations } from "next-intl/server";
import { RevealOnScroll } from "@/components/site/motion/reveal-on-scroll";
import { motionPresets } from "@/components/site/motion/config";

const stepKeys = ["listen", "concept", "create", "deliver"] as const;

export async function ProcessSteps() {
  const t = await getTranslations("process");

  return (
    <section id="processus" className="band-soft scroll-mt-24 border-t border-border">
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
        <ol className="mt-14 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          {stepKeys.map((key, index) => (
            <RevealOnScroll key={key} motion={{ ...motionPresets.fade, delay: index * 70 }}>
              <li className="border border-border bg-card p-6 shadow-[var(--shadow-card)]">
                <span className="text-xs font-medium tracking-[0.18em] text-brand uppercase">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-4 font-extrabold tracking-tight text-2xl text-foreground">{t(`steps.${key}.title`)}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{t(`steps.${key}.body`)}</p>
              </li>
            </RevealOnScroll>
          ))}
        </ol>
      </div>
    </section>
  );
}
