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
import blueStudsLarge from "@/images/blue-studs-5370643-large.webp";
import blueStuds from "@/images/blue-studs-5370643.webp";
import goldHoopsLarge from "@/images/gold-tone-hoops-13081070-large.webp";
import goldHoops from "@/images/gold-tone-hoops-13081070.webp";
import darkJhumkasLarge from "@/images/dark-tone-jhumkas-17501823-large.webp";
import darkJhumkas from "@/images/dark-tone-jhumkas-17501823.webp";
import fineChainLarge from "@/images/fine-chain-12194264-large.webp";
import fineChain from "@/images/fine-chain-12194264.webp";
import templeSetLarge from "@/images/temple-style-set-28347072-large.webp";
import templeSet from "@/images/temple-style-set-28347072.webp";
import beadSetLarge from "@/images/bead-edged-set-22839359-large.webp";
import beadSet from "@/images/bead-edged-set-22839359.webp";
import beadBraceletLarge from "@/images/bead-bracelet-10429340-large.webp";
import beadBracelet from "@/images/bead-bracelet-10429340.webp";
import pinkBanglesLarge from "@/images/pink-bangles-9808451-large.webp";
import pinkBangles from "@/images/pink-bangles-9808451.webp";
import silverRingsLarge from "@/images/silver-tone-rings-38909367-large.webp";
import silverRings from "@/images/silver-tone-rings-38909367.webp";
import ankletLarge from "@/images/anklet-8752663-large.webp";
import anklet from "@/images/anklet-8752663.webp";
import goldFabricLarge from "@/images/gold-coloured-fabric-7232413-large.webp";
import goldFabric from "@/images/gold-coloured-fabric-7232413.webp";
import dupattaLarge from "@/images/printed-dupatta-39866205-large.webp";
import dupatta from "@/images/printed-dupatta-39866205.webp";
import croppedTShirtLarge from "@/images/cropped-t-shirt-8148576-large.webp";
import croppedTShirt from "@/images/cropped-t-shirt-8148576.webp";
import creamTShirtLarge from "@/images/cream-t-shirt-20669538-large.webp";
import creamTShirt from "@/images/cream-t-shirt-20669538.webp";
import stripedPoloLarge from "@/images/striped-polo-20763273-large.webp";
import stripedPolo from "@/images/striped-polo-20763273.webp";
import blackToteLarge from "@/images/black-tote-1214212-large.webp";
import blackTote from "@/images/black-tote-1214212.webp";
import floralSlingLarge from "@/images/floral-sling-904350-large.webp";
import floralSling from "@/images/floral-sling-904350.webp";
import bucketBagLarge from "@/images/pink-bucket-bag-7159408-large.webp";
import bucketBag from "@/images/pink-bucket-bag-7159408.webp";
import bluePouchLarge from "@/images/blue-pouch-3850531-large.webp";
import bluePouch from "@/images/blue-pouch-3850531.webp";
import embroideredSkirt from "@/images/embroidered-skirt-6387638.webp";
import kasavuBorder from "@/images/kasavu-border.jpg";
import setMundu from "@/images/set-mundu.jpg";
import earringCutout from "@/images/earring-cutout-13595682.webp";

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
    path: "jewellery/earrings/drops",
    colour: ["Gold tone", "Red"],
    style: ["Kundan-style", "Beaded"],
    occasion: ["Celebrations", "Wedding"],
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
    path: "clothing/kurta-sets",
    colour: ["Cream"],
    style: ["Embroidered"],
    occasion: ["Celebrations"],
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
    path: "festival-wear/sarees/kasavu",
    colour: ["Cream", "Gold tone"],
    style: ["Printed"],
    occasion: ["Celebrations", "Onam", "Vishu"],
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
    path: "bags/baskets",
    colour: ["Brown"],
    style: ["Woven"],
    occasion: ["Everyday"],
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
    path: "jewellery/earrings/jhumkas",
    colour: ["Gold tone", "Red"],
    style: [],
    occasion: ["Everyday", "Celebrations"],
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
    path: "festival-wear/sarees/woven",
    colour: ["Black", "Red", "Green"],
    style: ["Woven"],
    occasion: ["Celebrations", "Wedding"],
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
    path: "bags/totes",
    colour: ["Brown"],
    style: ["Woven"],
    occasion: ["Everyday"],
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
    path: "clothing/kurtis-and-kurtas/kurtis",
    colour: ["Red"],
    style: ["Printed"],
    occasion: ["Everyday"],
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
    path: "jewellery/necklaces/pendants",
    colour: ["Gold tone"],
    style: ["Plain"],
    occasion: ["Everyday"],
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
    path: "bags/potlis",
    colour: ["Grey"],
    style: ["Beaded"],
    occasion: ["Celebrations", "Wedding"],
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
    path: "t-shirts/plain",
    colour: ["White"],
    style: ["Plain"],
    occasion: ["Everyday"],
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
    path: "jewellery/earrings/drops",
    colour: ["Silver tone"],
    style: ["Oxidised", "Beaded"],
    occasion: ["Celebrations"],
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
    path: "festival-wear/set-mundu",
    colour: ["Cream", "Red"],
    style: ["Printed"],
    occasion: ["Celebrations", "Onam", "Vishu"],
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
    path: "bags/handbags",
    colour: ["Brown", "Multicolour"],
    style: ["Woven", "Striped"],
    occasion: ["Everyday"],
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
    path: "t-shirts/polos",
    colour: ["Multicolour"],
    style: ["Plain"],
    occasion: ["Everyday"],
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "ready",
    description: "A plain polo in many colours, handy for teams and events.",
    photo: { src: poloShirts, large: poloShirtsLarge, alt: "Polo shirts in many colours on wooden hangers" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "blue-stone-studs",
    name: "Blue stone studs",
    path: "jewellery/earrings/studs",
    colour: ["Silver tone", "Blue"],
    style: [],
    occasion: ["Everyday"],
    detail: "[finish], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "Oval blue stones in a simple claw setting.",
    photo: { src: blueStuds, large: blueStudsLarge, alt: "Two silver-tone stud earrings with oval blue stones" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "gold-tone-hoops",
    name: "Gold-tone hoops",
    path: "jewellery/earrings/hoops",
    colour: ["Gold tone"],
    style: ["Plain"],
    occasion: ["Everyday"],
    detail: "[finish], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "Smooth, rounded hoops that suit almost anything.",
    photo: { src: goldHoops, large: goldHoopsLarge, alt: "Two smooth gold-tone hoop earrings on pale cloth" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "dark-tone-jhumkas",
    name: "Dark-tone jhumkas",
    path: "jewellery/earrings/jhumkas",
    colour: ["Silver tone", "Multicolour"],
    style: ["Oxidised", "Meenakari-style"],
    occasion: ["Celebrations", "Navratri"],
    detail: "[finish], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "Dark, antique-look domes with small panels of colour and a fringe of beads.",
    photo: { src: darkJhumkas, large: darkJhumkasLarge, alt: "Dark silver-tone jhumkas with coloured panels and bead fringes" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "fine-chain",
    name: "Fine chain",
    path: "jewellery/necklaces/chains",
    colour: ["Gold tone"],
    style: ["Plain"],
    occasion: ["Everyday"],
    detail: "[finish], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "A slim chain to wear alone or with a pendant.",
    photo: { src: fineChain, large: fineChainLarge, alt: "Fine gold-tone chain on a white display stand" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "temple-style-set",
    name: "Temple-style set",
    path: "jewellery/sets",
    colour: ["Gold tone"],
    style: ["Temple-style"],
    occasion: ["Celebrations", "Wedding", "Onam"],
    detail: "[finish], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "A short and a long necklace with matching earrings, covered in traditional motifs.",
    photo: { src: templeSet, large: templeSetLarge, alt: "Gold-tone short and long necklaces with matching earrings on a black stand" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "bead-edged-set",
    name: "Bead-edged set",
    path: "jewellery/sets",
    colour: ["Silver tone", "Pink"],
    style: ["Temple-style", "Beaded"],
    occasion: ["Celebrations", "Wedding"],
    detail: "[finish], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "A necklace and earrings with pink and green stones and pearl-look drops.",
    photo: { src: beadSet, large: beadSetLarge, alt: "Necklace and earrings with pink stones and pearl-look drops on a grey stand" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "bead-bracelet",
    name: "Bead bracelet",
    path: "jewellery/bangles-and-bracelets/bracelets",
    colour: ["Brown"],
    style: ["Beaded"],
    occasion: ["Everyday"],
    detail: "[finish], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "Clear brown beads with small silver-tone spacers.",
    photo: { src: beadBracelet, large: beadBraceletLarge, alt: "Bracelet of clear brown beads" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "pink-bangles",
    name: "Pink bangles",
    path: "jewellery/bangles-and-bracelets/bangles",
    colour: ["Pink", "Gold tone"],
    style: ["Embroidered"],
    occasion: ["Celebrations", "Wedding"],
    detail: "[finish], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "A bright stack of slim bangles with one broad flowered bangle.",
    photo: { src: pinkBangles, large: pinkBanglesLarge, alt: "Stack of bright pink bangles with flower decoration" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "silver-tone-rings",
    name: "Silver-tone rings",
    path: "jewellery/rings",
    colour: ["Silver tone"],
    style: ["Plain"],
    occasion: ["Everyday"],
    detail: "[finish], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "Rounded, sculptural rings with a mirror-like shine.",
    photo: { src: silverRings, large: silverRingsLarge, alt: "Polished silver-tone rings on a reflective surface" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "silver-tone-anklet",
    name: "Silver-tone anklet",
    path: "jewellery/feet/anklets",
    colour: ["Silver tone"],
    style: [],
    occasion: ["Everyday", "Celebrations"],
    detail: "[finish], [weight] g",
    priceCents: null,
    stock: "ready",
    description: "A patterned chain that sits lightly on the ankle.",
    photo: { src: anklet, large: ankletLarge, alt: "Silver-tone anklet worn on a bare foot" },
    specs: jewellerySpecs,
    care: jewelleryCare,
  },
  {
    slug: "embroidered-lehenga-skirt",
    name: "Embroidered lehenga skirt",
    path: "festival-wear/lehengas",
    colour: ["Orange", "Gold tone"],
    style: ["Embroidered"],
    occasion: ["Celebrations", "Wedding", "Navratri"],
    detail: "[fabric], [length] m",
    priceCents: null,
    stock: "ready",
    description: "A full orange skirt with a deep embroidered border.",
    photo: { src: embroideredSkirt, large: embroideredSkirt, alt: "Orange skirt with a heavily embroidered border" },
    specs: festivalSpecs,
    care: fabricCare,
  },
  {
    slug: "gold-coloured-fabric",
    name: "Gold-coloured fabric",
    path: "festival-wear/blouses/blouse-fabric",
    colour: ["Gold tone"],
    style: ["Plain"],
    occasion: ["Celebrations"],
    detail: "[fabric], [length] m",
    priceCents: null,
    stock: "ready",
    description: "Smooth, softly shining cloth for a matching blouse.",
    photo: { src: goldFabric, large: goldFabricLarge, alt: "Folds of smooth gold-coloured fabric" },
    specs: festivalSpecs,
    care: fabricCare,
  },
  {
    slug: "printed-dupatta",
    name: "Printed dupatta",
    path: "clothing/dupattas-and-scarves/dupattas",
    colour: ["Cream", "Red"],
    style: ["Printed"],
    occasion: ["Everyday", "Celebrations"],
    detail: "[fabric], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "Cream cloth with a flowing red print and patterned border.",
    photo: { src: dupatta, large: dupattaLarge, alt: "Cream and red printed cloth with a patterned border" },
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "cropped-t-shirt",
    name: "Cropped T-shirt",
    path: "t-shirts/plain",
    colour: ["White"],
    style: ["Plain"],
    occasion: ["Everyday"],
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "ready",
    description: "A shorter, boxy T-shirt with a neat round neck.",
    photo: { src: croppedTShirt, large: croppedTShirtLarge, alt: "White cropped T-shirt on a black hanger" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "cream-t-shirt",
    name: "Cream T-shirt",
    path: "t-shirts/plain",
    colour: ["Cream"],
    style: ["Plain"],
    occasion: ["Everyday"],
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "ready",
    description: "A roomy T-shirt in soft cream.",
    photo: { src: creamTShirt, large: creamTShirtLarge, alt: "Cream T-shirt on a hanger" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "striped-polo",
    name: "Striped polo",
    path: "t-shirts/polos",
    colour: ["White", "Brown"],
    style: ["Striped"],
    occasion: ["Everyday"],
    detail: "[fabric], [sizes]",
    priceCents: null,
    stock: "ready",
    description: "A zip-neck polo with broad bands in soft brown and white.",
    photo: { src: stripedPolo, large: stripedPoloLarge, alt: "Folded polo shirt with brown and white bands" },
    option: sizes,
    specs: clothingSpecs,
    care: fabricCare,
  },
  {
    slug: "black-tote",
    name: "Black tote",
    path: "bags/totes",
    colour: ["Black"],
    style: ["Plain"],
    occasion: ["Everyday"],
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A simple black tote with long handles.",
    photo: { src: blackTote, large: blackToteLarge, alt: "Black tote bag hanging on a wooden stand" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
  {
    slug: "floral-sling-bag",
    name: "Floral sling bag",
    path: "bags/slings",
    colour: ["White", "Blue"],
    style: ["Printed"],
    occasion: ["Everyday", "Celebrations"],
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A small, structured bag with blue flowers and a chain strap.",
    photo: { src: floralSling, large: floralSlingLarge, alt: "White bag with blue flowers and a silver-tone chain strap" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
  {
    slug: "pink-bucket-bag",
    name: "Pink bucket bag",
    path: "bags/slings",
    colour: ["Pink"],
    style: ["Plain"],
    occasion: ["Everyday"],
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A soft bucket shape with a drawstring top and tassels.",
    photo: { src: bucketBag, large: bucketBagLarge, alt: "Pink bucket bag hanging in front of green leaves" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
  {
    slug: "blue-drawstring-pouch",
    name: "Blue drawstring pouch",
    path: "bags/potlis",
    colour: ["Blue"],
    style: ["Plain"],
    occasion: ["Everyday"],
    detail: "[material], [size] cm",
    priceCents: null,
    stock: "ready",
    description: "A plain pouch for gifts, shoes or travel.",
    photo: { src: bluePouch, large: bluePouchLarge, alt: "Blue cloth pouch with a cream drawstring" },
    specs: bagSpecs,
    care: "[Care instructions]",
  },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const collectionOf = (product: Product) => product.path.split("/")[0];
export const inSection = (product: Product, path: string) => `${product.path}/`.startsWith(path && `${path}/`);

for (const p of products) {
  const trail = getTrail(p.path);
  if (!trail || trail.at(-1)?.children) throw new Error(`${p.slug}: "${p.path}" is not the last level in lib/taxonomy.ts`);
}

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
