import Image from "next/image";
import { Lines } from "./Lines";

const parts = [
  { title: "Our mission", text: "To match people with homes that improve ordinary days: better light in the morning, more room for family, a quieter place to come back to." },
  { title: "Our approach", text: "We begin with how you live, then look for the building. You get a short list, honest notes on every home, and one advisor from first call to final key." },
  { title: "Why choose Living Large", text: "We keep our list small on purpose. It means we know each home well, can answer hard questions about it, and will tell you when it is not the right one." },
];

export function About() {
  return (
    <section id="about" className="bg-white py-24 md:py-36">
      <div className="wrap">
        <Lines as="h2" className="display" text={["More Than Properties.", "A Better Way to Live."]} />

        <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-12 md:gap-8">
          <div className="relative h-[70vw] overflow-hidden md:col-span-7 md:h-[46rem]">
            <Image data-parallax="7" src="/images/white-forms.jpg" alt="White cubic house under a clear sky, a small tree by its entrance" fill sizes="(min-width: 768px) 58vw, 100vw" className="!h-[118%] !-top-[9%] object-cover" />
          </div>
          <div className="flex flex-col justify-between gap-12 md:col-span-5 md:pl-6 lg:pl-12">
            <div data-reveal>
              <h3 className="subtitle">Our story</h3>
              <p className="mt-5 text-xl leading-relaxed">Living Large started with a simple frustration: beautiful homes were being sold like spreadsheets. Square footage first, feeling last.</p>
              <p className="mt-5 text-stone">So we built a different kind of property company. We photograph homes in honest light, write about how they work, and introduce them to people who will care for them. Buying, renting or just starting to look, you deal with someone who has stood in every room.</p>
            </div>
            <div className="relative hidden h-72 overflow-hidden md:block">
              <Image data-parallax="6" src="/images/detail-timber.jpg" alt="Timber fins and dark panels glowing at dusk" fill sizes="38vw" className="!h-[116%] !-top-[8%] object-cover" />
            </div>
          </div>
        </div>

        <div className="mt-16 grid gap-10 md:mt-24 md:grid-cols-3 md:gap-8">
          {parts.map((p) => (
            <div key={p.title} data-reveal className="border-t border-charcoal/25 pt-6">
              <h3 className="subtitle">{p.title}</h3>
              <p className="mt-4 max-w-sm text-stone">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
