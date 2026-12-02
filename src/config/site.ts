/**
 * Defaults editables pour Mario — YouTube / Behance / LinkedIn.
 * Les valeurs renseignées dans l’admin (site_settings) priment sur ce fichier.
 */
export const siteConfig = {
  name: "MARDIGITAL",
  social: {
    youtube: "",
    behance: "https://www.behance.net/mariodesign2",
    linkedin: "",
  },
  /** Image Open Graph par défaut (fichier dans /public). */
  ogImage: "/og-default.png",
} as const;
