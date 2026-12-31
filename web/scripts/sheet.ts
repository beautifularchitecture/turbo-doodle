import { feelings } from "../lib/feelings.ts";
import type { Story } from "../lib/story.ts";
import { collections, type Section, tags } from "../lib/taxonomy.ts";

/** One product, checked, with photos still as file names. */
export type Row = {
  slug: string;
  name: string;
  path: string;
  colour: string[];
  style: string[];
  occasion: string[];
  /** For the stylist chat only. */
  feeling: string[];
  material?: string[];
  detail: string;
  priceCents: number | null;
  stock: string;
  isNew?: boolean;
  isExample?: boolean;
  description: string;
  photo: NamedPhoto;
  wornPhoto?: NamedPhoto;
  trueSizePhoto?: NamedPhoto;
  boxPhoto?: NamedPhoto;
  option?: { name: string; values: string[] };
  specs: [string, string][];
  care: string;
  story?: Story;
};
export type NamedPhoto = { file: string; alt: string };

const COLUMNS = [
  "Code", "Show", "New arrival", "Example", "Name", "Collection", "Type", "Subtype", "Price", "Stock", "Colour", "Style", "Occasion", "Materials",
  "Short detail", "Description", "Photo", "Photo description", "Worn photo", "Worn photo description",
  "True size photo", "True size photo description", "Choice name", "Choices", "Care",
];
/** The write-up on the product page, in the order it is shown. Optional, but a product has all of it or none. */
const HEADLINE = "Headline";
const STORY = ["Who it is for", "How it feels", "What makes it special", "Signs of fine work", "How it is made", "Types to know", "How it flatters", "The story behind it", "When and where", "Colours that go with it"];
/** One more part of the write-up, for items with a festival or family custom behind them. */
const TRADITION = "The tradition it belongs to";
/** How many we have. The admin page keeps it apart from the rest, because every order changes it. */
const QUANTITY = "Quantity";
/** Columns a sheet can leave out. */
const OPTIONAL = [QUANTITY, "Feeling", "Box photo", "Box photo description", HEADLINE, ...STORY, TRADITION];
const DETAIL = "detail: ";
const STOCK: Record<string, string> = { ready: "ready", "pre-order": "pre-order", "sold out": "sold-out" };
const same = (a: string, b: string) => a.toLowerCase().replaceAll("’", "'") === b.toLowerCase().replaceAll("’", "'");
export const list = (text: string) => text.split(/[;,]/).map((s) => s.trim()).filter(Boolean);

/** Every column, in the order of the sheet. "Detail: …" columns come after these. */
export const SHEET = { columns: [...COLUMNS.slice(0, 13), "Feeling", ...COLUMNS.slice(13, 16), HEADLINE, ...STORY, TRADITION, ...COLUMNS.slice(16, 22), "Box photo", "Box photo description", ...COLUMNS.slice(22)], headline: HEADLINE, story: STORY, tradition: TRADITION, detail: "Detail: ",
  /** The order of the usual lines in "Size and materials". New ones come after. */
  details: ["Material", "Size", "Handle drop", "Closure", "Fabric", "Lining", "Border", "Length", "Length and width", "Chest", "Blouse piece", "Weight", "Base metal", "Finish", "Nickel", "Stones"] };

/** One product as column names and what is in them. Empty cells are left out. */
export type Cells = Record<string, string>;

