"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import type { HouseScene } from "@/house/scene";
import { useReducedMotion } from "@/lib/hooks";
import { scrollToY } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);

const OPENING = ["Every Dream", "Begins Somewhere."];
const CLOSING = ["Built for Living.", "Designed for You."];

/** `at` is where the rail marker jumps to; `show` is when the caption is on screen. */
const CHAPTERS = [
  { name: "Land", at: 0, from: 0, still: 1 },
  { name: "Foundation", at: 0.175, from: 0.115, show: [0.125, 0.225], text: "Ground is opened, steel is laid and concrete is poured. Everything above depends on this.", still: 2 },
  { name: "Structure", at: 0.345, from: 0.24, show: [0.25, 0.405], text: "Walls climb, stone is set block by block, and the upper floor is craned into place.", still: 3 },
  { name: "Roof", at: 0.5, from: 0.42, show: [0.43, 0.56], text: "The roof closes over. Timber, glass and garden turn a structure into a house.", still: 4 },
  { name: "Interior", at: 0.69, from: 0.58, show: [0.595, 0.8], text: "Doors open. Oak, linen, marble and light arrive, room by room.", still: 5 },
  { name: "Home", at: 1, from: 0.84, still: 6 },
] as const;

export function HouseExperience() {
  const reduced = useReducedMotion();
  const [failed, setFailed] = useState(false);
  return reduced || failed ? <StillStory /> : <ScrollStory onFail={() => setFailed(true)} />;
}

