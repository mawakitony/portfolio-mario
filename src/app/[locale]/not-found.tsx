import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("errors");

  return (
    <main className="mx-auto flex min-h-[70svh] w-full max-w-7xl flex-col justify-end px-6 py-20 md:px-10">
      <p className="text-xs tracking-[0.22em] text-brand uppercase">{t("notFoundCode")}</p>
      <h1 className="mt-4 font-extrabold tracking-tight text-6xl md:text-8xl">{t("notFoundTitle")}</h1>
      <p className="mt-4 max-w-md text-muted-foreground">{t("notFoundBody")}</p>
      <Link href="/" className="mt-8 text-sm underline underline-offset-4">
        {t("notFoundHome")}
      </Link>
    </main>
  );
}
