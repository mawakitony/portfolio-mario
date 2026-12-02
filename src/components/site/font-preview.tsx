/**
 * Aperçu temporaire (étape A) — à retirer après le choix de la police display.
 * Syne et Space Grotesk via next/font. Clash Display n'est pas sur Google Fonts.
 */
export function FontPreview() {
  return (
    <section
      id="typo-preview"
      className="scroll-mt-24 border-b border-border bg-secondary/40"
      aria-label="Aperçu des polices display"
    >
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 md:px-10">
        <div>
          <p className="text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase">Option A — Syne</p>
          <p className="font-display-syne mt-4 text-5xl leading-none tracking-tight text-foreground md:text-7xl">
            MARDIGITAL
          </p>
          <p className="font-display-syne mt-3 text-2xl text-brand md:text-3xl">The Brand World</p>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
            Géométrique, affirmée, très « studio créatif ». Bonne présence en grand titre.
          </p>
        </div>
        <div>
          <p className="text-xs font-medium tracking-[0.22em] text-muted-foreground uppercase">
            Option B — Space Grotesk
          </p>
          <p className="font-display-space mt-4 text-5xl leading-none tracking-tight text-foreground md:text-7xl">
            MARDIGITAL
          </p>
          <p className="font-display-space mt-3 text-2xl text-brand md:text-3xl">The Brand World</p>
          <p className="mt-4 max-w-md text-sm leading-6 text-muted-foreground">
            Plus technique et contemporaine. Lisibilité forte, ton digital / motion.
          </p>
        </div>
        <p className="md:col-span-2 text-sm text-muted-foreground">
          Le corps du site reste en Poppins. Dis-moi A (Syne) ou B (Space Grotesk) pour généraliser les titres.
          Clash Display nécessiterait des fichiers locaux (hors Google Fonts) — on pourra l&apos;ajouter ensuite si tu
          fournis les fichiers.
        </p>
      </div>
    </section>
  );
}
