import type { Metadata } from "next";
import { Listings } from "@/components/Listings";

export const metadata: Metadata = { title: "Homes for sale", description: "Exceptional homes for sale, from city apartments to waterfront estates." };

export default function Page() {
  return <Listings deal="sale" title="Homes to Buy." intro="Homes for sale, each with an advisor who knows the building and the street." />;
}
