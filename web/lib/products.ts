import type { StaticImageData } from "next/image";
import { products } from "@/generated/products";
import { collections, getTrail, type Section, tags } from "@/lib/taxonomy";

type Tag<K extends keyof typeof tags> = (typeof tags)[K][number];
export type Stock = "ready" | "pre-order" | "sold-out";
export type Photo = { src: StaticImageData; alt: string };
/** `large` is the same picture with more detail, for the product page. */
export type ProductPhoto = Photo & { large: StaticImageData };

export type Product = {
  slug: string;
  name: string;
  /** Where it sits in lib/taxonomy.ts, such as "jewellery/earrings/jhumkas". */
  path: string;
  colour: Tag<"colour">[];
  style: Tag<"style">[];
  occasion: Tag<"occasion">[];
  /** Only from the supplier's written details. Leave out if unsure. */
  material?: Tag<"material">[];
  /** One useful detail, shown under the name in the grid. */
  detail: string;
  /** Price in Australian cents, or null until it is decided. */
  priceCents: number | null;
  stock: Stock;
  /** Shown under "Newly chosen" on the home page. */
  isNew?: boolean;
  /** Made-up details, with a note to say so. */
  isExample?: boolean;
  description: string;
  photo: ProductPhoto;
  wornPhoto?: Photo;
  /** Photo cropped to the item, shown beside the measuring line. */
  trueSizePhoto?: Photo;
  /** The box the item comes in. */
  boxPhoto?: Photo;
  option?: { name: string; values: string[] };
  specs: [label: string, value: string][];
  care: string;
};

/** From the product sheet, checked by scripts/products.ts. */
export { products };
export const hasExamples = products.some((p) => p.isExample);

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const collectionOf = (product: Product) => product.path.split("/")[0];
export const inSection = (product: Product, path: string) => `${product.path}/`.startsWith(path && `${path}/`);

/** Products a section needs before it gets a page and a menu link. Raise to 4 before launch, so no page looks empty. */
const PAGE_MINIMUM = 1;

export type ShopSection = Section & { path: string; count: number };

/** The sections directly under a path ("" for the collections) that have enough products to show. */
export const sectionsIn = (path: string): ShopSection[] =>
  (path ? (getTrail(path)?.at(-1)?.children ?? []) : collections)
    .map((s) => {
      const full = path ? `${path}/${s.slug}` : s.slug;
      return { ...s, path: full, count: products.filter((p) => inSection(p, full)).length };
    })
    .filter((s) => s.count >= (path ? PAGE_MINIMUM : 1));

const withChildren = (s: ShopSection): ShopSection[] => [s, ...sectionsIn(s.path).flatMap(withChildren)];
/** Every collection, type and subtype that has a page. */
export const sections = sectionsIn("").flatMap(withChildren);

const audFormat = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });
export const formatPrice = (cents: number | null) =>
  cents === null ? "[price]" : audFormat.format(cents / 100);
