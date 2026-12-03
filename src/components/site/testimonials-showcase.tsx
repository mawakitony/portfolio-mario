"use client";

import { ChevronDown, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState, useEffect, useEffectEvent, useId, useState } from "react";
import { useRouter } from "@/i18n/navigation";
import type { PublicTestimonial } from "@/lib/portfolio/testimonials";
import { submitTestimonial, type TestimonialState } from "@/lib/testimonials/actions";
import { cn } from "@/lib/utils";

const initialState: TestimonialState = { status: "idle" };

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function TestimonialsShowcase({ items }: { items: PublicTestimonial[] }) {
  const t = useTranslations("trust");
  const [index, setIndex] = useState(0);
  const [expanded, setExpanded] = useState(false);
  const [open, setOpen] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const titleId = useId();

  const active = items[index] ?? null;
  const preview =
    active && !expanded && active.quote.length > 160
      ? `${active.quote.slice(0, 160).trimEnd()}…`
      : active?.quote;

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    setExpanded(false);
  }, [index]);

  return (
    <>
      <div className="mt-12 grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(14rem,0.6fr)] lg:items-end">
        <div className="relative">
          <p className="pointer-events-none absolute -top-8 left-2 font-extrabold text-7xl leading-none text-brand/80 select-none" aria-hidden>
            “
          </p>
          <figure className="relative overflow-hidden rounded-[1.4rem] border border-border bg-card p-6 shadow-[var(--shadow-card)] md:p-8">
            {active ? (
              <>
                <blockquote className="min-h-[7.5rem] text-2xl leading-snug text-foreground italic md:text-3xl">
                  {preview}
                </blockquote>
                {active.quote.length > 160 ? (
                  <button
                    type="button"
                    className="mt-5 inline-flex items-center gap-1 text-xs font-semibold tracking-[0.16em] text-muted-foreground uppercase"
                    onClick={() => setExpanded((value) => !value)}
                  >
                    {expanded ? t("readLess") : t("readMore")}
                    <ChevronDown className={cn("size-3.5 transition", expanded && "rotate-180")} aria-hidden />
                  </button>
                ) : null}
                <figcaption className="mt-8 inline-flex max-w-full flex-col rounded-2xl bg-[var(--brand-night)] px-5 py-4 text-white">
                  <span className="text-base font-bold">{active.authorName}</span>
                  {active.authorRole ? (
                    <span className="mt-1 text-[0.7rem] font-medium tracking-[0.14em] text-white/70 uppercase">
                      {active.authorRole}
                    </span>
                  ) : null}
                  {items.length > 1 ? (
                    <div className="mt-3 flex gap-1.5" aria-hidden>
                      {items.map((item, dotIndex) => (
                        <span
                          key={item.id}
                          className={cn("size-1.5 rounded-full", dotIndex === index ? "bg-white" : "bg-white/35")}
                        />
                      ))}
                    </div>
                  ) : null}
                </figcaption>
              </>
            ) : (
              <p className="text-lg text-muted-foreground">{t("empty")}</p>
            )}
          </figure>
        </div>

        <div className="flex flex-col gap-5">
          {items.length > 0 ? (
            <div className="flex flex-wrap items-center gap-3" role="tablist" aria-label={t("picker")}>
              {items.slice(0, 8).map((item, itemIndex) => {
                const selected = itemIndex === index;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={item.authorName}
                    onClick={() => setIndex(itemIndex)}
                    className={cn(
                      "grid size-12 place-items-center overflow-hidden rounded-full border-2 text-xs font-bold tracking-wide transition",
                      selected
                        ? "border-brand bg-brand/10 text-foreground"
                        : "border-border bg-secondary text-muted-foreground",
                    )}
                  >
                    {initials(item.authorName)}
                  </button>
                );
              })}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => {
              setFormKey((value) => value + 1);
              setOpen(true);
            }}
            className="inline-flex w-fit items-center justify-center rounded-full border border-border bg-background px-5 py-3 text-sm font-semibold text-foreground transition hover:border-brand hover:text-brand"
          >
            {t("leave")}
          </button>
        </div>
      </div>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 sm:items-center"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            className="max-h-[92svh] w-full max-w-lg overflow-y-auto rounded-[1.4rem] border border-border bg-background p-5 shadow-[var(--shadow-card)] md:p-7"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id={titleId} className="font-extrabold tracking-tight text-2xl">
                  {t("formTitle")}
                </h3>
                <p className="mt-2 text-sm text-muted-foreground">{t("formLead")}</p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="grid size-9 shrink-0 place-items-center rounded-full border border-border text-foreground"
                aria-label={t("formClose")}
              >
                <X className="size-4" aria-hidden />
              </button>
            </div>

            <TestimonialForm key={formKey} onSuccess={() => setOpen(false)} />
          </div>
        </div>
      ) : null}
    </>
  );
}

function TestimonialForm({ onSuccess }: { onSuccess: () => void }) {
  const t = useTranslations("trust");
  const router = useRouter();
  const [state, action, pending] = useActionState(submitTestimonial, initialState);
  const closeAfterSuccess = useEffectEvent(onSuccess);

  useEffect(() => {
    if (state.status !== "success") return;
    router.refresh();
    const timer = window.setTimeout(() => closeAfterSuccess(), 700);
    return () => window.clearTimeout(timer);
  }, [state.status, router]);

  if (state.status === "success") {
    return (
      <p role="status" className="mt-8 font-extrabold tracking-tight text-2xl">
        {state.message ?? t("formSuccess")}
      </p>
    );
  }

  return (
    <form action={action} className="mt-6 grid gap-4" noValidate>
      <div className="hidden" aria-hidden="true">
        <input name="company_website" tabIndex={-1} autoComplete="off" />
      </div>
      <Field label={t("formName")} name="name" autoComplete="name" required maxLength={120} />
      <Field label={t("formCompany")} name="company" maxLength={80} />
      <Field label={t("formWebsite")} name="website" placeholder="https://" maxLength={200} />
      <div className="grid gap-2">
        <label htmlFor="testimonial-message" className="text-sm font-medium text-foreground">
          {t("formMessage")}
        </label>
        <textarea
          id="testimonial-message"
          name="message"
          required
          rows={5}
          maxLength={2000}
          className="rounded-lg border border-border bg-card px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/40"
        />
      </div>
      {state.status === "error" && state.message ? (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      ) : null}
      <button
        type="submit"
        disabled={pending}
        className="mt-1 inline-flex h-12 w-full items-center justify-center rounded-full bg-[var(--brand-night)] text-sm font-semibold text-white transition hover:bg-brand disabled:opacity-60"
      >
        {pending ? t("formSending") : t("formSend")}
      </button>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  autoComplete,
  required,
  maxLength,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  maxLength: number;
  placeholder?: string;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={`testimonial-${name}`} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={`testimonial-${name}`}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        className="h-11 rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/40"
      />
    </div>
  );
}
