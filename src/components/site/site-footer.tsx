import { getTranslations } from "next-intl/server";
import { CopyrightYear } from "@/components/site/copyright-year";
import { MotionReveal } from "@/components/site/motion/motion-reveal";
import { SectionLink } from "@/components/site/section-link";
import { SocialLinks } from "@/components/site/social-links";
import { siteSectionIds, siteSectionMessageKeys } from "@/components/site/sections";
import type { SiteContent } from "@/lib/content/settings";

export async function SiteFooter({ site }: { site: SiteContent }) {
  const t = await getTranslations();

  return (
    <footer className="relative border-t border-border bg-gradient-to-b from-secondary to-background">
      <div className="pointer-events-none absolute inset-x-0 -top-16 h-16 bg-gradient-to-b from-transparent to-secondary" aria-hidden />
      <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-20 md:grid-cols-[1.4fr_1fr_1fr] md:px-10">
        <MotionReveal variant="fadeScale">
          <p className="font-extrabold tracking-tight text-5xl tracking-tight text-foreground">{site.name}</p>
          <p className="mt-2 text-sm font-medium tracking-[0.18em] text-brand uppercase">{site.signature}</p>
          <p className="mt-3 max-w-sm text-sm text-muted-foreground">
            {t("footer.creativeDirection", { legalName: site.legalName, director: site.director })}
          </p>
          <SocialLinks links={site.social} className="mt-6 flex flex-wrap gap-3" />
        </MotionReveal>
        <nav aria-label={t("nav.footer")}>
          <MotionReveal variant="fadeScale" delay={0.08}>
            <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">{t("sections.navigation")}</p>
          </MotionReveal>
          <ul className="mt-4 grid gap-2 text-sm">
            {siteSectionIds.map((section, index) => (
              <MotionReveal key={section} as="li" variant="staggerDropDown" delay={index * 0.08}>
                <SectionLink id={section} className="nav-link text-muted-foreground hover:text-foreground">
                  {t(`nav.${siteSectionMessageKeys[section]}`)}
                </SectionLink>
              </MotionReveal>
            ))}
          </ul>
        </nav>
        <MotionReveal variant="fadeScale" delay={0.12} className="text-sm text-muted-foreground not-italic" as="div">
          <address className="text-sm text-muted-foreground not-italic">
            <p className="text-xs font-medium tracking-[0.18em] uppercase">{t("sections.aboutContact")}</p>
            <p className="mt-4">{site.location}</p>
            {site.phones.map((phone) => (
              <p key={phone.href} className="mt-2">
                <a href={phone.href} className="nav-link hover:text-foreground">
                  {phone.display}
                </a>
              </p>
            ))}
            <p className="mt-2">
              <a href={`mailto:${site.email}`} className="nav-link hover:text-foreground">
                {site.email}
              </a>
            </p>
          </address>
        </MotionReveal>
      </div>
      <MotionReveal variant="fadeScale" className="border-t border-border px-6 py-5 text-center text-xs text-muted-foreground md:px-10">
        © <CopyrightYear /> {site.legalName}. {site.signature}.
      </MotionReveal>
    </footer>
  );
}
