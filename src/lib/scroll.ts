import type Lenis from "lenis";

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => { lenis = l; };

export function scrollToY(y: number, seconds = 1.6) {
  if (lenis) lenis.scrollTo(y, { duration: seconds });
  else window.scrollTo(0, y);
}

/** Glides to nearby sections and jumps to distant ones, rather than racing through the whole page. */
export function scrollToSection(el: HTMLElement) {
  // Lenis may still hold the previous page's height after navigation.
  lenis?.resize();
  const y = el.getBoundingClientRect().top + window.scrollY - 72;
  const far = Math.abs(y - window.scrollY) > window.innerHeight * 4;
  if (lenis) lenis.scrollTo(y, far ? { immediate: true, force: true } : { duration: 1.4, force: true });
  else window.scrollTo(0, y);
}

export function lockScroll(locked: boolean) {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? "hidden" : "";
}
