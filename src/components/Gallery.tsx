"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { Dialog } from "./Dialog";

export function Gallery({ images, name }: { images: { src: string; alt: string }[]; name: string }) {
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  const step = (d: number) => setI((n) => (n + d + images.length) % images.length);
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  };
  const round = "grid size-12 place-items-center bg-ivory text-charcoal transition-colors hover:bg-gold";

  return (
    <section aria-label={`Photographs of ${name}`} onKeyDown={onKeyDown}>
      <div className="relative h-[62svh] min-h-80 overflow-hidden bg-charcoal md:h-[82svh]">
        <AnimatePresence initial={false}>
          <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}>
            <Image src={images[i].src} alt={images[i].alt} fill priority={i === 0} sizes="100vw" className="object-cover" />
          </motion.div>
        </AnimatePresence>
        <div className="wrap absolute inset-x-0 bottom-6 flex items-center justify-between">
          <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-12 items-center gap-3 bg-ivory px-5 transition-colors hover:bg-gold"><Expand size={17} aria-hidden />View full screen</button>
          <div className="flex gap-px">
            <button type="button" onClick={() => step(-1)} aria-label="Previous photograph" className={round}><ArrowLeft size={20} aria-hidden /></button>
            <button type="button" onClick={() => step(1)} aria-label="Next photograph" className={round}><ArrowRight size={20} aria-hidden /></button>
          </div>
        </div>
      </div>

      <ul className="wrap mt-3 flex gap-3 overflow-x-auto py-1">
        {images.map((im, n) => (
          <li key={im.src} className="w-32 shrink-0 md:w-auto md:flex-1">
            <button type="button" onClick={() => setI(n)} aria-label={`Show photograph ${n + 1}: ${im.alt}`} aria-current={n === i ? "true" : undefined} className="group relative block aspect-[3/2] w-full overflow-hidden bg-beige md:aspect-[5/2]">
              <Image src={im.src} alt="" fill sizes="(min-width: 768px) 30vw, 8rem" className={`object-cover transition duration-700 ease-lux group-hover:scale-105 ${n === i ? "" : "opacity-65 group-hover:opacity-100"}`} />
              {n === i && <motion.span layoutId="thumb" className="absolute inset-x-0 bottom-0 h-1 bg-gold" />}
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={open} onClose={() => setOpen(false)} label={`Photographs of ${name}`} className="m-0 h-dvh w-screen bg-charcoal text-ivory">
        <div className="relative flex h-full flex-col">
          <div className="flex items-center justify-between px-5 py-3 md:px-8">
            <p>{i + 1} of {images.length}</p>
            <button type="button" onClick={() => setOpen(false)} aria-label="Close" className="-mr-3 grid size-12 place-items-center"><X aria-hidden /></button>
          </div>
          <div className="relative min-h-0 flex-1">
            <AnimatePresence initial={false}>
              <motion.div key={i} className="absolute inset-0" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.45 }}>
                <Image src={images[i].src} alt={images[i].alt} fill sizes="100vw" className="object-contain" />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="flex items-center justify-between gap-6 px-5 py-4 md:px-8">
            <p className="text-ivory/85">{images[i].alt}</p>
            <div className="flex gap-px">
              <button type="button" onClick={() => step(-1)} aria-label="Previous photograph" className={round}><ArrowLeft size={20} aria-hidden /></button>
              <button type="button" onClick={() => step(1)} aria-label="Next photograph" className={round}><ArrowRight size={20} aria-hidden /></button>
            </div>
          </div>
        </div>
      </Dialog>
    </section>
  );
}
