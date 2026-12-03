import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const supabaseHost = (() => {
  const value = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!value) return null;
  try {
    return new URL(value).hostname;
  } catch {
    return null;
  }
})();

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      ...(supabaseHost
        ? [
            {
              protocol: "https" as const,
              hostname: supabaseHost,
              pathname: "/storage/v1/object/**",
            },
          ]
        : []),
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/vi/**",
      },
      {
        protocol: "https",
        hostname: "vumbnail.com",
        pathname: "/**",
      },
    ],
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async redirects() {
    return [
      { source: "/galerie", destination: "/fr/galerie", statusCode: 301 },
      { source: "/services", destination: "/fr/services", statusCode: 301 },
      { source: "/a-propos", destination: "/fr/a-propos", statusCode: 301 },
      { source: "/contact", destination: "/fr/contact", statusCode: 301 },
      { source: "/portfolio", destination: "/fr/portfolio", statusCode: 301 },
      { source: "/portfolio/:slug", destination: "/fr/portfolio/:slug", statusCode: 301 },
      { source: "/showreel", destination: "/fr/showreel", statusCode: 301 },
    ];
  },
};

export default withNextIntl(nextConfig);
