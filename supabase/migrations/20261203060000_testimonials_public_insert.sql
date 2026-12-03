-- Permet aux visiteurs de publier un témoignage (affichage immédiat).
drop policy if exists testimonials_public_insert on public.testimonials;

create policy testimonials_public_insert
  on public.testimonials
  for insert
  to anon, authenticated
  with check (
    status = 'published'
    and char_length(author_name) between 1 and 120
    and char_length(quote) between 1 and 2000
    and (author_role is null or char_length(author_role) <= 160)
    and project_id is null
    and sort_order = 0
  );
