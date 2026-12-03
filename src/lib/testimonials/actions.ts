"use server";

import { updateTag } from "next/cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { composeAuthorRole, testimonialSubmitSchema } from "@/lib/testimonials/schema";

export type TestimonialState = {
  status: "idle" | "success" | "error";
  message?: string;
};

export async function submitTestimonial(
  _state: TestimonialState,
  formData: FormData,
): Promise<TestimonialState> {
  const parsed = testimonialSubmitSchema.safeParse({
    name: formData.get("name"),
    company: formData.get("company"),
    website: formData.get("website"),
    message: formData.get("message"),
    companyWebsite: formData.get("company_website"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message: "Vérifie les champs. Le message doit rester lisible et complet.",
    };
  }

  if (parsed.data.companyWebsite) {
    return { status: "success" };
  }

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from("testimonials").insert({
    author_name: parsed.data.name,
    author_role: composeAuthorRole(parsed.data),
    quote: parsed.data.message,
    status: "published",
    sort_order: 0,
    project_id: null,
  });

  if (error) {
    console.error("testimonial", error.code);
    return {
      status: "error",
      message: "Le témoignage n'a pas pu être publié. Réessaie dans un instant.",
    };
  }

  updateTag("testimonials");

  return {
    status: "success",
    message: "Merci. Votre témoignage est publié.",
  };
}
