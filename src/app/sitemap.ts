import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { getPublishedProjects } from "@/lib/portfolio/queries";

const staticPaths = ["", "/galerie", "/services", "/a-propos", "/contact", "/portfolio", "/showreel"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const result = await getPublishedProjects();
  const projects = result.ok ? result.data : [];
  const now = new Date();

  function entry(path: string): MetadataRoute.Sitemap[number] {
    const languages = Object.fromEntries(
      routing.locales.map((locale) => [locale, `${siteUrl}/${locale}${path}`]),
    );
    return {
      url: `${siteUrl}/fr${path}`,
      lastModified: now,
      alternates: {
        languages: {
          ...languages,
          "x-default": `${siteUrl}/fr${path}`,
        },
      },
    };
  }

  return [...staticPaths.map(entry), ...projects.map((project) => entry(`/portfolio/${project.slug}`))];
}
