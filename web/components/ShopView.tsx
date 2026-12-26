"use client";

import Link from "next/link";
import { useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { categories, products, type CategorySlug } from "@/lib/products";

const filters = [
  { value: "all", label: "All items" },
  { value: "ready", label: "Ready to ship" },
  { value: "pre-order", label: "Pre-order" },
] as const;

export function ShopView({ category }: { category?: CategorySlug }) {
  const [availability, setAvailability] = useState<(typeof filters)[number]["value"]>("all");
  const [sort, setSort] = useState("featured");

  const shown = products.filter(
    (p) => (!category || p.category === category) && (availability === "all" || p.stock === availability),
  );
  if (sort === "name") shown.sort((a, b) => a.name.localeCompare(b.name));

  const tabs = [{ slug: undefined, name: "All" }, ...categories];
  return (
    <>
      <nav aria-label="Collections" className="tabs gutter">
        {tabs.map((tab) => (
          <Link
            key={tab.name}
            href={tab.slug ? `/shop/${tab.slug}/` : "/shop/"}
            aria-current={tab.slug === category ? "page" : undefined}
            scroll={false}
          >
            {tab.name}
          </Link>
        ))}
      </nav>
      <div className="tools gutter">
        <select
          className="pill"
          aria-label="Availability"
          value={availability}
          onChange={(e) => setAvailability(e.target.value as typeof availability)}
        >
          {filters.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
        </select>
        <span className="tools-count" role="status">
          {shown.length} {shown.length === 1 ? "piece" : "pieces"}
        </span>
        <select className="pill" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">Featured</option>
          <option value="name">Name, A to Z</option>
        </select>
      </div>
      <div className="gutter shop-results">
        {shown.length > 0 ? (
          <div className="grid">{shown.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
        ) : (
          <p>
            No pieces match these filters.{" "}
            <button type="button" className="text-link" onClick={() => setAvailability("all")}>Clear filters</button>
          </p>
        )}
      </div>
    </>
  );
}
