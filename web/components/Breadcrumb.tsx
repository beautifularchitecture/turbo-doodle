import Link from "next/link";
import { Fragment } from "react";
import { sections } from "@/lib/products";

/** Links to every section on the way to `path` that has a page. */
export function Breadcrumb({ path, current }: { path: string; current: string }) {
  const above = sections.filter((s) => `${path}/`.startsWith(`${s.path}/`));
  return (
    <nav aria-label="Breadcrumb" className="breadcrumb gutter">
      <Link href="/shop/">Shop</Link>
      {above.map((s) => (
        <Fragment key={s.path}><span aria-hidden="true">/</span><Link href={`/shop/${s.path}/`}>{s.name}</Link></Fragment>
      ))}
      <span aria-hidden="true">/</span>
      <span aria-current="page">{current}</span>
    </nav>
  );
}
