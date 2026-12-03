"use client";

import { MessageCircle } from "lucide-react";
import { useTranslations } from "next-intl";

const WHATSAPP_E164 = "22870408432";

export function WhatsAppFab() {
  const t = useTranslations("chrome");
  const href = `https://wa.me/${WHATSAPP_E164}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={t("whatsapp")}
      className="fixed left-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-30 hidden size-12 place-items-center rounded-full bg-[#25D366] text-white shadow-[0_8px_24px_rgba(11,22,48,0.18)] transition hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:left-6 md:bottom-6 md:grid"
    >
      <MessageCircle className="size-5 fill-current" aria-hidden />
    </a>
  );
}
