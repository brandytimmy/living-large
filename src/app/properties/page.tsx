import type { Metadata } from "next";
import { Listings } from "@/components/Listings";
import { categories } from "@/lib/properties";

export const metadata: Metadata = { title: "Properties", description: "Mansions, villas, waterfront homes, family houses and apartments for sale and rent." };

export default async function Page({ searchParams }: { searchParams: Promise<{ type?: string | string[] }> }) {
  const { type } = await searchParams;
  const initial = categories.find((c) => c.slug === type)?.slug ?? "all";
  return <Listings key={initial} title="Find Your Home." intro="Every home we currently represent, for sale and for rent." initialType={initial} />;
}
