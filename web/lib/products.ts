import type { StaticImageData } from "next/image";
import collarNecklace from "@/images/collar-necklace.jpg";
import dress from "@/images/dress.jpg";
import jhumkaPair from "@/images/jhumka-pair.jpg";
import jhumkaTrueSize from "@/images/jhumka-true-size.jpg";
import jhumka from "@/images/jhumka.jpg";
import juteTote from "@/images/jute-tote.jpg";
import kasavuBorder from "@/images/kasavu-border.jpg";
import kurtaSet from "@/images/kurta-set.jpg";
import pearls from "@/images/pearls.jpg";
import pendant from "@/images/pendant.jpg";
import potli from "@/images/potli.jpg";
import setMundu from "@/images/set-mundu.jpg";
import sling from "@/images/sling.jpg";
import tshirt from "@/images/tshirt.jpg";

export const categories = [
  { slug: "jewellery", name: "Jewellery" },
  { slug: "clothing", name: "Clothing" },
  { slug: "festival-wear", name: "Festival wear" },
  { slug: "bags", name: "Bags" },
] as const;

export type CategorySlug = (typeof categories)[number]["slug"];
export type Stock = "ready" | "pre-order" | "sold-out";
export type Photo = { src: StaticImageData; alt: string };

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
  photo: Photo;
  /** Larger first photo for the product page. */
  mainPhoto?: Photo;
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
    slug: "blue-enamel-jhumkas",
    name: "Blue enamel jhumkas",
    category: "jewellery",
    detail: "[finish], [weight] g each",
    priceCents: null,
    stock: "ready",
    description:
      "Domed earrings with a stone-set flower, deep blue enamel and rows of small pearl-look beads. Made for celebrations.",
    photo: { src: jhumka, alt: "Jhumka earring with a clear stone flower and blue enamel dome" },
    mainPhoto: {
      src: jhumkaPair,
      alt: "Pair of jhumka earrings with clear stone flowers, blue enamel domes and pearl-look drops",
    },
    trueSizePhoto: { src: jhumkaTrueSize, alt: "One earring beside a line showing its length" },
    option: { name: "Colour", values: ["Blue", "[Colour 2]"] },
    specs: [
      ["Length", "[00] mm"],
      ["Weight", "[0] g each"],
      ["Base metal", "[metal]"],
      ["Finish", "[finish]"],
      ["Post", "[metal]"],
      ["Nickel", "[nickel status]"],
      ["Stones", "[glass or synthetic]"],
    ],
    care: "Put them on last, after perfume and hairspray. Wipe with a soft, dry cloth and store in a pouch. Keep them dry, as water can loosen the stones.",
  },
  {
    slug: "painted-kasavu-saree",
    name: "Painted kasavu saree",
    category: "festival-wear",
    detail: "[fabric], [length] m",
    priceCents: null,
    stock: "pre-order",
    description: "Cream cloth with a wide gold-coloured border and flowing painted flowers.",
    photo: { src: kasavuBorder, alt: "Cream cloth with a gold border and painted flowers" },
    specs: festivalSpecs,
    care: fabricCare,
  },
  {
    slug: "woven-sling-bag",
    name: "Woven sling bag",
    category: "bags",
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A soft brown woven bag with a pointed flap and a long strap.",
    photo: { src: sling, alt: "Brown woven sling bag" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
  {
    slug: "kurta-set-with-scarf",
    name: "Kurta set with scarf",
    category: "clothing",
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "ready",
    description: "A green kurta with embroidered sleeves and a bright matching scarf.",
    photo: { src: kurtaSet, alt: "Green kurta worn with a bright scarf" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "pearl-look-strand",
    name: "Pearl-look strand",
    category: "jewellery",
    detail: "[material], [length] cm",
    priceCents: null,
    stock: "ready",
    description: "A simple strand of round pearl-look beads, for every day or a celebration.",
    photo: { src: pearls, alt: "String of round pearl-look beads" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "printed-t-shirt",
    name: "Printed T-shirt",
    category: "clothing",
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "ready",
    description: "A green crew-neck T-shirt with a white print.",
    photo: { src: tshirt, alt: "Green T-shirt with a white print" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "beaded-potli",
    name: "Beaded potli",
    category: "bags",
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A small drawstring pouch covered in beadwork, for festive evenings.",
    photo: { src: potli, alt: "Beaded drawstring pouch" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
  {
    slug: "printed-set-mundu",
    name: "Printed set mundu",
    category: "festival-wear",
    detail: "[fabric], [length] m",
    priceCents: null,
    stock: "ready",
    description: "Cream cloth with a deep red and yellow leaf border.",
    photo: { src: setMundu, alt: "Cream cloth with a printed border" },
    specs: festivalSpecs,
    care: fabricCare,
  },
  {
    slug: "enamel-collar-necklace",
    name: "Enamel collar necklace",
    category: "jewellery",
    detail: "[material], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "A curved gold-tone collar with coloured enamel and small drops.",
    photo: { src: collarNecklace, alt: "Gold-tone necklace with coloured enamel and small drops" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "woven-jute-tote",
    name: "Woven jute tote",
    category: "bags",
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A roomy natural tote with rope handles and brown flowers.",
    photo: { src: juteTote, alt: "Woven jute bag with brown flowers" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
  {
    slug: "embroidered-long-dress",
    name: "Embroidered long dress",
    category: "clothing",
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "sold-out",
    description: "A long red dress with embroidered cuffs and hem.",
    photo: { src: dress, alt: "Long red dress with embroidered cuffs" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "oval-pendant",
    name: "Oval pendant",
    category: "jewellery",
    detail: "[material], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "A dark silver-tone pendant with an amber-coloured stone.",
    photo: { src: pendant, alt: "Oval pendants with amber-coloured stones" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const getCategory = (slug: string) => categories.find((c) => c.slug === slug);

const audFormat = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });
export const formatPrice = (cents: number | null) =>
  cents === null ? "[price]" : audFormat.format(cents / 100);
