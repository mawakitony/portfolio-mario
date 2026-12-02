"use client";

import { useTranslations } from "next-intl";

export default function SiteError({ reset }: { error: Error; reset: () => void }) {
  const t = useTranslations("errors");

  return (
    <main className="mx-auto flex min-h-[70svh] w-full max-w-7xl flex-col justify-end px-6 py-20 md:px-10">
      <p className="text-xs tracking-[0.22em] text-brand uppercase">Error</p>
      <h1 className="mt-4 font-extrabold tracking-tight text-6xl md:text-8xl">{t("errorTitle")}</h1>
      <p className="mt-4 max-w-md text-muted-foreground">{t("errorBody")}</p>
      <button type="button" onClick={reset} className="mt-8 text-left text-sm underline underline-offset-4">
        {t("errorRetry")}
      </button>
    </main>
  );
}
