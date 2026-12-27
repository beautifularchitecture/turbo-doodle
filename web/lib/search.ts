import { products, sections, type Product } from "@/lib/products";
import { getTrail } from "@/lib/taxonomy";

const words = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f’']/g, "")
    .split(/[^a-z0-9]+/)
    .filter(Boolean)
    .map((w) => (w.length > 3 && w.endsWith("s") && !w.endsWith("ss") ? w.slice(0, -1) : w));

/** Number of single-letter changes between two words. */
function distance(a: string, b: string) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    row = next;
  }
  return row[b.length];
}

const startsWith = (typed: string, word: string) => word.startsWith(typed);
const nearly = (typed: string, word: string) =>
  startsWith(typed, word) || (typed.length > 3 && distance(typed, word) <= (typed.length > 7 ? 2 : 1));

const productWords = new Map(
  products.map((p) => {
    const trail = getTrail(p.path) ?? [];
    return [p, {
      name: words(p.name),
      all: words([p.name, ...trail.flatMap((s) => [s.name, ...(s.also ?? [])]), ...p.colour, ...p.style, ...p.occasion, ...(p.material ?? [])].join(" ")),
    }];
  }),
);

/** Products matching every word, best first. Allows small spelling mistakes only when nothing matches exactly. */
export function searchProducts(query: string): Product[] {
  const typed = words(query);
  if (!typed.length) return products;
  const matching = (test: typeof nearly) =>
    products.filter((p) => typed.every((t) => productWords.get(p)!.all.some((w) => test(t, w))));
  const exact = matching(startsWith);
  const found = exact.length ? exact : matching(nearly);
  const inName = (p: Product) => typed.filter((t) => productWords.get(p)!.name.some((w) => startsWith(t, w))).length;
  return found.sort((a, b) => inName(b) - inName(a));
}

export function searchSections(query: string) {
  const typed = words(query);
  if (!typed.length) return [];
  const matching = (test: typeof nearly) =>
    sections.filter((s) => typed.every((t) => words([s.name, ...(s.also ?? [])].join(" ")).some((w) => test(t, w))));
  const exact = matching(startsWith);
  return exact.length ? exact : matching(nearly);
}
