import type { Metadata } from "next";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CustomCursor } from "@/components/site/custom-cursor";
import { LocaleAttributes } from "@/components/site/locale-attributes";
import { SiteChrome } from "@/components/site/site-chrome";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Preloader } from "@/components/site/preloader";
import { SmoothScroll } from "@/components/site/smooth-scroll";
import { routing } from "@/i18n/routing";
import { getSiteContent } from "@/lib/content/settings";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const [site, t] = await Promise.all([getSiteContent(), getTranslations({ locale, namespace: "meta" })]);
  const languages = Object.fromEntries(routing.locales.map((code) => [code, `/${code}`]));

  return {
    title: { default: site.seoTitle || t("titleDefault"), template: t("titleTemplate") },
    description: site.seoDescription || t("description"),
    openGraph: {
      locale: locale === "en" ? "en_US" : "fr_FR",
      siteName: site.name,
      title: site.seoTitle || t("titleDefault"),
      description: site.seoDescription || t("ogDescription"),
    },
    alternates: {
      languages: {
        ...languages,
        "x-default": "/fr",
      },
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  const [site, messages, t] = await Promise.all([
    getSiteContent(),
    getMessages(),
    getTranslations("nav"),
  ]);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    name: site.legalName,
    url: `${siteUrl}/${locale}`,
    email: site.email,
    telephone: site.phones[0]?.href.replace("tel:", ""),
    areaServed: site.location,
    address: {
      "@type": "PostalAddress",
      addressCountry: site.countryCode,
    },
    founder: {
      "@type": "Person",
      name: site.director,
      jobTitle: site.role,
    },
  };

  return (
    <NextIntlClientProvider messages={messages}>
      <LocaleAttributes />
      <div className="studio page-load min-h-svh overflow-x-hidden">
        <SmoothScroll />
        <Preloader brand={site.name} />
        <CustomCursor />
        <SiteChrome />
        <a
          href="#contenu"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-background focus:px-3 focus:py-2"
        >
          {t("skip")}
        </a>
        <Suspense fallback={<div className="h-16 border-b border-border" />}>
          <SiteHeader name={site.name} logoUrl={site.logoUrl} />
        </Suspense>
        <div id="contenu" className="pt-16">
          {children}
        </div>
        <SiteFooter site={site} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </div>
    </NextIntlClientProvider>
  );
}
