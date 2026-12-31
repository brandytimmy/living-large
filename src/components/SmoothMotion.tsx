"use client";

import { useEffect, useLayoutEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { MotionConfig } from "framer-motion";
import { useReducedMotion } from "@/lib/hooks";
import { scrollToSection, setLenis } from "@/lib/scroll";

gsap.registerPlugin(ScrollTrigger);
const useIsoLayout = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Smooth scrolling plus the shared entrance, headline and parallax animations. */
export function SmoothMotion({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
    setLenis(lenis);
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      setLenis(null);
    };
  }, [reduced]);

  useIsoLayout(() => {
    if (reduced) return;
    document.documentElement.classList.add("reveal-ready");
    const ctx = gsap.context(() => {
      ScrollTrigger.batch("[data-reveal]", {
        start: "top 88%",
        once: true,
        onEnter: (els) => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, ease: "power3.out", stagger: 0.1, overwrite: true }),
      });
      gsap.utils.toArray<HTMLElement>("[data-lines]").forEach((el) => {
        gsap.fromTo(el.querySelectorAll("[data-line] > span"), { y: 0, yPercent: 110 }, {
          yPercent: 0, duration: 1.25, ease: "power4.out", stagger: 0.12,
          scrollTrigger: { trigger: el, start: "top 86%", once: true },
        });
      });
      gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
        const amount = Number(el.dataset.parallax) || 10;
        gsap.fromTo(el, { yPercent: -amount }, {
          yPercent: amount, ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    return () => {
      ctx.revert();
      document.documentElement.classList.remove("reveal-ready");
    };
  }, [pathname, reduced]);

  // Section links on the page we are already on. The short delay lets the mobile menu release its scroll lock.
  useEffect(() => {
    if (pathname !== "/") return;
    const onClick = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const href = (e.target as Element).closest?.("a")?.getAttribute("href");
      const section = href?.startsWith("/#") ? document.getElementById(href.slice(2)) : null;
      if (!section) return;
      e.preventDefault();
      window.history.pushState(null, "", href);
      window.setTimeout(() => scrollToSection(section), 80);
    };
    document.addEventListener("click", onClick, true);
    // Arriving from another page with a section in the address.
    const arriving = window.location.hash ? document.getElementById(window.location.hash.slice(1)) : null;
    const timer = arriving ? window.setTimeout(() => scrollToSection(arriving), 250) : 0;
    return () => {
      document.removeEventListener("click", onClick, true);
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
