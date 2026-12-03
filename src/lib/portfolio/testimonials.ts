import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { publicContentCache } from "@/lib/content/public-cache";
import { createSupabasePublicClient } from "@/lib/supabase/public";

const testimonialSchema = z.object({
  id: z.string(),
  author_name: z.string(),
  author_role: z.string().nullable(),
  quote: z.string(),
  sort_order: z.number(),
});

export type PublicTestimonial = {
  id: string;
  authorName: string;
  authorRole: string | null;
  quote: string;
};

export type LoadResult<T> = { ok: true; data: T } | { ok: false };

export async function getPublishedTestimonials(): Promise<LoadResult<PublicTestimonial[]>> {
  "use cache";
  cacheTag("testimonials");
  cacheLife(publicContentCache);

  const supabase = createSupabasePublicClient();
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, author_name, author_role, quote, sort_order")
    .eq("status", "published")
    .order("created_at", { ascending: false })
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("testimonials", error.code);
    return { ok: false };
  }

  const parsed = z.array(testimonialSchema).safeParse(data ?? []);
  if (!parsed.success) {
    console.error("testimonials.shape");
    return { ok: false };
  }

  return {
    ok: true,
    data: parsed.data.map((row) => ({
      id: row.id,
      authorName: row.author_name,
      authorRole: row.author_role,
      quote: row.quote,
    })),
  };
}
