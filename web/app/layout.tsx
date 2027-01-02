import type { Metadata } from "next";
import { Suspense } from "react";
import "@fontsource/cormorant-garamond/latin-400.css";
import "@fontsource/cormorant-garamond/latin-500.css";
import "@fontsource/cormorant-garamond/latin-ext-500.css";
import "@fontsource/cormorant-garamond/latin-600.css";
import "@fontsource-variable/jost";
import "./globals.css";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { QuerySync } from "@/components/QuerySync";
import { Stylist } from "@/components/Stylist";
import { Tilt } from "@/components/Tilt";
import { apple, tab } from "@/generated/logos";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: { default: site.name, template: `%s | ${site.name}` },
  description: site.description,
  icons: { icon: { url: tab.src, type: "image/png", sizes: "192x192" }, apple: { url: apple.src, sizes: "180x180" } },
  // Keep the unfinished site out of search results. Remove at launch.
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-AU" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#content">Skip to content</a>
        <Header />
        <main id="content">{children}</main>
        <Footer />
        {site.stylistOpen && <Stylist />}
        <Tilt />
        <Suspense><QuerySync /></Suspense>
      </body>
    </html>
  );
}
