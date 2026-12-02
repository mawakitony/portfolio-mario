import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { routing } from "@/i18n/routing";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export function absoluteUrl(path = "") {
  const normalized = path.startsWith("/") ? path : path ? `/${path}` : "";
  return `${siteUrl}${normalized}`;
}

export function localePath(locale: string, path = "") {
  const suffix = !path || path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `/${locale}${suffix}`;
}

/** hreflang alternates for a locale-prefixed path (path without locale). */
export function languageAlternates(path = "") {
  const suffix = !path || path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return {
    languages: {
      ...Object.fromEntries(routing.locales.map((locale) => [locale, `/${locale}${suffix}`])),
      "x-default": `/fr${suffix}`,
    },
  };
}

export function defaultOgImages(alt: string = siteConfig.name) {
  return [{ url: siteConfig.ogImage, alt }];
}

export function buildPageMetadata({
  locale,
  title,
  description,
  path = "",
  images,
}: {
  locale: string;
  title: string;
  description: string;
  path?: string;
  images?: NonNullable<Metadata["openGraph"]>["images"];
}): Metadata {
  const ogImages = images ?? defaultOgImages(title);
  return {
    title,
    description,
    alternates: languageAlternates(path),
    openGraph: {
      type: "website",
      locale: locale === "en" ? "en_US" : "fr_FR",
      siteName: siteConfig.name,
      title,
      description,
      url: absoluteUrl(localePath(locale, path)),
      images: ogImages,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: Array.isArray(ogImages)
        ? ogImages.map((image) => (typeof image === "string" ? image : "url" in image ? String(image.url) : siteConfig.ogImage))
        : [siteConfig.ogImage],
    },
  };
}
