"use client";

import { useLocale } from "next-intl";
import { usePathname } from "@/i18n/navigation";

export function SectionLink({
  id,
  className,
  children,
  onNavigate,
  current,
}: {
  id: string;
  className?: string;
  children: React.ReactNode;
  onNavigate?: () => void;
  current?: boolean;
}) {
  const pathname = usePathname();
  const locale = useLocale();
  const href = `/${locale}#${id}`;
  const onHome = pathname === "/";

  return (
    <a
      href={href}
      className={className}
      aria-current={current ? "true" : undefined}
      onClick={(event) => {
        const target = document.getElementById(id);
        if (onHome && target) {
          event.preventDefault();
          const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
        }
        onNavigate?.();
      }}
    >
      {children}
    </a>
  );
}
