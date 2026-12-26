import type { StaticImageData } from "next/image";
import basketBagsLarge from "@/images/basket-bags-8356229-large.webp";
import basketBags from "@/images/basket-bags-8356229.webp";
import beadedPotliLarge from "@/images/beaded-potli-9547835-large.webp";
import beadedPotli from "@/images/beaded-potli-9547835.webp";
import brocadeSareeLarge from "@/images/brocade-saree-5439054-large.webp";
import brocadeSaree from "@/images/brocade-saree-5439054.webp";
import goldJhumkasLarge from "@/images/gold-tone-jhumkas-29415954-large.webp";
import goldJhumkas from "@/images/gold-tone-jhumkas-29415954.webp";
import kurtaSetLarge from "@/images/kurta-set-20788490-large.webp";
import kurtaSet from "@/images/kurta-set-20788490.webp";
import openWeaveToteLarge from "@/images/open-weave-tote-29037186-large.webp";
import openWeaveTote from "@/images/open-weave-tote-29037186.webp";
import pearlDropsLarge from "@/images/pearl-drops-13595682-large.webp";
import pearlDrops from "@/images/pearl-drops-13595682.webp";
import poloShirtsLarge from "@/images/polo-shirts-38928670-large.webp";
import poloShirts from "@/images/polo-shirts-38928670.webp";
import printedKurtiLarge from "@/images/printed-kurti-35504991-large.webp";
import printedKurti from "@/images/printed-kurti-35504991.webp";
import roundPendantsLarge from "@/images/round-pendants-29502932-large.webp";
import roundPendants from "@/images/round-pendants-29502932.webp";
import silverDropsLarge from "@/images/silver-tone-drops-20850030-large.webp";
import silverDrops from "@/images/silver-tone-drops-20850030.webp";
import whiteTShirtLarge from "@/images/white-t-shirt-18257675-large.webp";
import whiteTShirt from "@/images/white-t-shirt-18257675.webp";
import wovenHandbagLarge from "@/images/woven-handbag-31039969-large.webp";
import wovenHandbag from "@/images/woven-handbag-31039969.webp";
import kasavuBorder from "@/images/kasavu-border.jpg";
import setMundu from "@/images/set-mundu.jpg";
import earringCutout from "@/images/earring-cutout-13595682.webp";

export const categories = [
  { slug: "jewellery", name: "Jewellery" },
  { slug: "clothing", name: "Clothing" },
  { slug: "festival-wear", name: "Festival wear" },
  { slug: "bags", name: "Bags" },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];
export type Stock = "ready" | "pre-order" | "sold-out";
export type Photo = { src: StaticImageData; alt: string };
/** `large` is the same picture with more detail, for the product page. */
export type ProductPhoto = Photo & { large: StaticImageData };

export type Product = {
  slug: string;
  name: string;
  category: CategorySlug;
  /** One useful detail, shown under the name in the grid. */
  detail: string;
  /** Price in Australian cents, or null until it is decided. */
  priceCents: number | null;
  stock: Stock;
  description: string;
  photo: ProductPhoto;
  /** Photo cropped to the item, shown beside the measuring line. */
  trueSizePhoto?: Photo;
  option?: { name: string; values: string[] };
  specs: [label: string, value: string][];
  care: string;
};

const jewelleryCare =
  "Put it on last, after perfume and hairspray. Wipe with a soft, dry cloth and store in a pouch. Keep it dry.";
const fabricCare = "[Care instructions, matching the sewn-in care label]";

const jewellerySpecs: Product["specs"] = [
  ["Length", "[00] mm"],
  ["Weight", "[0] g"],
  ["Base metal", "[metal]"],
  ["Finish", "[finish]"],
  ["Nickel", "[nickel status]"],
  ["Stones", "[glass or synthetic]"],
];
const clothingSpecs: Product["specs"] = [
  ["Fabric", "[fibre content]"],
  ["Lining", "[lining]"],
  ["Length", "[00] cm"],
  ["Chest", "[00] cm for each size"],
];
const festivalSpecs: Product["specs"] = [
  ["Fabric", "[fibre content]"],
  ["Border", "[border type]"],
  ["Length and width", "[0] m x [0] m"],
  ["Blouse piece", "[included or not]"],
];
const bagSpecs: Product["specs"] = [
  ["Material", "[material]"],
  ["Size", "[00] x [00] cm"],
  ["Handle drop", "[00] cm"],
  ["Closure", "[closure]"],
];
const sizes = { name: "Size", values: ["[Size 1]", "[Size 2]", "[Size 3]"] };

