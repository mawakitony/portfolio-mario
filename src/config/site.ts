/**
 * Defaults editables pour Mario — réseaux & WhatsApp.
 * Les valeurs renseignées dans l’admin (site_settings) priment pour le footer ;
 * la section Images lit directement ces champs (n’affiche que ceux renseignés).
 */
export const siteConfig = {
  name: "MARDIGITAL",
  social: {
    behance: "https://www.behance.net/mariodesign2",
    instagram: "",
    youtube: "",
    linkedin: "",
    /** Lien wa.me complet, ex. https://wa.me/22870408432 */
    whatsapp: "https://wa.me/22870408432",
  },
  /** Image Open Graph par défaut (fichier dans /public). */
  ogImage: "/og-default.png",
} as const;

export type SiteSocialKey = keyof typeof siteConfig.social;

/** Liens sociaux renseignés, dans l’ordre d’affichage demandé. */
export function getConfiguredSocialLinks(): { key: SiteSocialKey; label: string; href: string }[] {
  const order: { key: SiteSocialKey; label: string }[] = [
    { key: "behance", label: "Behance" },
    { key: "instagram", label: "Instagram" },
    { key: "youtube", label: "YouTube" },
    { key: "linkedin", label: "LinkedIn" },
    { key: "whatsapp", label: "WhatsApp" },
  ];
  return order.flatMap(({ key, label }) => {
    const href = siteConfig.social[key];
    return typeof href === "string" && href.trim().length > 0 ? [{ key, label, href: href.trim() }] : [];
  });
}
