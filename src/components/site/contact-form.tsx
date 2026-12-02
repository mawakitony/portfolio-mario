"use client";

import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { MotionReveal } from "@/components/site/motion/motion-reveal";
import { Button } from "@/components/ui/button";
import { sendContactMessage, type ContactState } from "@/lib/contact/actions";

const initialState: ContactState = { status: "idle" };

export function ContactForm() {
  const t = useTranslations("contact");
  const [state, action, pending] = useActionState(sendContactMessage, initialState);

  if (state.status === "success") {
    return (
      <p role="status" className="font-extrabold tracking-tight text-4xl">
        {state.message ?? t("success")}
      </p>
    );
  }

  return (
    <form action={action} className="grid gap-5" noValidate>
      <div className="hidden" aria-hidden="true">
        <input name="company_website" tabIndex={-1} autoComplete="off" />
      </div>
      <MotionReveal variant="staggerDropDown" delay={0}>
        <Field label={t("name")} name="name" autoComplete="name" required maxLength={120} />
      </MotionReveal>
      <MotionReveal variant="staggerDropDown" delay={0.1}>
        <Field label={t("email")} name="email" type="email" autoComplete="email" required maxLength={320} />
      </MotionReveal>
      <MotionReveal variant="staggerDropDown" delay={0.2}>
        <Field label={t("phone")} name="phone" type="tel" autoComplete="tel" maxLength={40} />
      </MotionReveal>
      <MotionReveal variant="staggerDropDown" delay={0.3}>
        <Field label={t("subject")} name="subject" maxLength={160} />
      </MotionReveal>
      <MotionReveal variant="staggerDropDown" delay={0.4}>
      <div className="grid gap-2">
        <label htmlFor="message" className="text-sm font-medium text-foreground">
          {t("message")}
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={6}
          maxLength={5000}
          className="rounded-lg border border-border bg-card px-3 py-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/40"
        />
      </div>
      </MotionReveal>
      {state.message ? (
        <p role="alert" className="text-sm text-destructive">
          {state.message}
        </p>
      ) : null}
      <MotionReveal variant="fadeScale" delay={0.5}>
      <Button type="submit" disabled={pending} className="motion-safe:transition-transform motion-safe:hover:scale-[1.03] motion-safe:active:scale-[0.98]">
        {pending ? t("sending") : t("send")}
      </Button>
      </MotionReveal>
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
}: {
  label: string;
  name: string;
  type?: string;
  autoComplete?: string;
  required?: boolean;
  maxLength: number;
}) {
  return (
    <div className="grid gap-2">
      <label htmlFor={name} className="text-sm font-medium text-foreground">
        {label}
      </label>
      <input
        id={name}
        name={name}
        type={type}
        autoComplete={autoComplete}
        required={required}
        maxLength={maxLength}
        className="h-11 rounded-lg border border-border bg-card px-3 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-brand focus-visible:ring-3 focus-visible:ring-brand/40"
      />
    </div>
  );
}
