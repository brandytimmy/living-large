import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check } from "lucide-react";
import { AgentPanel } from "@/components/AgentPanel";
import { Gallery } from "@/components/Gallery";
import { PropertyGrid } from "@/components/PropertyCard";
import { categoryOf, formatArea, getProperty, properties } from "@/lib/properties";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => properties.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = getProperty((await params).slug);
  if (!p) return {};
  return { title: `${p.name}, ${p.location}`, description: p.description[0], openGraph: { images: [p.images[0].src] } };
}

export default async function Page({ params }: Props) {
  const p = getProperty((await params).slug);
  if (!p) notFound();
  const facts: [string, string][] = [
    ["Bedrooms", String(p.beds)], ["Bathrooms", String(p.baths)], ["Interior", formatArea(p.sqft)],
    ...(p.lot ? [["Land", p.lot] as [string, string]] : []),
    ["Built", String(p.year)], ["Parking", p.parking],
  ];
  const others = properties.filter((o) => o.slug !== p.slug);
  const similar = [...others.filter((o) => o.category === p.category), ...others.filter((o) => o.category !== p.category && o.deal === p.deal)].slice(0, 2);

  return (
    <article className="pt-[4.75rem]">
      <div className="wrap pb-10 pt-10 md:pb-14 md:pt-14">
        <Link href="/properties" className="inline-flex items-center gap-2 py-2 text-stone transition-colors hover:text-charcoal"><ArrowLeft size={17} aria-hidden />All properties</Link>
        <h1 className="display mt-5">{p.name}</h1>
        <p className="mt-4 text-lg text-stone">{categoryOf(p.category).singular} in {p.location}</p>
      </div>

      <Gallery images={p.images} name={p.name} />

      <div className="wrap grid gap-x-16 gap-y-14 py-16 md:py-24 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <div className="order-2 lg:order-1">
          <dl className="grid grid-cols-2 gap-x-6 gap-y-8 border-b border-charcoal/20 pb-12 sm:grid-cols-3">
            {facts.map(([k, v]) => <div key={k}><dt className="text-stone">{k}</dt><dd className="subtitle mt-1 font-serif">{v}</dd></div>)}
          </dl>
          <h2 className="title mt-14 max-w-[18ch]">{p.headline}</h2>
          <div className="mt-8 max-w-[62ch] space-y-5 text-lg">{p.description.map((d) => <p key={d}>{d}</p>)}</div>

          <h2 className="subtitle mt-20">Property features</h2>
          <ul className="mt-6 grid gap-x-10 sm:grid-cols-2">
            {p.features.map((f) => (
              <li key={f.title} data-reveal className="border-t border-charcoal/20 py-6"><h3 className="text-[1.3rem]">{f.title}</h3><p className="mt-2 text-stone">{f.text}</p></li>
            ))}
          </ul>

          <h2 className="subtitle mt-14">Amenities</h2>
          <ul className="mt-6 grid gap-x-10 gap-y-3 sm:grid-cols-2">
            {p.amenities.map((a) => <li key={a} className="flex items-center gap-3"><Check size={18} strokeWidth={1.6} aria-hidden className="shrink-0 text-gold-deep" />{a}</li>)}
          </ul>
        </div>
        <div className="order-1 lg:order-2"><div className="lg:sticky lg:top-28"><AgentPanel property={p} /></div></div>
      </div>

      <section aria-labelledby="similar" className="bg-white py-20 md:py-28">
        <div className="wrap"><h2 id="similar" className="title mb-12">You May Also Like</h2><PropertyGrid items={similar} /></div>
      </section>
    </article>
  );
}