/** Example products only. Replace with real stock, photos and details. */
export const products: Product[] = [
  {
    slug: "pearl-drop-earrings",
    name: "Pearl-drop earrings",
    category: "jewellery",
    detail: "[finish], [weight] g each",
    priceCents: null,
    stock: "ready",
    description: "Stone-set flowers above a crescent, with rows of pearl-look drops and dark red beads. Made for celebrations.",
    photo: { src: pearlDrops, large: pearlDropsLarge, alt: "Gold-tone earring with a clear stone flower, dark red beads and pearl-look drops" },
    trueSizePhoto: { src: earringCutout, alt: "One earring beside a line showing its length" },
    option: { name: "Colour", values: ["Dark red", "[Colour 2]"] },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "embroidered-kurta-set",
    name: "Embroidered kurta set",
    category: "clothing",
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "ready",
    description: "A cream kurta and trousers with a fine band of floral embroidery.",
    photo: { src: kurtaSet, large: kurtaSetLarge, alt: "Cream kurta with a floral embroidered trim" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "painted-kasavu-saree",
    name: "Painted kasavu saree",
    category: "festival-wear",
    detail: "[fabric], [length] m",
    priceCents: null,
    stock: "pre-order",
    description: "Cream cloth with a wide gold-coloured border and flowing painted flowers.",
    photo: { src: kasavuBorder, large: kasavuBorder, alt: "Cream cloth with a gold border and painted flowers" },
    specs: festivalSpecs,
    care: fabricCare,
  },
  {
    slug: "woven-basket-bag",
    name: "Woven basket bag",
    category: "bags",
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A tall natural basket with one slim handle, light enough for every day.",
    photo: { src: basketBags, large: basketBagsLarge, alt: "Two natural woven basket bags" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
  {
    slug: "gold-tone-jhumkas",
    name: "Gold-tone jhumkas",
    category: "jewellery",
    detail: "[finish], [weight] g each",
    priceCents: null,
    stock: "ready",
    description: "Small domed earrings with a red stone and patterned drops.",
    photo: { src: goldJhumkas, large: goldJhumkasLarge, alt: "Gold-tone jhumka earrings with red stones, lying on white silk" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "patterned-border-saree",
    name: "Patterned border saree",
    category: "festival-wear",
    detail: "[fabric], [length] m",
    priceCents: null,
    stock: "ready",
    description: "Dark cloth with red flowers and a bright red and green border.",
    photo: { src: brocadeSaree, large: brocadeSareeLarge, alt: "Dark floral cloth with a red and green border, beside red patterned cloth" },
    specs: festivalSpecs,
    care: fabricCare,
  },
  {
    slug: "open-weave-tote",
    name: "Open-weave tote",
    category: "bags",
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A deep, stretchy tote for markets, beach days and flowers.",
    photo: { src: openWeaveTote, large: openWeaveToteLarge, alt: "Brown open-weave tote filled with white daisies" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
  {
    slug: "printed-kurti",
    name: "Printed kurti",
    category: "clothing",
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "sold-out",
    description: "A knee-length red kurti covered in flowers. Wear it with jeans or leggings.",
    photo: { src: printedKurti, large: printedKurtiLarge, alt: "Red floral kurti worn with jeans" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "round-pendants",
    name: "Round pendants",
    category: "jewellery",
    detail: "[material], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "A textured disc or a pleated fan, each on a fine gold-tone chain.",
    photo: { src: roundPendants, large: roundPendantsLarge, alt: "Two gold-tone pendant necklaces and a ring on a white surface" },
    option: { name: "Style", values: ["Disc", "Fan"] },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "beaded-potli",
    name: "Beaded potli",
    category: "bags",
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A silver-grey drawstring pouch covered in beads, for festive evenings.",
    photo: { src: beadedPotli, large: beadedPotliLarge, alt: "Silver-grey drawstring pouch covered in beads" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
  {
    slug: "white-t-shirt",
    name: "White T-shirt",
    category: "clothing",
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "ready",
    description: "A simple crew-neck T-shirt with a relaxed fit.",
    photo: { src: whiteTShirt, large: whiteTShirtLarge, alt: "White T-shirt on a hanger" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "silver-tone-drops",
    name: "Silver-tone drops",
    category: "jewellery",
    detail: "[finish], [weight] g each",
    priceCents: null,
    stock: "ready",
    description: "Long earrings with patterned panels and clusters of pearl-look beads.",
    photo: { src: silverDrops, large: silverDropsLarge, alt: "Silver-tone drop earrings with pearl-look beads" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "printed-set-mundu",
    name: "Printed set mundu",
    category: "festival-wear",
    detail: "[fabric], [length] m",
    priceCents: null,
    stock: "ready",
    description: "Cream cloth with a deep red and yellow leaf border.",
    photo: { src: setMundu, large: setMundu, alt: "Cream cloth with a printed border" },
    specs: festivalSpecs,
    care: fabricCare,
  },
  {
    slug: "patterned-handbag",
    name: "Patterned handbag",
    category: "bags",
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A sturdy woven bag with striped bands and dark handles.",
    photo: { src: wovenHandbag, large: wovenHandbagLarge, alt: "Woven handbag with striped bands, held in front of a pink dress" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
  {
    slug: "polo-shirt",
    name: "Polo shirt",
    category: "clothing",
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "ready",
    description: "A plain polo in many colours, handy for teams and events.",
    photo: { src: poloShirts, large: poloShirtsLarge, alt: "Polo shirts in many colours on wooden hangers" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);

const audFormat = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });
export const formatPrice = (cents: number | null) =>
  cents === null ? "[price]" : audFormat.format(cents / 100);
