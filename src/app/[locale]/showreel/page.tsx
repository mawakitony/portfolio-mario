import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";

export const instant = false;

export default async function ShowreelPage() {
  const locale = await getLocale();
  redirect(`/${locale}/#videos`);
}
