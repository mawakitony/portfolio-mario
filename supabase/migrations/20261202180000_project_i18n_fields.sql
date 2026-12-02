-- Proposed only — do not apply automatically.
-- Adds optional English fields for published project copy.
-- Fallback rule in the app: title_en ?? title, description_en ?? description, excerpt_en ?? excerpt.

alter table public.projects
  add column if not exists title_en text,
  add column if not exists excerpt_en text,
  add column if not exists description_en text,
  add column if not exists seo_title_en text,
  add column if not exists seo_description_en text;

alter table public.services
  add column if not exists title_en text,
  add column if not exists summary_en text,
  add column if not exists body_en text;

alter table public.categories
  add column if not exists name_en text,
  add column if not exists description_en text;

comment on column public.projects.title_en is 'Optional English title; UI falls back to title';
comment on column public.projects.excerpt_en is 'Optional English excerpt; UI falls back to excerpt';
comment on column public.projects.description_en is 'Optional English description; UI falls back to description';
