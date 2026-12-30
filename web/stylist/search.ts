import { feelings } from "../lib/feelings.ts";
import { collections, type Section, tags } from "../lib/taxonomy.ts";

/** What the stylist knows about one product. All of it is on the product page, except the feeling tags. */
export type Piece = {
  slug: string;
  name: string;
  path: string;
  colour: string[];
  style: string[];
  occasion: string[];
  feeling: string[];
  material?: string[];
  priceCents: number | null;
  stock: string;
  detail: string;
  description: string;
  choices?: string[];
  /** Made-up details, so it cannot be ordered. */
  example?: boolean;
  flatters?: string;
  goesWith?: string;
};

export type Wanted = { words?: string; feelings?: string[]; maxPrice?: number };

const plain = (text: string) =>
  ` ${text.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f’']/g, "").replace(/[^a-z0-9]+/g, " ").trim()} `;
/** Both "earring" and "earrings" become "earring". */
const single = (word: string) => (word.length > 3 && word.endsWith("s") && !word.endsWith("ss") ? word.slice(0, -1) : word);
const singles = (text: string) => ` ${plain(text).trim().split(" ").map(single).join(" ")} `;

/** "Not loud" should not find loud pieces. */
const REFUSED = / (?:not|nothing|without|no|never|less|avoid|hate|dislike)(?: (?:too|very|so|be|look|feel|anything|a|the|any|like))* $/;

/** Whether the text asks for this word or phrase. */
function asksFor(text: string, phrase: string) {
  const wanted = singles(phrase);
  for (let at = text.indexOf(wanted); at >= 0; at = text.indexOf(wanted, at + 1)) {
    if (!REFUSED.test(text.slice(0, at + 1))) return true;
  }
  return false;
}

const wantedTags = (text: string, list: readonly string[]) =>
  list.filter((tag) => asksFor(text, tag.replace(/-style$| tone$/, "")));
/** Search words that describe a mood or a use more than a type. "Bridal earrings" should not find only jewellery sets. */
const NOT_A_TYPE = new Set(["wear", "neck", "wrist", "body", "foot", "matching", "bridal", "festive", "traditional", "ethnic", "evening", "shopping", "material"]);
const sectionWords = (section: Section) =>
  [section.name, section.slug, ...section.name.split(/,| and /), ...(section.also ?? [])].filter((w) => !NOT_A_TYPE.has(w));

function trail(path: string) {
  const found: Section[] = [];
  let level: Section[] | undefined = collections;
  for (const slug of path.split("/")) {
    const section: Section | undefined = level?.find((s) => s.slug === slug);
    if (!section) break;
    found.push(section);
    level = section.children;
  }
  return found;
}

/** Everyday words to feeling tags: "I want to look taller" gives Elongating. */
export const feelingsIn = (words: string) => {
  const text = singles(words);
  return feelings.filter((f) => [f.name, ...f.words].some((w) => asksFor(text, w))).map((f) => f.name);
};

/** "Under $30" gives 30. */
export function priceIn(words: string) {
  const found = words.match(/(?:under|below|less than|up to|within|max(?:imum)?|budget(?: of| is)?)\s*(?:a?u?\$|aud)?\s*(\d+(?:\.\d+)?)/i) ?? words.match(/\$\s*(\d+(?:\.\d+)?)/);
  return found ? Number(found[1]) : undefined;
}

/** The pieces that fit best, in order. Sold-out pieces are left out. */
export function searchPieces(pieces: Piece[], wanted: Wanted, most = 5): Piece[] {
  const words = wanted.words ?? "";
  const text = singles(words);
  const maxPrice = wanted.maxPrice && wanted.maxPrice > 0 ? wanted.maxPrice : priceIn(words);
  const asked = new Set([...(wanted.feelings ?? []).map((f) => f.toLowerCase()), ...feelingsIn(words).map((f) => f.toLowerCase())]);
  const colours = wantedTags(text, tags.colour);
  const occasions = wantedTags(text, tags.occasion);
  const others = [...wantedTags(text, tags.style), ...wantedTags(text, tags.material)];

  const fits = pieces.filter((p) => p.stock !== "sold-out" && (maxPrice === undefined || (p.priceCents !== null && p.priceCents <= maxPrice * 100)));
  // Someone who asks for earrings should not be shown a bag, so keep to the most exact type they named.
  const typeMatch = (p: Piece) => trail(p.path).reduce((best, s, depth) => (sectionWords(s).some((w) => asksFor(text, w)) ? depth + 1 : best), 0);
  const named = fits.filter((p) => typeMatch(p) > 0);
  const deepest = Math.max(0, ...named.map(typeMatch));

  return (named.length ? named.filter((p) => typeMatch(p) === deepest) : fits)
    .map((p) => {
      const share = (list: string[], from: string[]) => list.filter((x) => from.includes(x)).length;
      const feeling = p.feeling.filter((f) => asked.has(f.toLowerCase())).length;
      const score = feeling * 3 + share(colours, p.colour) * 3 + share(occasions, p.occasion) * 3 +
        share(others, [...p.style, ...(p.material ?? [])]) * 2 + (deepest && typeMatch(p) === deepest ? 2 : 0) +
        (asksFor(text, p.name) ? 6 : 0);
      return { p, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.p.feeling.length - b.p.feeling.length)
    .slice(0, most)
    .map(({ p }) => p);
}

const price = (cents: number | null) => (cents === null ? "not decided" : `A$${(cents / 100).toFixed(2).replace(/\.00$/, "")}`);

/** What the model reads about each piece it found. Short, because every word uses the free allowance. */
export const describe = (p: Piece) =>
  [
    `code: ${p.slug}`,
    `name: ${p.name}`,
    `type: ${trail(p.path).at(-1)?.name ?? ""}`,
    `price: ${price(p.priceCents)}${p.stock === "pre-order" ? " (pre-order)" : ""}`,
    `details: ${p.detail}; ${p.colour.join(", ")}${p.choices ? `; choices ${p.choices.join(", ")}` : ""}`,
    `feelings: ${p.feeling.join(", ")}`,
    p.flatters && `flatters: ${p.flatters}`,
    p.goesWith && `goes with: ${p.goesWith}`,
  ].filter(Boolean).join("\n");
