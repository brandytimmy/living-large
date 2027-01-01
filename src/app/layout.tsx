import type { Metadata, Viewport } from "next";
import { Gilda_Display, Hanken_Grotesk } from "next/font/google";
import Script from "next/script";
import { SmoothMotion } from "@/components/SmoothMotion";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { site } from "@/lib/site";
import "./globals.css";

const serif = Gilda_Display({ weight: "400", subsets: ["latin"], variable: "--font-gilda", display: "swap" });
const sans = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "Living Large | Exceptional homes for sale and rent", template: "%s | Living Large" },
  description: site.description,
  // A demo with sample listings, so search engines are asked not to list it.
  robots: { index: false, follow: false },
  openGraph: { siteName: site.name, type: "website", images: ["/stages/og.jpg"] },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#171717" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${serif.variable} ${sans.variable}`} suppressHydrationWarning>
      <body>
        <a href="#main" className="btn btn-gold fixed left-4 top-4 z-[100] -translate-y-24 focus:translate-y-0">Skip to content</a>
        <SmoothMotion>
          <Navbar />
          <main id="main" tabIndex={-1} className="outline-none">{children}</main>
          <Footer />
        </SmoothMotion>
        {/* Vercel Web Analytics. The script only exists on Vercel, so it is skipped elsewhere. */}
        {process.env.VERCEL && <Script src="/_vercel/insights/script.js" />}
      </body>
    </html>
  );
}
