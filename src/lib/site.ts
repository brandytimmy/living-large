/** Company details used across the site. Replace these placeholders before launch. */
export const site = {
  name: "Living Large",
  url: process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000"),
  description: "Living Large represents exceptional homes for sale and rent: architect-designed villas, waterfront estates, modern apartments and family houses.",
  email: "hello@livinglarge.example",
  phone: "+1 (310) 555-0142",
  phoneHref: "tel:+13105550142",
  address: ["240 Linden Row, Suite 4", "Los Angeles, CA 90048"],
  hours: "Monday to Saturday, 9am to 6pm",
  social: [
    { name: "Instagram", href: "https://www.instagram.com/" },
    { name: "LinkedIn", href: "https://www.linkedin.com/" },
    { name: "YouTube", href: "https://www.youtube.com/" },
  ] as const,
};

export const nav = [
  { label: "Home", href: "/" },
  { label: "Properties", href: "/properties" },
  { label: "Buy", href: "/buy" },
  { label: "Rent", href: "/rent" },
  { label: "About Us", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];
