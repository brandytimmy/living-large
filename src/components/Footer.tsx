import Link from "next/link";
import { categories } from "@/lib/properties";
import { nav, site } from "@/lib/site";
import { Logo } from "./Logo";
import { SocialIcon } from "./SocialIcon";

export function Footer() {
  const link = "inline-block py-1.5 text-ivory/80 transition-colors hover:text-gold";
  return (
    <footer className="overflow-hidden bg-charcoal text-ivory">
      <div className="wrap pt-20 md:pt-28">
        <div className="grid gap-12 sm:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1.2fr_1.3fr]">
          <div>
            <Logo />
            <p className="mt-6 max-w-xs text-ivory/80">Exceptional homes for sale and rent, chosen for how they feel to live in.</p>
            <ul className="mt-6 flex gap-2">
              {site.social.map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noreferrer" aria-label={`Living Large on ${s.name}`} className="grid size-11 place-items-center border border-ivory/25 transition-colors hover:border-gold hover:text-gold"><SocialIcon name={s.name} /></a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Footer">
            <h2 className="text-lg">Explore</h2>
            <ul className="mt-4">{nav.map((n) => <li key={n.href}><Link href={n.href} className={link}>{n.label}</Link></li>)}</ul>
          </nav>
          <nav aria-label="Property categories">
            <h2 className="text-lg">Properties</h2>
            <ul className="mt-4">{categories.map((c) => <li key={c.slug}><Link href={`/properties?type=${c.slug}`} className={link}>{c.label}</Link></li>)}</ul>
          </nav>
          <div>
            <h2 className="text-lg">Contact</h2>
            <address className="mt-4 not-italic text-ivory/80">
              {site.address.map((l) => <span key={l} className="block py-0.5">{l}</span>)}
              <a href={site.phoneHref} className={`${link} block`}>{site.phone}</a>
              <a href={`mailto:${site.email}`} className={`${link} block`}>{site.email}</a>
            </address>
          </div>
        </div>
        <p className="mt-20 border-t border-ivory/15 pt-6 text-[0.95rem] text-ivory/70">© {new Date().getFullYear()} Living Large. A concept website built with Claude: the agency, homes, prices, agents and testimonials are fictional.</p>
      </div>
      <p aria-hidden className="mt-6 select-none whitespace-nowrap text-center font-serif text-[12.3vw] uppercase leading-[0.76] tracking-[-0.01em] text-[#2b2925]">Living Large</p>
    </footer>
  );
}
