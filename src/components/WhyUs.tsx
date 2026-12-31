import { Compass, Gem, Handshake, KeyRound } from "lucide-react";
import { Lines } from "./Lines";

const cards = [
  { icon: Gem, title: "Carefully Selected Properties", text: "Every home is visited, measured and questioned before we agree to represent it." },
  { icon: KeyRound, title: "Premium Real Estate Experience", text: "Private viewings at your pace, with paperwork handled quietly in the background." },
  { icon: Handshake, title: "Trusted Property Guidance", text: "Clear advice on price, condition and location, including the parts others skip." },
  { icon: Compass, title: "Personalized Home Search", text: "Tell us how you want to live. We search on and off the market until it fits." },
];

export function WhyUs() {
  return (
    <section aria-labelledby="why" className="bg-charcoal py-24 text-ivory md:py-36">
      <div className="wrap">
        <div id="why"><Lines as="h2" className="title max-w-[16ch]" text={["Looked After", "at Every Step."]} /></div>
        <ul className="mt-14 grid gap-px border border-ivory/15 bg-ivory/15 sm:grid-cols-2 md:mt-20 xl:grid-cols-4">
          {cards.map(({ icon: Icon, title, text }) => (
            <li key={title} className="group relative flex min-h-[19rem] flex-col justify-between gap-12 overflow-hidden bg-charcoal p-7 md:min-h-[24rem] md:p-9">
              <span aria-hidden className="absolute inset-0 origin-bottom scale-y-0 bg-gold transition-transform duration-700 ease-lux group-hover:scale-y-100" />
              <Icon size={38} strokeWidth={1.15} aria-hidden className="relative text-gold transition-colors duration-500 group-hover:text-charcoal" />
              <div data-reveal="fade" className="relative transition-colors duration-500 group-hover:text-charcoal">
                <h3 className="subtitle">{title}</h3>
                <p className="mt-4 opacity-85">{text}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
