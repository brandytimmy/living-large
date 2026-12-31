"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight } from "lucide-react";

// Sample testimonials. Replace with real client words and photographs before launch.
const items = [
  { name: "Camille Okafor", photo: "/images/client-3.jpg", home: "Orchard House", slug: "orchard-house", place: "Greenwich, Connecticut", quote: "They talked us out of two houses before showing us this one. The children picked their rooms in the first five minutes." },
  { name: "Daniel Reyes", photo: "/images/client-2.jpg", home: "The Meridian, 904", slug: "the-meridian-904", place: "Capitol Hill, Seattle", quote: "I had one person to call from start to finish. Every answer was straight, even when it was not the answer I wanted." },
  { name: "Isabel Laurent", photo: "/images/client-1.jpg", home: "Villa Solenne", slug: "villa-solenne", place: "Miami Beach, Florida", quote: "The photographs were beautiful and the house was better. That has never happened to me before." },
];

const slide = {
  enter: (d: number) => ({ x: `${d * 100}%`, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (d: number) => ({ x: `${d * -100}%`, opacity: 0 }),
};

export function Testimonials() {
  const [[i, dir], set] = useState<[number, number]>([0, 1]);
  const go = (d: number) => set(([n]) => [(n + d + items.length) % items.length, d]);
  const t = items[i];
  const btn = "grid size-14 place-items-center border border-charcoal/35 transition-colors duration-300 hover:border-charcoal hover:bg-charcoal hover:text-ivory";

  return (
    <section aria-roledescription="carousel" aria-label="What our clients say" className="overflow-hidden py-24 md:py-36">
      <div className="wrap">
        <div className="flex items-end justify-between gap-6">
          <h2 data-reveal className="title">In Their Words</h2>
          <div className="hidden gap-3 sm:flex">
            <button type="button" className={btn} onClick={() => go(-1)} aria-label="Previous testimonial"><ArrowLeft size={20} aria-hidden /></button>
            <button type="button" className={btn} onClick={() => go(1)} aria-label="Next testimonial"><ArrowRight size={20} aria-hidden /></button>
          </div>
        </div>
        <div data-reveal className="mt-12 grid overflow-hidden md:mt-16" aria-live="polite">
          <AnimatePresence initial={false} custom={dir}>
            <motion.figure
              key={i}
              custom={dir}
              variants={slide}
              initial="enter" animate="center" exit="exit"
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              drag="x" dragConstraints={{ left: 0, right: 0 }} dragElastic={0.12} dragSnapToOrigin
              onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 70) go(info.offset.x < 0 ? 1 : -1); }}
              className="col-start-1 row-start-1 grid touch-pan-y gap-8 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-14"
            >
              <div className="relative aspect-[4/4.4] overflow-hidden bg-beige md:aspect-[4/4.6]">
                <Image src={t.photo} alt={`Portrait of ${t.name}`} fill draggable={false} sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
              </div>
              <div className="flex flex-col justify-between gap-10 md:py-4">
                <blockquote className="font-serif text-[clamp(1.6rem,3vw,2.85rem)] leading-[1.22]">“{t.quote}”</blockquote>
                <figcaption className="border-t border-charcoal/20 pt-6">
                  <p className="text-lg font-medium">{t.name}</p>
                  <p className="text-stone">Bought <Link href={`/properties/${t.slug}`} className="text-charcoal underline decoration-gold underline-offset-4">{t.home}</Link>, {t.place}</p>
                </figcaption>
              </div>
            </motion.figure>
          </AnimatePresence>
        </div>
        <div className="mt-8 flex gap-3 sm:hidden">
          <button type="button" className={btn} onClick={() => go(-1)} aria-label="Previous testimonial"><ArrowLeft size={20} aria-hidden /></button>
          <button type="button" className={btn} onClick={() => go(1)} aria-label="Next testimonial"><ArrowRight size={20} aria-hidden /></button>
        </div>
      </div>
    </section>
  );
}
