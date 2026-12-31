"use client";

import { useState } from "react";
import { CalendarDays, MessageSquare, X } from "lucide-react";
import { formatPrice, type Property } from "@/lib/properties";
import { site } from "@/lib/site";
import { Dialog } from "./Dialog";
import { EnquiryForm } from "./EnquiryForm";

export function AgentPanel({ property: p }: { property: Property }) {
  const [open, setOpen] = useState<"viewing" | "agent" | null>(null);
  return (
    <aside aria-label="Price and enquiries" className="bg-charcoal p-7 text-ivory md:p-9">
      <p className="font-serif text-[2.1rem] leading-tight">{formatPrice(p)}</p>
      <p className="mt-2 text-ivory/80">{p.deal === "rent" ? "For rent" : "For sale"} with {p.agent}</p>
      <div className="mt-8 grid gap-3">
        <button type="button" onClick={() => setOpen("viewing")} className="btn btn-gold"><CalendarDays size={18} aria-hidden />Schedule a viewing</button>
        <button type="button" onClick={() => setOpen("agent")} className="btn border-ivory/40 hover:border-gold hover:text-gold"><MessageSquare size={18} aria-hidden />Contact agent</button>
      </div>
      <p className="mt-7 border-t border-ivory/20 pt-5 text-ivory/80">Prefer to talk? <a href={site.phoneHref} className="whitespace-nowrap text-ivory underline decoration-gold underline-offset-4">{site.phone}</a></p>

      <Dialog open={open !== null} onClose={() => setOpen(null)} label={open === "viewing" ? "Schedule a viewing" : "Contact agent"} className="m-auto max-h-[92dvh] w-[min(42rem,calc(100vw-1.5rem))] overflow-y-auto bg-ivory p-6 text-charcoal sm:p-10">
        <div className="mb-8 flex items-start justify-between gap-6">
          <div>
            <h2 className="subtitle">{open === "viewing" ? `Visit ${p.name}` : `Ask ${p.agent}`}</h2>
            <p className="mt-2 text-stone">{open === "viewing" ? "Choose a time that suits you. We will confirm by email." : `Questions about ${p.name}, answered by the person who represents it.`}</p>
          </div>
          <button type="button" onClick={() => setOpen(null)} aria-label="Close" className="-mr-2 -mt-2 grid size-12 shrink-0 place-items-center"><X aria-hidden /></button>
        </div>
        {open && <EnquiryForm kind={open} property={p.name} />}
      </Dialog>
    </aside>
  );
}
