import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { RevealOnScroll } from "@/components/site/motion/reveal-on-scroll";
import { motionPresets } from "@/components/site/motion/config";

export async function CollaborateCta() {
  const t = await getTranslations("collaborate");

  return (
    <section id="collaborer" className="band-brand scroll-mt-24 border-y">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-start justify-between gap-8 px-6 py-20 md:flex-row md:items-end md:px-10">
        <div className="max-w-2xl">
          <RevealOnScroll motion={motionPresets.fade}>
            <p className="text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase">{t("eyebrow")}</p>
          </RevealOnScroll>
          <RevealOnScroll motion={{ ...motionPresets.rise, delay: 60 }}>
            <h2 className="mt-4 font-extrabold tracking-tight text-5xl text-balance text-foreground md:text-7xl">{t("title")}</h2>
          </RevealOnScroll>
          <RevealOnScroll motion={{ ...motionPresets.fade, delay: 100 }}>
            <p className="mt-4 text-muted-foreground">{t("lead")}</p>
          </RevealOnScroll>
        </div>
        <RevealOnScroll motion={{ ...motionPresets.fade, delay: 120 }}>
          <Link
            href="/contact"
            className="inline-flex rounded-full bg-white px-6 py-3 text-sm font-medium text-[var(--brand-navy)] transition hover:bg-brand hover:text-brand-foreground"
          >
            {t("cta")}
          </Link>
        </RevealOnScroll>
      </div>
    </section>
  );
}
