import { z } from "zod";

const emptyToNull = (value: unknown) => {
  if (typeof value !== "string") return value;
  const trimmed = value.trim();
  return trimmed.length === 0 ? null : trimmed;
};

export const testimonialSubmitSchema = z.object({
  name: z.string().trim().min(1).max(120),
  company: z.preprocess(emptyToNull, z.string().max(80).nullable()),
  website: z.preprocess((value) => {
    const next = emptyToNull(value);
    if (typeof next !== "string") return next;
    if (next === "https://" || next === "http://") return null;
    return next;
  }, z.string().max(200).nullable()),
  message: z.string().trim().min(8).max(2000),
  companyWebsite: z.string().optional(),
});

export type TestimonialSubmitInput = z.infer<typeof testimonialSubmitSchema>;

export function composeAuthorRole(input: Pick<TestimonialSubmitInput, "company" | "website">) {
  if (input.company && input.website) return `${input.company} · ${input.website}`;
  return input.company ?? input.website ?? null;
}
