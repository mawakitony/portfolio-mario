# Changelog — Refonte portfolio MARDIGITAL (A → E)

## Résumé

Refonte bilingue FR/EN du site public, sans casser likes, médias signés, contact, galerie, services, admin ni SEO existant. Branche `refonte-portfolio`.

## A — Fondations

- Thème clair / sombre (`next-themes`) avec tokens studio et accent `#2078CF`
- Typographie Poppins (400 / 500 / 700 / 800)
- Routing localisé `/fr` et `/en` (`next-intl`, préfixe toujours présent)
- Redirections 301 des anciennes URLs vers `/fr/...`
- Admin inchangé côté identité visuelle cuivrée

## B — Contenu & i18n

- Messages FR/EN pour navigation, sections, meta
- Champs projet bilingues (migration SQL proposée, application manuelle)
- Admin : libellés EN côté édition quand disponibles
- Contenu inventé interdit (bio, stats, témoignages)

## C — Motion & expérience

- Animations premium (Motion LazyMotion, reveals, parallax léger)
- Lenis + curseur custom **desktop uniquement**
- Hero, marquee métiers / apps, bande vidéo, galerie
- Correctifs preview : icônes apps, redesign vidéos, palette light, perf mobile
- Logos apps : Adobe/CapCut visibles ; vMix officiel (clair / invert sombre) ; DaVinci en texte en attendant le fichier Blackmagic

## D — Sections complémentaires

- Processus (étapes)
- Stats (masquées si vides)
- Témoignages publiés (masqués si vides)
- FAB WhatsApp
- CTA « Collaborer »

## E — Finalisation avant merge

- `preview-shots/` ignoré (captures locales hors repo)
- SEO : `sitemap.xml` FR/EN + hreflang, `robots.txt`, metadata / OG traduits par page, image OG par défaut (`/og-default.png`)
- Pages 404 et erreur stylées FR/EN
- Vérification redirections 301 + liens internes localisés
- Liens sociaux YouTube / Behance / LinkedIn centralisés dans `src/config/site.ts` (surchargeables via admin)
- Aucune nouvelle variable d’environnement requise

## Variables d’environnement (production)

Inchangées par rapport à avant la refonte :

| Variable | Usage |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | URL API du projet Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clé publique (anon) |
| `NEXT_PUBLIC_SITE_URL` | URL canonique du site (sitemap, OG, robots) |
| `SUPABASE_SECRET_KEY` | Serveur uniquement (ne jamais exposer côté client) |

Aucune variable nouvelle n’est requise pour déployer cette branche.

## Hors scope / à faire côté client

- Exécuter la migration SQL i18n projets si pas encore fait
- Fichier showreel définitif à fournir
- Remplir YouTube / LinkedIn (et ajuster Behance) dans `src/config/site.ts` ou l’admin
