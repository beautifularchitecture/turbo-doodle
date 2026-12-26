import Link from "next/link";
import { ShopView } from "@/components/ShopView";
import type { CategorySlug } from "@/lib/products";

export function ShopPage({ title, category }: { title: string; category?: CategorySlug }) {
  return (
    <>
      <section className="page-intro gutter">
        <h1>{title}</h1>
        <p>Jewellery, clothing, festival wear and bags from India, for every day and for celebrations.</p>
      </section>
      <ShopView category={category} />
      <section className="group-prompt gutter">
        <div>
          <h2>Need matching pieces for a group?</h2>
          <p>Tell us the event, the date and how many you need.</p>
        </div>
        <Link href="/group-orders/" className="text-link">Request a group quote</Link>
      </section>
    </>
  );
}