function ScrollStory({ onFail }: { onFail: () => void }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const [chapter, setChapter] = useState(0);
  const fail = useRef(onFail);

  useEffect(() => {
    const el = root.current!, cv = canvas.current!;
    let scene: HouseScene | null = null;
    let cancelled = false, active = true, chap = 0;
    const state = { p: 0 };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: 0.7 },
        onUpdate: () => {
          scene?.setProgress(state.p);
          let c = 0;
          CHAPTERS.forEach((x, i) => { if (state.p >= x.from) c = i; });
          if (c !== chap) setChapter((chap = c));
        },
      });
      tl.to(state, { p: 1, duration: 1 }, 0);
      tl.to("[data-opening]", { autoAlpha: 0, y: -60, duration: 0.035 }, 0.035);
      tl.to("[data-cue]", { autoAlpha: 0, duration: 0.015 }, 0.005);
      CHAPTERS.forEach((c, i) => {
        if (!("show" in c)) return;
        const t = `[data-caption="${i}"]`;
        tl.fromTo(t, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.02 }, c.show[0]);
        tl.to(t, { autoAlpha: 0, y: -30, duration: 0.018 }, c.show[1] - 0.018);
      });
      tl.fromTo("[data-closing] [data-row] > span", { y: 0, yPercent: 110 }, { y: 0, yPercent: 0, duration: 0.035, stagger: 0.012, ease: "power2.out" }, 0.925);
      tl.fromTo("[data-closing-cta]", { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.02 }, 0.965);
      tl.fromTo("[data-closing-scrim]", { opacity: 0 }, { opacity: 1, duration: 0.05 }, 0.9);
    }, el);

    const io = new IntersectionObserver(([e]) => { active = e.isIntersecting; scene?.setActive(active); });
    io.observe(el);
    const ro = new ResizeObserver(() => scene?.resize());
    ro.observe(cv);

    // The 3D code is only fetched here, after the page itself is interactive.
    import("@/house/scene")
      .then(({ createHouseScene }) => {
        if (cancelled) return;
        scene = createHouseScene(cv, { ambient: true });
        scene.setProgress(state.p);
        scene.setActive(active);
        if (process.env.NODE_ENV !== "production") (window as unknown as { __house: HouseScene }).__house = scene;
        return scene.ready.then(() => { if (!cancelled) setReady(true); });
      })
      .catch((err) => {
        console.warn("3D view unavailable, showing stills instead.", err);
        if (!cancelled) fail.current();
      });

    return () => {
      cancelled = true;
      io.disconnect();
      ro.disconnect();
      ctx.revert();
      scene?.dispose();
    };
  }, []);

  const jump = (at: number) => {
    const el = root.current!;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + at * (el.offsetHeight - window.innerHeight), 2.2);
  };

  return (
    <section ref={root} id="experience" aria-label="A house built from the ground up as you scroll" className="relative h-[820svh] bg-[#e9c9a3] md:h-[1000vh]">
      <div className="sticky top-0 h-svh overflow-hidden text-white">
        <div className="absolute inset-0"><Image src="/stages/1.webp" alt="" fill priority sizes="100vw" className="object-cover" /></div>
        <canvas ref={canvas} aria-hidden className={`absolute inset-0 h-full w-full transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"}`} />

        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/35 to-transparent" />
        <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
        <div aria-hidden data-closing-scrim className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/45 via-black/5 to-transparent opacity-0" />

        <div data-opening className="wrap absolute inset-x-0 bottom-[13svh]">
          <h1 className="display">
            {OPENING.map((l, i) => (
              <span key={l} className="block overflow-hidden pb-[0.12em] -mb-[0.12em]">
                <motion.span className="block" initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1.4, delay: 0.25 + i * 0.14, ease: [0.22, 1, 0.36, 1] }}>{l}</motion.span>
              </span>
            ))}
          </h1>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2, delay: 0.9 }} className="mt-5 max-w-md text-lg text-white/90">
            Scroll to raise a house from open ground, one stage at a time.
          </motion.p>
        </div>

        <div data-cue aria-hidden className="absolute bottom-0 left-1/2 h-[8svh] w-px overflow-hidden bg-white/25">
          <motion.span className="block h-1/2 w-full bg-gold" animate={{ y: ["-100%", "200%"] }} transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }} />
        </div>

        {CHAPTERS.map((c, i) => "show" in c && (
          <div key={c.name} data-caption={i} className="wrap invisible absolute inset-x-0 bottom-[11svh] opacity-0">
            <h2 className="title">{c.name}</h2>
            <p className="mt-3 max-w-[26rem] text-lg text-white/90">{c.text}</p>
          </div>
        ))}

        <div data-closing className="wrap pointer-events-none absolute inset-x-0 bottom-[11svh]">
          <h2 className="display">
            {CLOSING.map((l) => (
              <span key={l} data-row className="block overflow-hidden pb-[0.14em] -mb-[0.14em]"><span className="block" style={{ transform: "translateY(110%)" }}>{l}</span></span>
            ))}
          </h2>
          <div data-closing-cta className="invisible mt-8 opacity-0">
            <Link href="/properties" className="btn btn-gold pointer-events-auto">Explore Our Properties <ArrowRight size={18} aria-hidden /></Link>
          </div>
        </div>

        <nav aria-label="Construction stages" className="absolute right-[clamp(0.5rem,3vw,3rem)] top-1/2 -translate-y-1/2">
          <ol className="flex flex-col">
            {CHAPTERS.map((c, i) => (
              <li key={c.name}>
                <button type="button" onClick={() => jump(c.at)} aria-label={`Go to ${c.name}`} aria-current={chapter === i ? "step" : undefined} className="group flex min-h-11 w-full items-center justify-end gap-3 pl-4 text-[0.9rem]">
                  <span className={`hidden [text-shadow:0_1px_8px_rgb(0_0_0/.6)] transition-opacity duration-500 md:block ${chapter === i ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>{c.name}</span>
                  <span aria-hidden className={`h-0.5 shadow-[0_0_6px_rgb(0_0_0/.45)] transition-all duration-500 ${chapter === i ? "w-9 bg-gold" : "w-4 bg-white/75 group-hover:w-6"}`} />
                </button>
              </li>
            ))}
          </ol>
        </nav>

        <div role="status" className={`absolute bottom-6 right-[clamp(1.25rem,4.5vw,4.5rem)] text-sm text-white/90 transition-opacity duration-700 ${ready ? "opacity-0" : "opacity-100"}`}>
          {ready ? "" : "Preparing the site"}
        </div>
      </div>
    </section>
  );
}

/** Reduced motion, or no WebGL: the same six scenes as still images. */
function StillStory() {
  const steps = CHAPTERS.slice(1, 5);
  return (
    <section id="experience" aria-label="A house, from open ground to finished home" className="bg-charcoal text-white">
      <div className="relative flex min-h-svh items-end">
        <Image src="/stages/1.webp" alt="An empty meadow at sunrise with one large tree" fill priority sizes="100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/30" />
        <h1 className="display wrap relative pb-[13svh]">{OPENING.map((l) => <span key={l} className="block">{l}</span>)}</h1>
      </div>
      <ol className="wrap grid gap-x-8 gap-y-16 py-24 md:grid-cols-2">
        {steps.map((c) => (
          <li key={c.name}>
            <div className="relative aspect-[16/10] overflow-hidden"><Image src={`/stages/${c.still}.webp`} alt={`The house at the ${c.name.toLowerCase()} stage`} fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" /></div>
            <h2 className="subtitle mt-5">{c.name}</h2>
            <p className="mt-2 max-w-md text-white/80">{"text" in c ? c.text : ""}</p>
          </li>
        ))}
      </ol>
      <div className="relative flex min-h-svh items-end">
        <Image src="/stages/6.webp" alt="The finished house at dusk, lit from within, with pool and garden" fill sizes="100vw" className="object-cover" />
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
        <div className="wrap relative pb-[11svh]">
          <h2 className="display">{CLOSING.map((l) => <span key={l} className="block">{l}</span>)}</h2>
          <Link href="/properties" className="btn btn-gold mt-8">Explore Our Properties <ArrowRight size={18} aria-hidden /></Link>
        </div>
      </div>
    </section>
  );
}
