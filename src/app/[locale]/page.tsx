import type { Metadata } from "next";
import Image from "next/image";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { CollaborateCta } from "@/components/site/collaborate-cta";
import { CraftsMarquee } from "@/components/site/crafts-marquee";
import { Hero } from "@/components/site/hero";
import { LazyContactForm, LazyImageBoard, LazyVideoBand } from "@/components/site/lazy-mount";
import { motionPresets } from "@/components/site/motion/config";
import { MotionReveal } from "@/components/site/motion/motion-reveal";
import { ParallaxMedia } from "@/components/site/motion/parallax-media";
import { RevealOnScroll } from "@/components/site/motion/reveal-on-scroll";
import { ProcessSteps } from "@/components/site/process-steps";
import { ExpertiseStrip, ServiceBoard } from "@/components/site/service-board";
import { StatsStrip } from "@/components/site/stats-strip";
import { TestimonialsBoard } from "@/components/site/testimonials-board";
import { agency } from "@/lib/content/agency";
import { getSiteContent } from "@/lib/content/settings";
import { imageCardsFrom } from "@/lib/portfolio/image-cards";
import { getPublishedProjects, getPublishedServices, videosOf } from "@/lib/portfolio/queries";
import { buildPageMetadata } from "@/lib/seo";
import { getPublishedTestimonials } from "@/lib/portfolio/testimonials";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const [site, t] = await Promise.all([
    getSiteContent(),
    getTranslations({ locale, namespace: "meta" }),
  ]);
  const meta = buildPageMetadata({
    locale,
    title: site.seoTitle || t("titleDefault"),
    description: site.seoDescription || t("description"),
    path: "",
  });
  return {
    ...meta,
    title: { absolute: site.seoTitle || t("titleDefault") },
  };
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("sections");

  return (
    <Suspense fallback={<p className="px-6 py-24 text-sm text-muted-foreground">{t("loading")}</p>}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const locale = await getLocale();
  const [projectsResult, servicesResult, testimonialsResult, site, t] = await Promise.all([
    getPublishedProjects(locale),
    getPublishedServices(locale),
    getPublishedTestimonials(),
    getSiteContent(),
    getTranslations("sections"),
  ]);
  const projects = projectsResult.ok ? projectsResult.data : [];
  const videos = projects.flatMap((project) => videosOf(project).map((media) => ({ project, media })));
  const images = imageCardsFrom(projects);
  const publishedServices = servicesResult.ok ? servicesResult.data : [];
  const services = publishedServices.length > 0 ? publishedServices : [...agency.services];
  const testimonials = testimonialsResult.ok ? testimonialsResult.data : [];

  return (
    <main>
      <Hero
        name={site.name}
        signature={site.signature}
        legalName={site.legalName}
        director={site.director}
        promise={site.promise}
        publishedCount={images.length + videos.length}
      />

      <CraftsMarquee />

      <section id="images" className="scroll-mt-24 border-t border-border">
        <span id="realisations" className="block scroll-mt-24" />
        <div className="mx-auto w-full max-w-7xl px-6 py-20 md:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <RevealOnScroll motion={motionPresets.rise}>
              <h2 className="font-extrabold tracking-tight text-5xl md:text-7xl">{t("imagesTitle")}</h2>
            </RevealOnScroll>
            <RevealOnScroll motion={{ ...motionPresets.fade, delay: 80 }}>
              <p className="mt-4 text-muted-foreground">{t("imagesLead")}</p>
            </RevealOnScroll>
          </div>
          <div className="mt-12">
            <LazyImageBoard cards={images} unavailable={!projectsResult.ok} preview />
          </div>
        </div>
      </section>

      <section id="videos" className="scroll-mt-24 overflow-hidden border-t border-border">
        <div className="mx-auto w-full max-w-7xl px-6 py-20 md:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <RevealOnScroll motion={motionPresets.fade}>
              <p className="flex items-center justify-center gap-3 text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase">
                <span className="h-px w-8 bg-brand" />
                {t("videosEyebrow")}
              </p>
            </RevealOnScroll>
            <RevealOnScroll motion={{ ...motionPresets.rise, delay: 60 }}>
              <h2 className="mt-5 font-extrabold tracking-tight text-5xl md:text-6xl">{t("videosTitle")}</h2>
            </RevealOnScroll>
            <RevealOnScroll motion={{ ...motionPresets.fade, delay: 120 }}>
              <p className="mt-4 text-muted-foreground">{t("videosLead")}</p>
            </RevealOnScroll>
          </div>
          <div className="mt-12">
            <LazyVideoBand entries={videos} unavailable={!projectsResult.ok} />
          </div>
        </div>
      </section>

      <section id="services" className="scroll-mt-24 border-t border-border">
        <div className="mx-auto w-full max-w-7xl px-6 py-20 md:px-10">
          <div>
            <RevealOnScroll motion={motionPresets.fade}>
              <p className="text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase">{t("servicesEyebrow")}</p>
            </RevealOnScroll>
            <RevealOnScroll motion={{ ...motionPresets.rise, delay: 60 }}>
              <h2 className="mt-4 font-extrabold tracking-tight text-5xl md:text-7xl">{t("servicesTitle")}</h2>
            </RevealOnScroll>
          </div>
          <ServiceBoard
            services={services.map((service) => ({
              key: "id" in service ? service.id : service.slug,
              slug: service.slug,
              title: service.title,
              summary: service.summary,
            }))}
          />
        </div>
      </section>

      <ProcessSteps />
      <StatsStrip />
      <TestimonialsBoard items={testimonials} />

      <section id="apropos" className="scroll-mt-24 border-t border-border">
        <div className="mx-auto w-full max-w-7xl px-6 py-24 md:px-10">
          <div className="grid gap-14 lg:grid-cols-[minmax(0,0.78fr)_minmax(0,1.22fr)] lg:items-start">
            <ParallaxMedia>
              <MotionReveal variant="zoomOut" className="overflow-hidden rounded-[1.4rem]">
                {site.portraitUrl ? (
                  <Image
                    src={site.portraitUrl}
                    alt={site.director}
                    width={900}
                    height={1120}
                    className="aspect-[4/5] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[4/5] items-end border border-brand/30 bg-gradient-to-br from-secondary to-background p-8">
                    <p className="font-extrabold tracking-tight text-5xl text-foreground">{site.director}</p>
                  </div>
                )}
              </MotionReveal>
            </ParallaxMedia>
            <div>
              <RevealOnScroll motion={motionPresets.fade}>
                <p className="text-xs font-medium tracking-[0.22em] text-brand uppercase">{site.role}</p>
              </RevealOnScroll>
              <RevealOnScroll motion={{ ...motionPresets.rise, delay: 60 }}>
                <h2 className="mt-4 max-w-3xl font-extrabold tracking-tight text-5xl text-foreground md:text-7xl">{site.director}</h2>
              </RevealOnScroll>
              <RevealOnScroll motion={{ ...motionPresets.fade, delay: 100 }}>
                <p className="mt-4 text-sm font-medium text-muted-foreground">{site.legalName}</p>
              </RevealOnScroll>
              <div className="mt-8 grid max-w-2xl gap-6">
                {readingParagraphs(site.about).map((paragraph, index) => (
                  <RevealOnScroll key={paragraph} motion={{ ...motionPresets.fade, delay: index * 70 }}>
                    <p className="text-base leading-8 text-muted-foreground md:text-lg">{paragraph}</p>
                  </RevealOnScroll>
                ))}
              </div>
              <RevealOnScroll motion={{ ...motionPresets.rise, delay: 80 }}>
                <blockquote className="mt-10 max-w-3xl border-l-2 border-brand pl-6">
                  <p className="font-extrabold tracking-tight text-3xl leading-[1.15] text-balance text-foreground md:text-5xl">{site.promise}</p>
                </blockquote>
              </RevealOnScroll>
            </div>
          </div>
          <ExpertiseStrip
            services={services.map((service) => ({
              key: "id" in service ? service.id : service.slug,
              slug: service.slug,
              title: service.title,
              summary: service.summary,
            }))}
          />
        </div>
      </section>

      <section id="contact" className="scroll-mt-24 border-t border-border">
        <div className="mx-auto grid w-full max-w-7xl gap-12 px-6 py-20 md:grid-cols-[0.8fr_1.2fr] md:px-10">
          <RevealOnScroll motion={motionPresets.rise}>
            <p className="text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase">{t("aboutContact")}</p>
            <h2 className="mt-4 font-extrabold tracking-tight text-5xl md:text-7xl">{t("contactTitle")}</h2>
            <address className="mt-8 grid gap-2 text-sm text-muted-foreground not-italic">
              <p>{site.legalName}</p>
              <p>{site.location}</p>
              {site.phones.map((phone) => (
                <a key={phone.href} href={phone.href} className="nav-link w-fit hover:text-foreground">
                  {phone.display}
                </a>
              ))}
              <a href={`mailto:${site.email}`} className="nav-link w-fit hover:text-foreground">
                {site.email}
              </a>
            </address>
          </RevealOnScroll>
          <RevealOnScroll motion={{ ...motionPresets.fade, delay: 80 }}>
            <LazyContactForm />
          </RevealOnScroll>
        </div>
      </section>

      <CollaborateCta />
    </main>
  );
}

function readingParagraphs(paragraphs: string[]) {
  return paragraphs.flatMap((paragraph) => {
    const parts = paragraph
      .split(/\n+/)
      .map((part) => part.trim())
      .filter(Boolean);
    return parts.flatMap((part) => {
      const sentences = part.split(/(?<=[.!?])\s+/).filter(Boolean);
      if (sentences.length <= 2) return [part];
      const groups: string[] = [];
      for (let index = 0; index < sentences.length; index += 2) {
        groups.push(sentences.slice(index, index + 2).join(" "));
      }
      return groups;
    });
  });
}