export const quote = (cell: string) => (/[",\n\r]/.test(cell) ? `"${cell.replaceAll('"', '""')}"` : cell);
/** Turns products back into a sheet, the opposite of readCells. */
export function toCsv(products: Cells[]) {
  const used = new Set(products.flatMap((p) => Object.keys(p)));
  const usual = SHEET.details.map((d) => SHEET.detail + d);
  const extra = [...usual.filter((c) => used.has(c)), ...[...used].filter((c) => !usual.includes(c) && !SHEET.columns.includes(c))];
  const columns = [...SHEET.columns, ...extra];
  return [columns, ...products.map((p) => columns.map((c) => p[c] ?? ""))].map((row) => row.map(quote).join(",")).join("\n") + "\n";
}
export function readCells(text: string): Cells[] {
  const [headings, ...rows] = parseCsv(text);
  const names = headings.map((h) => [...SHEET.columns, QUANTITY].find((c) => same(c, h)) ?? (h.toLowerCase().startsWith(DETAIL) ? SHEET.detail + h.slice(DETAIL.length).trim() : h));
  return rows.filter((row) => row.some(Boolean)).map((row) => Object.fromEntries(names.map((n, i) => [n, row[i] ?? ""]).filter(([n, v]) => n && v)));
}

/** Reads "5", or "S 2; M 3" when there are choices. Returns each choice and its number, or what is wrong. */
export function readQuantity(text = "", choices = ""): [string, number][] | string {
  if (!text.trim()) return [];
  const names = list(choices);
  if (!names.length) return /^\d{1,5}$/.test(text.trim()) ? [["", Number(text)]] : "Quantity must be a whole number.";
  const found = list(text).map((part) => {
    const [, name = "", count = ""] = part.match(/^(.*\S)\s+(\d{1,5})$/) ?? [];
    return [names.find((n) => same(n, name)), Number(count)] as const;
  });
  if (found.some(([name]) => !name) || new Set(found.map(([name]) => name)).size !== found.length) return `Quantity needs a number for each choice, such as "${names.slice(0, 2).map((n, i) => `${n} ${i + 2}`).join("; ")}".`;
  return found as [string, number][];
}

/** Splits CSV text into rows of cells. Cells in quotes can hold commas, quotes and new lines. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [[""]];
  let quoted = false;
  text = text.replace(/^\ufeff/, "").replace(/\r\n?/g, "\n");
  for (let i = 0; i < text.length; i++) {
    const row = rows.at(-1)!;
    const c = text[i];
    if (quoted) {
      if (c !== '"') row[row.length - 1] += c;
      else if (text[i + 1] === '"') row[row.length - 1] += text[++i];
      else quoted = false;
    } else if (c === '"' && row.at(-1) === "") quoted = true;
    else if (c === ",") row.push("");
    else if (c === "\n") rows.push([""]);
    else row[row.length - 1] += c;
  }
  return rows.map((row) => row.map((cell) => cell.trim()));
}

/** Reads and checks the product sheet. Every problem is listed at once, with its row number in the sheet. */
export function readSheet(text: string) {
  const problems: string[] = [];
  const warnings: string[] = [];
  const products: Row[] = [];
  if (text.includes("\ufffd")) problems.push('Some letters are damaged. In Excel, save as "CSV UTF-8".');

  const [headings, ...rows] = parseCsv(text);
  const column = new Map<string, number>();
  headings.forEach((heading, i) => {
    const key = heading.toLowerCase();
    if (!key) return;
    if (column.has(key)) problems.push(`Two columns are called "${heading}".`);
    if (![...COLUMNS, ...OPTIONAL].some((c) => same(c, key)) && !(key.startsWith(DETAIL) && key.length > DETAIL.length)) {
      problems.push(`Column "${heading}" is not used by the website. Remove it. Costs and suppliers belong in the private sheet.`);
    }
    if (/cost|supplier|vendor|margin|profit/.test(key)) problems.push(`Column "${heading}" looks private. Remove it.`);
    column.set(key, i);
  });
  for (const name of COLUMNS) if (!column.has(name.toLowerCase())) problems.push(`Column "${name}" is missing.`);
  if (problems.length) return { products, problems, warnings };

  const used = new Set<string>();
  rows.forEach((cells, i) => {
    if (!cells.some(Boolean)) return;
    const get = (name: string) => cells[column.get(name.toLowerCase())!] ?? "";
    const code = get("Code");
    const problem = (text: string) => problems.push(`Row ${i + 2}${code && ` (${code})`}: ${text}`);

    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(code)) problem('Code needs small letters, numbers and hyphens only, such as "red-jhumkas".');
    if (used.has(code)) problem("another row has the same Code.");
    used.add(code);
    const show = get("Show").toLowerCase();
    if (show !== "yes" && show !== "no") problem("Show must be Yes or No.");
    if (show === "no") return;
    const isNew = get("New arrival").toLowerCase();
    if (!["yes", "no", ""].includes(isNew)) problem("New arrival must be Yes, No or empty.");

    const example = get("Example").toLowerCase();
    if (!["yes", "no", ""].includes(example)) problem("Example must be Yes, No or empty.");

    const needed = (name: string) => {
      const value = get(name);
      if (!value) problem(`${name} is empty.`);
      return value;
    };
    const chosen = (name: string, allowed: readonly string[]) =>
      list(get(name)).flatMap((value) => {
        const match = allowed.find((a) => same(a, value));
        if (!match) problem(`${name} "${value}" is not one of: ${allowed.join(", ")}.`);
        return match ?? [];
      });
    const photo = (name: string): NamedPhoto | undefined => {
      const file = get(name);
      if (!file) return undefined;
      return { file, alt: needed(`${name} description`) };
    };

    const path: string[] = [];
    let level: Section[] | undefined = collections;
    for (const name of ["Collection", "Type", "Subtype"]) {
      const value = get(name);
      if (!level) {
        if (value) problem(`${name} must be empty here, because ${get("Type")} has no smaller groups.`);
        break;
      }
      const section: Section | undefined = level.find((s) => same(s.name, value));
      if (!section) {
        problem(`${name} ${value ? `"${value}" is not` : "is empty. Use"} one of: ${level.map((s) => s.name).join(", ")}.`);
        break;
      }
      path.push(section.slug);
      level = section.children;
    }

    const priceText = needed("Price").replace(/^(A?\$)\s*/, "").replace(/,(?=\d{3}\b)/g, "");
    let priceCents: number | null = null;
    if (/^\d+(\.\d{1,2})?$/.test(priceText) && Number(priceText) > 0) priceCents = Math.round(Number(priceText) * 100);
    else if (priceText && !same(priceText, "TBC")) problem(`Price "${get("Price")}" must be a number such as 15 or 15.50, or TBC.`);

    const stock = STOCK[get("Stock").toLowerCase().replace(/^ready to ship$/, "ready").replace("sold-out", "sold out")];
    if (!stock) problem("Stock must be Ready, Pre-order or Sold out.");

    const values = list(get("Choices"));
    if (Boolean(values.length) !== Boolean(get("Choice name"))) problem("fill in both Choice name and Choices, or neither.");
    if (new Set(values).size !== values.length) problem("Choices has the same choice twice.");

    const quantity = readQuantity(get(QUANTITY), get("Choices"));
    if (typeof quantity === "string") problem(quantity);

    const mainPhoto = photo("Photo");
    if (!mainPhoto) problem("Photo is empty.");
    const material = chosen("Materials", tags.material);

    const storyCells = [HEADLINE, ...STORY].filter(get);
    if (storyCells.length && storyCells.length <= STORY.length) {
      problem(`the write-up is only partly filled in. Add ${[HEADLINE, ...STORY].filter((name) => !get(name)).join(", ")}, or empty the rest.`);
    }
    if (get(TRADITION) && !storyCells.length) problem(`${TRADITION} needs the rest of the write-up.`);

    const customerText = cells.filter((_, c) => !/photo$/i.test(headings[c])).join(" | ");
    if (/\bindian?\b/i.test(customerText)) problem('the website does not use the words "India" or "Indian".');
    const claim = customerText.match(/hypoallergenic|waterproof|tarnish[- ]?(proof|free)|lead[- ]?free|nickel[- ]?free|(real|pure|solid) (gold|silver|kundan)/i);
    if (claim) warnings.push(`Row ${i + 2} (${code}): "${claim[0]}" needs written proof. Check "Claims to be careful with" in the product guide.`);
    if (customerText.includes("[") || priceCents === null) warnings.push(`Row ${i + 2} (${code}): has a price or [bracket] still to fill in.`);

    const feeling = chosen("Feeling", feelings.map((f) => f.name));
    if (!feeling.length) warnings.push(`Row ${i + 2} (${code}): Feeling is empty, so the stylist chat will rarely suggest it.`);

    if (example !== "yes" && get("Box photo") === `box-${code}.webp`) {
      warnings.push(`Row ${i + 2} (${code}): the box is a 3D design. Use a photo of the real box, or leave Box photo empty.`);
    }

    products.push({
      slug: code,
      name: needed("Name"),
      path: path.join("/"),
      colour: chosen("Colour", tags.colour),
      style: chosen("Style", tags.style),
      occasion: chosen("Occasion", tags.occasion),
      feeling,
      ...(material.length && { material }),
      detail: needed("Short detail"),
      priceCents,
      stock: stock ?? "",
      ...(isNew === "yes" && { isNew: true }),
      ...(example === "yes" && { isExample: true }),
      description: needed("Description"),
      photo: mainPhoto ?? { file: "", alt: "" },
      wornPhoto: photo("Worn photo"),
      trueSizePhoto: photo("True size photo"),
      boxPhoto: photo("Box photo"),
      ...(values.length && { option: { name: get("Choice name"), values } }),
      specs: headings.flatMap((h, c): [string, string][] =>
        h.toLowerCase().startsWith(DETAIL) && cells[c] ? [[h.slice(DETAIL.length).trim(), cells[c]]] : []),
      care: needed("Care"),
      ...(storyCells.length && { story: { headline: get(HEADLINE), parts: [...STORY, TRADITION].filter(get).map((name): [string, string] => [name, get(name)]) } }),
    });
  });
  const examples = products.filter((p) => p.isExample).length;
  if (examples) warnings.unshift(`${examples} products are examples. Replace them before you sell.`);
  if (!products.length && !problems.length) problems.push("No product has Show set to Yes.");
  return { products, problems, warnings };
}
