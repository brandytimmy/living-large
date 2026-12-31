"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { categories, properties, type Category } from "@/lib/properties";
import { FilterTabs } from "./FilterTabs";
import { Lines } from "./Lines";
import { PropertyGrid } from "./PropertyCard";

export function Featured() {
  const [type, setType] = useState<Category | "all">("all");
  const items = type === "all" ? properties.slice(0, 4) : properties.filter((p) => p.category === type);
  return (
    <section id="featured" className="py-24 md:py-36">
      <div className="wrap">
        <div className="grid items-end gap-8 lg:grid-cols-[1.4fr_1fr]">
          <Lines as="h2" className="title" text={["Spaces That", "Inspire Living."]} />
          <p data-reveal className="max-w-md text-lg text-stone lg:justify-self-end">A small collection of homes with character, each visited in person before it joins the list.</p>
        </div>
        <div data-reveal className="mt-12">
          <FilterTabs label="Property type" value={type} onChange={setType} options={[{ value: "all", label: "All" }, ...categories.map((c) => ({ value: c.slug, label: c.label }))]} />
        </div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={type} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="mt-12">
            <PropertyGrid items={items} />
          </motion.div>
        </AnimatePresence>
        <div className="mt-16 flex justify-center">
          <Link href="/properties" className="btn btn-line">View all properties <ArrowRight size={18} aria-hidden /></Link>
        </div>
      </div>
    </section>
  );
}
