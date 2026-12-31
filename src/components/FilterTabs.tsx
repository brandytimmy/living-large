"use client";

import { useId } from "react";
import { motion } from "framer-motion";

export function FilterTabs<T extends string>({ label, value, onChange, options }: {
  label: string;
  value: T;
  onChange: (v: T) => void;
  options: { value: T; label: string }[];
}) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className="-mx-5 flex overflow-x-auto px-5 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0">
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)} className={`relative min-h-12 shrink-0 whitespace-nowrap border-b border-charcoal/20 px-4 transition-colors first:pl-0 md:px-5 ${o.value === value ? "text-charcoal" : "text-stone hover:text-charcoal"}`}>
          {o.label}
          {o.value === value && <motion.span layoutId={id} aria-hidden className="absolute inset-x-0 -bottom-px h-0.5 bg-gold" transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }} />}
        </button>
      ))}
    </div>
  );
}
