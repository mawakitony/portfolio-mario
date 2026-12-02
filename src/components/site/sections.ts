export const siteSectionIds = ["accueil", "images", "videos", "services", "apropos", "contact"] as const;

export type SiteSectionId = (typeof siteSectionIds)[number];

export const siteSectionMessageKeys = {
  accueil: "home",
  images: "images",
  videos: "videos",
  services: "services",
  apropos: "about",
  contact: "contact",
} as const satisfies Record<SiteSectionId, string>;
