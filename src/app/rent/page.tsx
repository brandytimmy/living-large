import type { Metadata } from "next";
import { Listings } from "@/components/Listings";

export const metadata: Metadata = { title: "Homes for rent", description: "Distinctive villas, houses and apartments to rent by the month." };

export default function Page() {
  return <Listings deal="rent" title="Homes to Rent." intro="Distinctive places to live by the month, with the same care we give a sale." />;
}
