"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { useReducedMotion } from "@/lib/hooks";

gsap.registerPlugin(ScrollTrigger);

const frames = [
  { src: "/images/terrace-1.jpg", alt: "Terraced modern house above an infinity-edge pool" },
  { src: "/images/canopy-1.jpg", alt: "Timber house glowing at dusk beneath a large tree" },
  { src: "/images/evening.jpg", alt: "Evening light reflected across a long still pool" },
];

/** Full-screen architecture: each frame opens like a sliding door over the last. */
export function Showcase() {
  const root = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const ctx = gsap.context(() => {
      const layers = gsap.utils.toArray<HTMLElement>("[data-frame]");
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 0.6 } });
      layers.forEach((l, i) => {
        const pic = l.querySelector("img");
        tl.fromTo(pic, { scale: 1.22 }, { scale: 1, duration: 1.5 }, Math.max(0, i - 0.5));
        if (i) tl.fromTo(l, { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.7, ease: "power1.inOut" }, i - 0.6);
      });
      gsap.fromTo("[data-copy]", { y: 90 }, { y: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top 70%", end: "top top", scrub: true } });
    }, root);
    return () => ctx.revert();
  }, [reduced]);

  return (
    <section ref={root} data-immersive aria-label="Architecture showcase" className={`relative bg-charcoal text-white ${reduced ? "" : "h-[260svh]"}`}>
      <div className="sticky top-0 h-svh overflow-hidden">
        {(reduced ? frames.slice(2) : frames).map((f) => (
          <div key={f.src} data-frame className="absolute inset-0 overflow-hidden">
            <Image src={f.src} alt={f.alt} fill sizes="100vw" className="object-cover" />
          </div>
        ))}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/20" />
        <div data-copy className="wrap absolute inset-x-0 bottom-[12svh] flex flex-wrap items-end justify-between gap-8">
          <h2 className="display max-w-[13ch]">Your Next Chapter Starts at Home.</h2>
          <Link href="/properties" className="btn btn-gold">Discover Your Dream Home <ArrowRight size={18} aria-hidden /></Link>
        </div>
      </div>
    </section>
  );
}
