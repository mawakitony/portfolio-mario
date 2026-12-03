"use client";

import { GraduationCap, Rocket } from "lucide-react";
import { useTranslations } from "next-intl";
import { SectionLink } from "@/components/site/section-link";
import { cn } from "@/lib/utils";

const WHATSAPP_E164 = "22870408432";

function WhatsAppGlyph({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden>
      <path
        fill="currentColor"
        d="M12.04 2C6.58 2 2.15 6.4 2.15 11.83c0 1.96.52 3.8 1.44 5.4L2 22l4.93-1.55a10 10 0 0 0 5.11 1.4h.01c5.46 0 9.89-4.4 9.89-9.83C21.94 6.4 17.5 2 12.04 2Zm0 17.95h-.01a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-2.93.92.95-2.86-.2-.3a8.07 8.07 0 0 1-1.24-4.3c0-4.47 3.67-8.1 8.18-8.1 4.5 0 8.17 3.63 8.17 8.1 0 4.47-3.67 8.1-8.17 8.1Zm4.48-6.05c-.25-.12-1.46-.72-1.69-.8-.23-.09-.39-.12-.56.12-.16.25-.64.8-.79.97-.14.16-.29.18-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.39-1.72-.14-.25-.02-.38.11-.5.11-.11.25-.29.37-.43.12-.14.16-.25.25-.41.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.4-.42-.56-.42h-.48c-.16 0-.43.06-.66.31-.23.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.16 1.75 2.67 4.24 3.74 1.49.64 2.08.7 2.83.59.43-.07 1.46-.6 1.67-1.17.21-.58.21-1.07.14-1.17-.06-.11-.23-.17-.48-.29Z"
      />
    </svg>
  );
}

export function MobileDock() {
  const t = useTranslations("chrome");
  const whatsappHref = `https://wa.me/${WHATSAPP_E164}`;

  return (
    <nav
      aria-label={t("dockLabel")}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[color-mix(in_srgb,var(--brand-night)_94%,transparent)] px-3 pt-2 pb-[calc(0.55rem+env(safe-area-inset-bottom))] backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-3 gap-1">
        <li>
          <SectionLink
            id="images"
            className="flex flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-white"
          >
            <span className="grid size-10 place-items-center rounded-full bg-brand text-brand-foreground">
              <Rocket className="size-4" aria-hidden />
            </span>
            <span className="text-[0.7rem] font-semibold tracking-wide">{t("dockProject")}</span>
          </SectionLink>
        </li>
        <li>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noreferrer"
            className="flex flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-white"
          >
            <span className="grid size-10 place-items-center rounded-full text-[#25D366]">
              <WhatsAppGlyph className="size-6" />
            </span>
            <span className="text-[0.7rem] font-semibold tracking-wide">{t("dockWhatsapp")}</span>
          </a>
        </li>
        <li>
          <SectionLink
            id="services"
            className={cn("flex flex-col items-center gap-1 rounded-2xl px-2 py-1.5 text-white")}
          >
            <span className="grid size-10 place-items-center rounded-full border border-white/25 text-white">
              <GraduationCap className="size-4" aria-hidden />
            </span>
            <span className="text-[0.7rem] font-semibold tracking-wide">{t("dockTraining")}</span>
          </SectionLink>
        </li>
      </ul>
    </nav>
  );
}
