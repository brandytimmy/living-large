"use client";

import { useId, useRef, useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { categories } from "@/lib/properties";
import { fieldsFor, validate, type EnquiryKind, type Errors } from "@/lib/enquiry";
import { site } from "@/lib/site";

const LABELS: Record<string, string> = { name: "Full name", email: "Email address", phone: "Phone number", interest: "Property interest", message: "Message", date: "Preferred date", time: "Preferred time" };
const BUTTON: Record<EnquiryKind, string> = { contact: "Send message", agent: "Send to agent", viewing: "Request viewing" };

export function EnquiryForm({ kind, property, dark = false }: { kind: EnquiryKind; property?: string; dark?: boolean }) {
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"idle" | "sending" | "sent" | "preview" | "demo" | "failed">("idle");
  const fields = fieldsFor(kind);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
    const found = validate(kind, data);
    setErrors(found);
    const first = fields.find((f) => found[f]);
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setState("sending");
    try {
      const res = await fetch("/api/enquiry", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...data, kind, property }) });
      const body = (await res.json()) as { status?: string };
      setState(res.ok ? (body.status === "preview" ? "preview" : "sent") : res.status === 503 ? "demo" : "failed");
    } catch {
      setState("failed");
    }
  }

  if (state === "sent" || state === "preview") {
    return (
      <div role="status" className="py-10">
        <Check size={40} strokeWidth={1.2} aria-hidden className={dark ? "text-gold" : "text-gold-deep"} />
        <p className="subtitle mt-5 font-serif">{state === "sent" ? "Thank you. We have your message." : "The form works, but nothing was sent."}</p>
        <p className="mt-3 max-w-md opacity-80">{state === "sent" ? "An advisor will reply within one working day." : "This is a preview. Set ENQUIRY_WEBHOOK_URL to deliver enquiries to your inbox or CRM."}</p>
      </div>
    );
  }

  const field = (name: string) => {
    const error = errors[name];
    const props = {
      id: `${id}-${name}`, name, className: "field",
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id}-${name}-error` : undefined,
    };
    return (
      <div key={name} className={name === "message" ? "sm:col-span-2" : ""}>
        <label htmlFor={props.id} className="text-[0.975rem] opacity-85">{LABELS[name]}{name === "phone" && " (optional)"}</label>
        {name === "message" ? <textarea {...props} rows={kind === "contact" ? 4 : 3} defaultValue={kind === "agent" && property ? `I would like to know more about ${property}.` : ""} />
          : name === "interest" ? (
            <select {...props} defaultValue="">
              <option value="" disabled>Choose one</option>
              {categories.map((c) => <option key={c.slug}>{c.label}</option>)}
              <option>Selling or letting my home</option>
              <option>Not sure yet</option>
            </select>
          ) : name === "time" ? (
            <select {...props} defaultValue="Morning">{["Morning", "Midday", "Afternoon", "Early evening"].map((t) => <option key={t}>{t}</option>)}</select>
          ) : (
            <input {...props} type={{ email: "email", phone: "tel", date: "date" }[name] ?? "text"} autoComplete={{ name: "name", email: "email", phone: "tel" }[name]} />
          )}
        {error && <p id={`${id}-${name}-error`} className={`mt-2 text-[0.95rem] ${dark ? "text-[#f0a08e]" : "text-[#a3341f]"}`}>{error}</p>}
      </div>
    );
  };

  return (
    <form ref={form} noValidate onSubmit={submit} className={dark ? "on-dark" : ""}>
      <div className="grid gap-x-8 gap-y-7 sm:grid-cols-2">{fields.map(field)}</div>
      <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />
      <div aria-live="assertive">
        {state === "demo" && <p className={`mt-6 ${dark ? "text-[#f0a08e]" : "text-[#a3341f]"}`}>This is a demo website, so your message was not sent.</p>}
        {state === "failed" && <p className={`mt-6 ${dark ? "text-[#f0a08e]" : "text-[#a3341f]"}`}>Your message was not sent. Please call {site.phone} or email {site.email}.</p>}
      </div>
      <button type="submit" disabled={state === "sending"} className={`btn mt-9 w-full disabled:opacity-60 sm:w-auto ${dark ? "btn-gold" : "btn-dark"}`}>
        {state === "sending" ? "Sending" : BUTTON[kind]} <ArrowRight size={18} aria-hidden />
      </button>
    </form>
  );
}
