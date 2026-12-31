"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Bath, BedDouble, Maximize } from "lucide-react";
import { categoryOf, formatArea, formatPrice, plural, type Property } from "@/lib/properties";

export function PropertyCard({ property: p, wide = false, index = 0, priority = false }: { property: Property; wide?: boolean; index?: number; priority?: boolean }) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -8% 0px" }}
      transition={{ duration: 0.9, delay: (index % 2) * 0.12, ease: [0.22, 1, 0.36, 1] }}
      className="group relative"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-beige md:aspect-auto md:h-[clamp(21rem,38vw,36rem)]">
        <Image
          src={p.images[0].src}
          alt={p.images[0].alt}
          fill
          priority={priority}
          sizes={wide ? "(min-width: 768px) 58vw, 100vw" : "(min-width: 768px) 42vw, 100vw"}
          className="object-cover transition-transform duration-[1.4s] ease-lux group-hover:scale-[1.06]"
        />
        <span className="absolute left-0 top-0 bg-ivory px-4 py-2 text-[0.9rem]">{p.deal === "rent" ? "For rent" : "For sale"}</span>
      </div>
      <div className="mt-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="subtitle">
          <Link href={`/properties/${p.slug}`} className="after:absolute after:inset-0">{p.name}</Link>
        </h3>
        <p className="text-lg">{formatPrice(p)}</p>
      </div>
      <p className="mt-1 text-stone">{categoryOf(p.category).singular} in {p.location}</p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-charcoal/15 pt-4">
        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-[0.975rem]">
          <li className="flex items-center gap-2"><BedDouble size={18} strokeWidth={1.5} aria-hidden />{plural(p.beds, "bed")}</li>
          <li className="flex items-center gap-2"><Bath size={18} strokeWidth={1.5} aria-hidden />{plural(p.baths, "bath")}</li>
          <li className="flex items-center gap-2"><Maximize size={16} strokeWidth={1.5} aria-hidden />{formatArea(p.sqft)}</li>
        </ul>
        <span aria-hidden className="inline-flex items-center gap-2 border-b border-gold pb-0.5 font-medium">
          View details <ArrowRight size={17} className="transition-transform duration-500 ease-lux group-hover:translate-x-1.5" />
        </span>
      </div>
    </motion.article>
  );
}

/** Rows of two that alternate which home gets the larger frame. */
export function PropertyGrid({ items, priorityFirst = false }: { items: Property[]; priorityFirst?: boolean }) {
  return (
    <div className="grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-12 md:gap-y-20">
      {items.map((p, i) => {
        const last = i === items.length - 1 && i % 2 === 0;
        const wide = last || i % 4 === 0 || i % 4 === 3;
        return (
          <div key={p.slug} className={last ? "md:col-span-12" : wide ? "md:col-span-7" : "md:col-span-5"}>
            <PropertyCard property={p} wide={wide} index={i} priority={priorityFirst && i < 2} />
          </div>
        );
      })}
    </div>
  );
}
