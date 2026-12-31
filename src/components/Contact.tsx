import { site } from "@/lib/site";
import { EnquiryForm } from "./EnquiryForm";
import { Lines } from "./Lines";
import { SocialIcon } from "./SocialIcon";

export function Contact() {
  const link = "underline decoration-gold decoration-1 underline-offset-[6px] transition-colors hover:text-gold-deep";
  return (
    <section id="contact" className="bg-beige/55 py-24 md:py-36">
      <div className="wrap grid gap-16 lg:grid-cols-[5fr_7fr] lg:gap-24">
        <div>
          <Lines as="h2" className="title" text={["Tell Us How", "You Want to Live."]} />
          <address data-reveal className="mt-10 space-y-6 text-lg not-italic">
            <p><a href={site.phoneHref} className={link}>{site.phone}</a><br /><a href={`mailto:${site.email}`} className={`${link} mt-3 inline-block`}>{site.email}</a></p>
            <p>{site.address.map((l) => <span key={l} className="block">{l}</span>)}</p>
            <p>{site.hours}</p>
          </address>
          <ul data-reveal className="mt-8 flex gap-2">
            {site.social.map((s) => (
              <li key={s.name}><a href={s.href} target="_blank" rel="noreferrer" aria-label={`Living Large on ${s.name}`} className="grid size-11 place-items-center border border-charcoal/35 transition-colors hover:bg-charcoal hover:text-ivory"><SocialIcon name={s.name} /></a></li>
            ))}
          </ul>
        </div>
        <div data-reveal className="bg-ivory p-6 sm:p-10 lg:p-14"><EnquiryForm kind="contact" /></div>
      </div>
    </section>
  );
}
