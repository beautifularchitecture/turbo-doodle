"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ProductCard } from "@/components/ProductCard";
import { choices, filters, hasPrices, passes } from "@/lib/filters";
import { inSection, sectionsIn } from "@/lib/products";
import { setQuery, useQuery } from "@/lib/query";
import { searchProducts } from "@/lib/search";
import { swatches } from "@/lib/taxonomy";

const PAGE = 24;

/** `path` is a section such as "jewellery/earrings", or "" for everything. */
export function ShopView({ path }: { path: string }) {
  const params = useQuery();
  const panel = useRef<HTMLDialogElement>(null);
  const view = `${path}?${params}`;
  const [more, setMore] = useState({ view, count: PAGE });
  const limit = more.view === view ? more.count : PAGE;

  const search = params.get("q") ?? "";
  const sort = params.get("sort") ?? "featured";
  const found = searchProducts(search).filter((p) => inSection(p, path));
  const shown = found.filter((p) => passes(p, params));
  if (sort === "name") shown.sort((a, b) => a.name.localeCompare(b.name));
  if (sort === "low" || sort === "high") {
    const price = (cents: number | null) => cents ?? Infinity; // Items without a price go last.
    shown.sort((a, b) => (sort === "low" ? price(a.priceCents) - price(b.priceCents) : (b.priceCents ?? -1) - (a.priceCents ?? -1)));
  }

  const change = (edit: (next: URLSearchParams) => void) => {
    const next = new URLSearchParams(params);
    edit(next);
    setQuery(next);
  };
  const set = (key: string, value: string) => change((next) => (value ? next.set(key, value) : next.delete(key)));
  const toggle = (key: string, value: string) =>
    change((next) => {
      const chosen = next.getAll(key);
      next.delete(key);
      (chosen.includes(value) ? chosen.filter((v) => v !== value) : [...chosen, value]).forEach((v) => next.append(key, v));
    });
  const clear = () => setQuery(new URLSearchParams(sort === "featured" ? {} : { sort }));

  const chosen = [
    ...(search ? [{ label: `Search: ${search}`, remove: () => set("q", "") }] : []),
    ...filters.flatMap(({ key }) => params.getAll(key).map((value) => ({ label: value, remove: () => toggle(key, value) }))),
    ...(params.get("from") ? [{ label: `From A$${params.get("from")}`, remove: () => set("from", "") }] : []),
    ...(params.get("to") ? [{ label: `Up to A$${params.get("to")}`, remove: () => set("to", "") }] : []),
  ];
  const filterCount = chosen.length - (search ? 1 : 0);

  const depth = path ? path.split("/").length : 0;
  const collection = path.split("/")[0];
  const parent = path.slice(0, path.lastIndexOf("/"));
  // Types under this section, or its neighbours when it is the last level.
  const below = depth ? sectionsIn(path) : [];
  const chips = below.length || depth < 2 ? below : sectionsIn(parent);
  const chipsHome = below.length ? path : parent;

  return (
    <>
      <nav aria-label="Collections" className="tabs gutter">
        <Link href="/shop/" aria-current={depth ? undefined : "page"} scroll={false}>All</Link>
        {sectionsIn("").map((s) => (
          <Link key={s.path} href={`/shop/${s.path}/`} aria-current={s.path === collection ? "page" : undefined} scroll={false}>
            {s.name}
          </Link>
        ))}
      </nav>
      {chips.length > 0 && (
        <nav aria-label="Types" className="types gutter">
          <Link href={`/shop/${chipsHome}/`} aria-current={chipsHome === path ? "page" : undefined} scroll={false}>All</Link>
          {chips.map((s) => (
            <Link key={s.path} href={`/shop/${s.path}/`} aria-current={s.path === path ? "page" : undefined} scroll={false}>
              {s.name} <span>{s.count}</span>
            </Link>
          ))}
        </nav>
      )}
      <div className="tools gutter">
        <button type="button" className="pill" aria-haspopup="dialog" onClick={() => panel.current?.showModal()}>
          Filters{filterCount > 0 && ` (${filterCount})`}
        </button>
        <span className="tools-count" role="status">
          {shown.length} {shown.length === 1 ? "piece" : "pieces"}
        </span>
        <select className="pill" aria-label="Sort" value={sort} onChange={(e) => set("sort", e.target.value === "featured" ? "" : e.target.value)}>
          <option value="featured">{search ? "Best match" : "Featured"}</option>
          <option value="name">Name, A to Z</option>
          {hasPrices && <option value="low">Price, low to high</option>}
          {hasPrices && <option value="high">Price, high to low</option>}
        </select>
      </div>
      {chosen.length > 0 && (
        <div className="chosen gutter">
          {chosen.map(({ label, remove }) => (
            <button key={label} type="button" onClick={remove} aria-label={`Remove ${label}`}>{label}<span aria-hidden="true">×</span></button>
          ))}
          <button type="button" className="text-link" onClick={clear}>Clear all</button>
        </div>
      )}

      <div className="gutter shop-results">
        {shown.length > 0 ? (
          <div className="grid">{shown.slice(0, limit).map((p) => <ProductCard key={p.slug} product={p} />)}</div>
        ) : (
          <div className="no-results">
            <h2>No pieces match</h2>
            <p>Try fewer filters or a simpler word, such as “earrings” or “saree”.</p>
            <button type="button" className="button button--secondary" onClick={clear}>Clear all</button>
            {path && search && <Link href={`/shop/?q=${encodeURIComponent(search)}`} className="text-link">Search the whole shop</Link>}
          </div>
        )}
        {shown.length > limit && (
          <div className="show-more">
            <p className="small">Showing {limit} of {shown.length}</p>
            <button type="button" className="button button--secondary" onClick={() => setMore({ view, count: limit + PAGE })}>Show more</button>
          </div>
        )}
      </div>

      <dialog ref={panel} className="filter-panel" aria-label="Filters" onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div className="filter-inside">
          <div className="filter-head">
            <h2>Filters</h2>
            <button type="button" className="text-link" onClick={() => panel.current?.close()}>Close</button>
          </div>
          <div className="filter-groups">
            {hasPrices && (
              <fieldset>
                <legend>Price in A$</legend>
                <div className="price-range">
                  <label>From <input type="number" min="0" inputMode="numeric" value={params.get("from") ?? ""} onChange={(e) => set("from", e.target.value)} /></label>
                  <label>To <input type="number" min="0" inputMode="numeric" value={params.get("to") ?? ""} onChange={(e) => set("to", e.target.value)} /></label>
                </div>
              </fieldset>
            )}
            {filters.map((filter) => {
              const selected = params.getAll(filter.key);
              const list = choices(filter, found, params);
              if (!selected.length && (list.length < 2 || (filter.key === "type" && depth > 1))) return null;
              return (
                <fieldset key={filter.key}>
                  <legend>{filter.name}</legend>
                  {list.map(({ value, count }) => (
                    <label key={value} className="choice">
                      <input type="checkbox" checked={selected.includes(value)} onChange={() => toggle(filter.key, value)} />
                      <span>
                        {filter.key === "colour" && <i style={{ background: swatches[value] }} />}
                        {value} <small>{count}</small>
                      </span>
                    </label>
                  ))}
                </fieldset>
              );
            })}
          </div>
          <div className="filter-foot">
            <button type="button" className="text-link" onClick={clear}>Clear all</button>
            <button type="button" className="button" onClick={() => panel.current?.close()}>
              Show {shown.length} {shown.length === 1 ? "piece" : "pieces"}
            </button>
          </div>
        </div>
      </dialog>
    </>
  );
}
