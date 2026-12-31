export const categories = [
  { slug: "luxury-mansions", label: "Luxury Mansions", singular: "Luxury mansion" },
  { slug: "modern-apartments", label: "Modern Apartments", singular: "Modern apartment" },
  { slug: "family-homes", label: "Family Homes", singular: "Family home" },
  { slug: "waterfront", label: "Waterfront Properties", singular: "Waterfront property" },
  { slug: "contemporary-villas", label: "Contemporary Villas", singular: "Contemporary villa" },
] as const;

export type Category = (typeof categories)[number]["slug"];
export type Deal = "sale" | "rent";

export type Property = {
  slug: string;
  name: string;
  location: string;
  category: Category;
  deal: Deal;
  price: number;
  beds: number;
  baths: number;
  sqft: number;
  lot?: string;
  year: number;
  parking: string;
  headline: string;
  description: string[];
  features: { title: string; text: string }[];
  amenities: string[];
  images: { src: string; alt: string }[];
  agent: string;
};

const img = (name: string, alt: string) => ({ src: `/images/${name}.jpg`, alt });

export const properties: Property[] = [
  {
    slug: "the-canopy-house",
    name: "The Canopy House",
    location: "Mill Valley, California",
    category: "luxury-mansions",
    deal: "sale",
    price: 7850000,
    beds: 5, baths: 6, sqft: 6420, lot: "0.9 acres", year: 2021, parking: "Three-car garage",
    headline: "A house arranged around a tree that was here first.",
    description: [
      "Two dark timber volumes step around a mature shade tree, so every main room looks into its branches. At dusk the lower pavilion glows like a lantern across the lawn.",
      "Inside, a concrete hearth anchors one long living space that opens on both sides. Bedrooms sit upstairs behind slatted screens, private from the garden and still full of light.",
    ],
    features: [
      { title: "Garden pavilion", text: "Living, dining and kitchen in one glass-walled wing, level with the lawn." },
      { title: "Concrete hearth", text: "A board-marked fireplace wall with a full-length timber bench." },
      { title: "Screened bedrooms", text: "Vertical fins filter low sun and keep the upper floor private." },
      { title: "Steel stair", text: "A folded black stair rises beside the dining table." },
    ],
    amenities: ["Underfloor heating", "Wine storage", "Home office", "Outdoor dining terrace", "Solar array", "Irrigated garden", "Guest suite", "EV charging"],
    images: [
      img("canopy-1", "The Canopy House at dusk, its glass pavilion lit beneath a large tree"),
      img("canopy-2", "Rear garden and lawn seen in daylight"),
      img("canopy-3", "Living room with white sofas, timber wall panel and concrete fireplace"),
      img("canopy-4", "Living space opening to the garden through floor-to-ceiling glass"),
      img("canopy-5", "Black dining table beside the steel stair"),
    ],
    agent: "Elena Marsh",
  },
  {
    slug: "casa-marea",
    name: "Casa Marea",
    location: "Key Biscayne, Florida",
    category: "waterfront",
    deal: "sale",
    price: 12600000,
    beds: 6, baths: 7, sqft: 7900, lot: "0.6 acres", year: 2019, parking: "Four-car garage",
    headline: "White terraces, blue water, nothing in between.",
    description: [
      "Casa Marea stacks three white terraces above a freeform pool and turns every one of them to the water. Glass balustrades keep the view clear from the kitchen to the roof deck.",
      "The main floor slides open completely, so the pool deck becomes the largest room in the house for most of the year.",
    ],
    features: [
      { title: "Roof deck", text: "A full-width terrace with open views over the bay." },
      { title: "Freeform pool", text: "A shallow sun shelf curves into a full-depth swimming lane." },
      { title: "Open-air living", text: "Sliding glass walls stack away on the pool side." },
      { title: "View kitchen", text: "The kitchen and breakfast table share the best outlook in the house." },
    ],
    amenities: ["Heated pool", "Private dock", "Outdoor kitchen", "Elevator", "Impact-rated glazing", "Staff suite", "Smart lighting", "Backup generator"],
    images: [
      img("marea-1", "White modern house with glass balconies above a curved swimming pool"),
      img("marea-2", "Steel-framed doors opening onto a poolside terrace"),
      img("marea-3", "Living and dining room with wide water views"),
    ],
    agent: "Marcus Hale",
  },
  {
    slug: "villa-solenne",
    name: "Villa Solenne",
    location: "Miami Beach, Florida",
    category: "contemporary-villas",
    deal: "sale",
    price: 8950000,
    beds: 5, baths: 6, sqft: 6780, lot: "0.4 acres", year: 2022, parking: "Two-car garage",
    headline: "Deep shade, warm timber and a pool like a mirror.",
    description: [
      "Broad white frames hold two floors of shaded living space above a still, dark pool. The timber soffits warm the whole facade from morning to evening.",
      "Rooms are generous and calm. The principal suite takes the full depth of the upper floor, with a dressing room and a terrace over the water.",
    ],
    features: [
      { title: "Reflecting pool", text: "A dark-lined pool runs the full width of the garden facade." },
      { title: "Covered loggia", text: "An outdoor living room sits in shade through the afternoon." },
      { title: "Principal suite", text: "Full-depth upper floor suite with terrace and dressing room." },
      { title: "Clerestory light", text: "High windows bring in daylight without the heat." },
    ],
    amenities: ["Pool and spa", "Media room", "Dressing room", "Outdoor shower", "Zoned cooling", "Security system", "Gym", "Landscaped courtyard"],
    images: [
      img("solenne-1", "White villa with timber soffits reflected in a dark swimming pool"),
      img("solenne-2", "Living room with a long clerestory window and leather ottomans"),
      img("solenne-3", "Principal bedroom with a dark feature wall and brass light fitting"),
    ],
    agent: "Elena Marsh",
  },
  {
    slug: "orchard-house",
    name: "Orchard House",
    location: "Greenwich, Connecticut",
    category: "family-homes",
    deal: "sale",
    price: 3275000,
    beds: 5, baths: 4, sqft: 4360, lot: "1.7 acres", year: 2008, parking: "Two-car garage",
    headline: "A porch on every side and room to run.",
    description: [
      "A shingled family house with a deep wraparound porch, set on open lawn with old maples at the boundary. It has been updated carefully, room by room.",
      "Arched windows and ceiling beams give the living room its character. Upstairs, five bedrooms share a wide landing that works well as a homework room.",
    ],
    features: [
      { title: "Wraparound porch", text: "Covered seating on three sides, with sun from breakfast to dinner." },
      { title: "Beamed living room", text: "Arched steel windows frame a painted brick fireplace." },
      { title: "Family den", text: "A second sitting room keeps weekends relaxed." },
      { title: "Open lawn", text: "Level ground for games, with a kitchen garden beyond." },
    ],
    amenities: ["Wood-burning fireplace", "Mudroom", "Kitchen garden", "Finished basement", "Laundry room", "Garden store", "Central air", "Walk-in pantry"],
    images: [
      img("orchard-1", "Shingled family house with a white wraparound porch on a green lawn"),
      img("orchard-2", "Living room with arched black windows, beams and a brick fireplace"),
      img("orchard-3", "Light family sitting room with a large sectional sofa"),
    ],
    agent: "Priya Nolan",
  },
  {
    slug: "terrace-house",
    name: "Terrace House",
    location: "Del Mar, California",
    category: "luxury-mansions",
    deal: "sale",
    price: 9400000,
    beds: 6, baths: 7, sqft: 8150, lot: "0.7 acres", year: 2020, parking: "Four-car garage",
    headline: "Three levels, each with its own horizon.",
    description: [
      "Long cantilevered terraces give Terrace House its profile and shade the glass below. The pool sits at the edge of the garden, level with the main living floor.",
      "An open timber stair links the floors beside a double-height window wall, so daylight reaches the centre of the plan.",
    ],
    features: [
      { title: "Cantilevered terraces", text: "Every bedroom opens to its own outdoor space." },
      { title: "Double-height hall", text: "A window wall rises beside the timber stair." },
      { title: "Edge pool", text: "The pool ends in a clean line against the view." },
      { title: "Formal sitting room", text: "A quieter room with fitted bookcases for evenings." },
    ],
    amenities: ["Infinity-edge pool", "Library", "Elevator", "Catering kitchen", "Wine room", "Home cinema", "Guest apartment", "EV charging"],
    images: [
      img("terrace-1", "Multi-level white and terracotta house with an infinity-edge pool"),
      img("terrace-2", "Living room with an open timber stair and tall windows"),
      img("terrace-3", "Formal sitting room with dark bookcases and grey sofas"),
    ],
    agent: "Marcus Hale",
  },
  {
    slug: "the-meridian-904",
    name: "The Meridian, 904",
    location: "Capitol Hill, Seattle",
    category: "modern-apartments",
    deal: "sale",
    price: 1485000,
    beds: 2, baths: 2, sqft: 1540, year: 2018, parking: "One reserved space",
    headline: "Ninth-floor light, ground-floor ease.",
    description: [
      "A corner apartment with windows on two sides and a long, sunny living room. The plan is simple: living space on the south side, bedrooms on the quiet side.",
      "Oak floors run throughout. The open kitchen has space for a full dining table, which is rare at this size.",
    ],
    features: [
      { title: "Corner aspect", text: "South and west light through the afternoon." },
      { title: "Open kitchen", text: "Integrated appliances and room for a table of six." },
      { title: "Quiet bedrooms", text: "Both bedrooms face the planted courtyard." },
      { title: "Private balcony", text: "Deep enough for two chairs and breakfast." },
    ],
    amenities: ["Concierge", "Residents' roof terrace", "Bike storage", "Fitness studio", "Package room", "Air conditioning", "Storage unit", "Pet friendly"],
    images: [
      img("meridian-1", "Dark brick apartment building with projecting balconies"),
      img("meridian-2", "Sunlit living room with leather sofas, plants and a gallery wall"),
      img("meridian-3", "Open kitchen and dining space with red accent chairs"),
    ],
    agent: "Priya Nolan",
  },
  {
    slug: "palma-pavilion",
    name: "Palma Pavilion",
    location: "Palm Springs, California",
    category: "contemporary-villas",
    deal: "rent",
    price: 18500,
    beds: 3, baths: 3, sqft: 3240, lot: "0.5 acres", year: 2017, parking: "Two covered spaces",
    headline: "One level, one roofline, one very good pool.",
    description: [
      "A single-storey villa under a floating roof, with stone terraces running straight from the living room to the pool. It is furnished and ready to live in.",
      "Timber ceilings and corner glazing make the main room feel like a shaded clearing. The bathrooms are lined in dark stone.",
    ],
    features: [
      { title: "Floating roof", text: "Deep overhangs keep every room cool and bright." },
      { title: "Corner glazing", text: "The living room opens on two sides to the garden." },
      { title: "Stone terraces", text: "Level paving links indoor and outdoor living." },
      { title: "Furnished", text: "Available fully furnished, with housekeeping on request." },
    ],
    amenities: ["Private pool", "Outdoor shower", "Fire pit", "Fully furnished", "Freestanding bath", "Mountain views", "Fast fibre internet", "Garden maintenance"],
    images: [
      img("palma-1", "Single-storey white villa with a stone terrace and pool"),
      img("palma-2", "Living room with timber ceiling, corner windows and a tan sofa"),
      img("palma-3", "Dark stone bathroom with a freestanding bath"),
    ],
    agent: "Marcus Hale",
  },
  {
    slug: "foundry-lofts-12",
    name: "Foundry Lofts, No. 12",
    location: "Pearl District, Portland",
    category: "modern-apartments",
    deal: "rent",
    price: 4900,
    beds: 2, baths: 1, sqft: 1310, year: 2016, parking: "Street permit",
    headline: "Big windows in the middle of everything.",
    description: [
      "A bright second-floor loft in a crisp black-framed building, minutes from galleries, markets and the streetcar.",
      "The living room has parquet floors and a full wall of storage. The bathroom gets natural light, which plants seem to love.",
    ],
    features: [
      { title: "Black-framed facade", text: "Tall windows bring daylight deep into the plan." },
      { title: "Parquet floors", text: "Restored herringbone oak in the main room." },
      { title: "Built-in storage", text: "A full-length media wall keeps the space clear." },
      { title: "Walkable", text: "Transit, groceries and restaurants within a few blocks." },
    ],
    amenities: ["In-unit laundry", "Residents' lounge", "Bike storage", "Dishwasher", "Heat pump", "Secure entry", "Pet friendly", "Rooftop garden"],
    images: [
      img("foundry-1", "Modern apartment building with black window frames"),
      img("foundry-2", "Living room with herringbone parquet, a blue sofa and plants"),
      img("foundry-3", "White bathroom with a window and hanging plants"),
    ],
    agent: "Priya Nolan",
  },
  {
    slug: "gable-house",
    name: "Gable House",
    location: "Zilker, Austin",
    category: "family-homes",
    deal: "rent",
    price: 9800,
    beds: 4, baths: 3, sqft: 2980, lot: "0.2 acres", year: 2021, parking: "Two-car garage",
    headline: "A familiar outline, drawn with sharper lines.",
    description: [
      "Gable House keeps the shape of a traditional home and clears out everything unnecessary. A low concrete fence and native planting give it a calm street front.",
      "The kitchen is the centre: a white island for four, pale oak joinery and concealed lighting. The garden is a few steps away.",
    ],
    features: [
      { title: "Island kitchen", text: "Seating for four, with pale oak storage to the ceiling." },
      { title: "Garden room", text: "A planted sitting room that opens to the yard." },
      { title: "Low-water garden", text: "Native planting that looks after itself." },
      { title: "Flexible fourth bedroom", text: "Works equally well as a study or guest room." },
    ],
    amenities: ["Fenced yard", "Home office", "Covered patio", "Pantry", "EV charging", "Laundry room", "Smart thermostat", "Near schools and parks"],
    images: [
      img("gable-1", "Modern white gabled house behind a low slatted fence"),
      img("gable-2", "White and oak kitchen with an island and three pendant lights"),
      img("gable-3", "Sitting room filled with plants and mid-century furniture"),
    ],
    agent: "Elena Marsh",
  },
];

export const getProperty = (slug: string) => properties.find((p) => p.slug === slug);
export const categoryOf = (slug: Category) => categories.find((c) => c.slug === slug)!;

export function formatPrice(p: Pick<Property, "price" | "deal">) {
  const n = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(p.price);
  return p.deal === "rent" ? `${n} per month` : n;
}
export const formatArea = (n: number) => `${new Intl.NumberFormat("en-US").format(n)} sq ft`;
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
