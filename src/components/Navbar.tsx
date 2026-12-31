"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { nav, site } from "@/lib/site";
import { Dialog } from "./Dialog";
import { Logo } from "./Logo";

export function Navbar() {
  const pathname = usePathname();
  const [mode, setMode] = useState<"clear" | "veil" | "solid">("clear");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // Clear at the top, a dark blur over full-screen scenes, solid ivory over the page.
    const update = () => {
      const over = [...document.querySelectorAll("#experience, [data-immersive]")].some((el) => {
        const r = el.getBoundingClientRect();
        return r.top < 38 && r.bottom > 38;
      });
      setMode(window.scrollY < 24 ? "clear" : over ? "veil" : "solid");
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  const light = pathname === "/" && mode !== "solid";
  const skin =
    mode === "clear" ? "bg-transparent" : mode === "veil" ? "bg-charcoal/25 backdrop-blur-md" : "bg-ivory/90 shadow-[0_1px_0_rgb(23_23_23/.1)] backdrop-blur-md";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${skin} ${light ? "text-white" : "text-charcoal"}`}>
      <div className="wrap flex h-[4.75rem] items-center justify-between gap-6">
        <Link href="/" aria-label="Living Large, home" className="py-2"><Logo /></Link>
        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-8 text-[0.975rem]">
            {nav.map((n) => {
              const current = !n.href.includes("#") && pathname === n.href;
              return (
                <li key={n.href}>
                  <Link href={n.href} aria-current={current ? "page" : undefined} className="group relative block py-3">
                    {n.label}
                    <span aria-hidden className={`absolute inset-x-0 bottom-2 h-px origin-left bg-gold transition-transform duration-500 ease-lux ${current ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/properties" className="btn btn-gold hidden !min-h-11 !px-5 !py-2 sm:inline-flex">Find Your Home</Link>
          <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" aria-haspopup="dialog" className="-mr-3 grid size-12 place-items-center lg:hidden"><Menu aria-hidden /></button>
        </div>
      </div>

      <Dialog open={open} onClose={() => setOpen(false)} label="Menu" className="m-0 h-dvh w-screen bg-charcoal text-ivory">
        <div className="wrap flex min-h-full flex-col pb-8">
          <div className="flex h-[4.75rem] items-center justify-between">
            <Logo />
            <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="-mr-3 grid size-12 place-items-center"><X aria-hidden /></button>
          </div>
          <ul className="my-auto py-8">
            {nav.map((n, i) => (
              <motion.li key={n.href} initial={{ opacity: 0, y: 28 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.08 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}>
                <Link href={n.href} onClick={() => setOpen(false)} className="block py-2 font-serif text-[2.4rem] leading-tight hover:text-gold">{n.label}</Link>
              </motion.li>
            ))}
          </ul>
          <Link href="/properties" onClick={() => setOpen(false)} className="btn btn-gold w-full">Find Your Home</Link>
          <a href={site.phoneHref} className="mt-4 py-2 text-center text-ivory/80">{site.phone}</a>
        </div>
      </Dialog>
    </header>
  );
}
