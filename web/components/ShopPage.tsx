import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { ShopView } from "@/components/ShopView";
import { hasExamples } from "@/lib/products";
import { getTrail } from "@/lib/taxonomy";

export function ShopPage({ path = "" }: { path?: string }) {
  const section = path ? getTrail(path)?.at(-1) : undefined;
  const parent = path.slice(0, path.lastIndexOf("/"));
  return (
    <>
      {section && <Breadcrumb path={parent} current={section.name} />}
      <section className="page-intro gutter" data-section={section ? "" : undefined}>
        <h1>{section?.name ?? "The collection"}</h1>
        <p>{section?.intro ?? "Jewellery, clothing, T-shirts, festival wear and bags, for every day and for celebrations."}</p>
      </section>
      {hasExamples && <p className="small example-note gutter">We are getting the shop ready. These are examples, not for sale yet, and prices will change.</p>}
      <ShopView path={path} />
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
