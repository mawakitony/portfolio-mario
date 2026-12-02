import type { Metadata } from "next";
import { getLocale, getTranslations, setRequestLocale } from "next-intl/server";
import { Suspense } from "react";
import { ImageBoard } from "@/components/site/image-board";
import { imageCardsFrom } from "@/lib/portfolio/image-cards";
import { getPublishedProjects } from "@/lib/portfolio/queries";
import { buildPageMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return buildPageMetadata({
    locale,
    title: t("galleryTitle"),
    description: t("galleryDescription"),
    path: "/galerie",
  });
}

export default async function GalleryPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("sections");

  return (
    <Suspense fallback={<p className="px-6 py-24 text-sm text-muted-foreground">{t("loading")}</p>}>
      <GalleryContent />
    </Suspense>
  );
}

async function GalleryContent() {
  const locale = await getLocale();
  const [result, t] = await Promise.all([getPublishedProjects(locale), getTranslations()]);
  const cards = result.ok ? imageCardsFrom(result.data) : [];

  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-16 md:px-10">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="font-extrabold tracking-tight text-5xl md:text-6xl">{t("sections.imagesTitle")}</h1>
        <p className="mt-4 text-muted-foreground">{t("sections.imagesLead")}</p>
      </div>
      <div className="mt-12">
        <ImageBoard cards={cards} unavailable={!result.ok} />
      </div>
    </main>
  );
}
