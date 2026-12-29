import Link from "next/link";
import { Breadcrumb } from "@/components/Breadcrumb";
import { PageTop } from "@/components/PageTop";
import { ShopView } from "@/components/ShopView";
import { hasExamples } from "@/lib/products";
import { getTrail } from "@/lib/taxonomy";

export function ShopPage({ path = "" }: { path?: string }) {
  const section = path ? getTrail(path)?.at(-1) : undefined;
  const parent = path.slice(0, path.lastIndexOf("/"));
  return (
    <>
      <PageTop>
        {section && <Breadcrumb path={parent} current={section.name} />}
        <section className="page-intro gutter" data-section={section ? "" : undefined}>
          <h1>{section?.name ?? "The collection"}</h1>
          <p>{section?.intro ?? "A considered edit of jewellery, clothing, festival wear and bags. Take your time."}</p>
        </section>
      </PageTop>
      {hasExamples && <p className="small example-note gutter">We are getting the shop ready. These are examples, not for sale yet, and prices will change.</p>}
      <ShopView path={path} />
      <section className="group-prompt gutter">
        <div>
          <h2>Something beautiful for everyone</h2>
          <p>We arrange matching pieces for families and groups. Tell us the event, the date and how many you need.</p>
        </div>
        <Link href="/group-orders/" className="text-link">Request a group quote</Link>
      </section>
    </>
  );
}
