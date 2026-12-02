/**
 * Force le thème cuivre admin indépendamment du mode clair/sombre du site public.
 */
export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return <div className="dark min-h-svh bg-background text-foreground">{children}</div>;
}
