import { type Product, products } from "@/lib/products";
import { getTrail, tags } from "@/lib/taxonomy";

const stockNames = { ready: "Ready to ship", "pre-order": "Pre-order", "sold-out": "Sold out" };

type Filter = { key: string; name: string; values: (p: Product) => string[]; order?: readonly string[] };

/** Each filter reads its choices from the products, so a filter with no real data stays hidden. */
export const filters: Filter[] = [
  { key: "type", name: "Type", values: (p) => [getTrail(p.path)![1].name] },
  { key: "colour", name: "Colour", values: (p) => p.colour, order: tags.colour },
  { key: "style", name: "Style", values: (p) => p.style, order: tags.style },
  { key: "occasion", name: "Occasion", values: (p) => p.occasion, order: tags.occasion },
  { key: "material", name: "Material", values: (p) => p.material ?? [], order: tags.material },
  {
    key: "size", name: "Size",
    values: (p) => (p.option?.name === "Size" && p.stock !== "sold-out" ? p.option.values.filter((v) => !v.startsWith("[")) : []),
  },
  { key: "availability", name: "Availability", values: (p) => [stockNames[p.stock]], order: Object.values(stockNames) },
];

export const hasPrices = products.some((p) => p.priceCents !== null);

/** Does a product pass every chosen filter? `except` leaves one out, to count what its other choices would give. */
export function passes(p: Product, params: URLSearchParams, except?: string) {
  const from = Number(params.get("from")) || 0;
  const to = Number(params.get("to")) || Infinity;
  if ((from > 0 || to < Infinity) && (p.priceCents === null || p.priceCents < from * 100 || p.priceCents > to * 100)) return false;
  return filters.every(({ key, values }) => {
    const chosen = params.getAll(key);
    return key === except || !chosen.length || values(p).some((v) => chosen.includes(v));
  });
}

/** The choices for one filter, each with the number of products it would show. */
export function choices({ key, values, order }: Filter, found: Product[], params: URLSearchParams) {
  const counts = new Map<string, number>();
  for (const p of found) if (passes(p, params, key)) for (const v of values(p)) counts.set(v, (counts.get(v) ?? 0) + 1);
  for (const v of params.getAll(key)) if (!counts.has(v)) counts.set(v, 0); // Keep a chosen filter visible, so it can be removed.
  const list = [...counts].map(([value, count]) => ({ value, count }));
  return order ? list.sort((a, b) => order.indexOf(a.value) - order.indexOf(b.value)) : list;
}
