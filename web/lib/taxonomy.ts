/** How the shop is organised: collection, type, subtype. See docs/shop-structure-plan.md.
    A section shows on the site only when it has products, so it is safe to list more here than we stock. */
export type Section = {
  slug: string;
  name: string;
  intro: string;
  /** Other words people search for. */
  also?: string[];
  children?: Section[];
};

export const collections: Section[] = [
  {
    slug: "jewellery", name: "Jewellery", intro: "Pieces that catch the light, hold a memory and make an ordinary day feel considered.", also: ["jewelry"],
    children: [
      {
        slug: "earrings", name: "Earrings", intro: "The first thing they notice, from a single point of light to a sweeping festive drop.",
        children: [
          { slug: "jhumkas", name: "Jhumkas", intro: "Bell-shaped domes with centuries of dance in them. They move as you do.", also: ["jhumki", "jhumka", "bell"] },
          { slug: "chandbalis", name: "Chandbalis", intro: "The new moon, worn at the ear and often finished with beads.", also: ["chandbali", "crescent"] },
          { slug: "hoops", name: "Hoops", intro: "The perfect circle, from barely there to beautifully bold.", also: ["bali"] },
          { slug: "studs", name: "Studs", intro: "One small point of light, close to the face.", also: ["tops"] },
          { slug: "drops", name: "Drops", intro: "Length, movement and a little drama below the ear.", also: ["dangle", "danglers"] },
          { slug: "ear-chains", name: "Ear chains and cuffs", intro: "Chains and cuffs that follow the ear.", also: ["kaan chain"] },
        ],
      },
      {
        slug: "necklaces", name: "Necklaces", intro: "From a fine line of light to a piece that speaks for the whole outfit.", also: ["neck"],
        children: [
          { slug: "pendants", name: "Pendants", intro: "One beautiful idea on a fine chain.", also: ["locket"] },
          { slug: "chains", name: "Chains", intro: "Fluid, delicate lines to wear alone or layer as you please." },
          { slug: "chokers", name: "Chokers", intro: "Necklaces that sit high on the neck." },
          { slug: "long-necklaces", name: "Long necklaces", intro: "Long and layered pieces for festive wear.", also: ["haram", "layered", "mala"] },
        ],
      },
      {
        slug: "bangles-and-bracelets", name: "Bangles and bracelets", intro: "Colour, chime and shimmer for the wrist. Stack them, or let one speak.", also: ["wrist"],
        children: [
          { slug: "bangles", name: "Bangles", intro: "Circles of colour and light, singly or in singing sets.", also: ["chudi", "churi"] },
          { slug: "kada", name: "Kada", intro: "Broad, solid bangles.", also: ["cuff"] },
          { slug: "bracelets", name: "Bracelets", intro: "Beads, chains and charms that turn every gesture into something graceful." },
          { slug: "hand-chains", name: "Hand chains", intro: "A bracelet and ring joined by fine chains.", also: ["hathphool"] },
        ],
      },
      { slug: "rings", name: "Rings", intro: "Sculpture for the hand, from the purest band to the boldest curve." },
      {
        slug: "feet", name: "Anklets and toe rings", intro: "Quiet luxuries for the ankle and the toes.", also: ["payal"],
        children: [
          { slug: "anklets", name: "Anklets", intro: "A delicate line at the ankle, seen only when you move.", also: ["payal", "foot"] },
          { slug: "toe-rings", name: "Toe rings", intro: "Small rings, often sold in pairs.", also: ["bichiya"] },
        ],
      },
      {
        slug: "hair-and-head", name: "Hair and head", intro: "Finishing pieces for hair and face.",
        children: [
          { slug: "maang-tikkas", name: "Maang tikkas", intro: "A pendant worn along the hair parting.", also: ["tikka", "bindiya", "forehead"] },
          { slug: "hair-pieces", name: "Hair pieces", intro: "Pins, combs and hair ornaments.", also: ["clip", "comb", "juda"] },
          { slug: "nose-pins", name: "Nose pins and rings", intro: "Small pins, studs and rings for the nose.", also: ["nath"] },
        ],
      },
      {
        slug: "body", name: "Waist belts and armlets", intro: "Festive pieces for the waist and arm.",
        children: [
          { slug: "waist-belts", name: "Waist belts", intro: "Decorated belts, often worn over a saree.", also: ["vaddanam", "kamarbandh"] },
          { slug: "armlets", name: "Armlets", intro: "Bands worn on the upper arm.", also: ["bajuband", "vanki"] },
        ],
      },
      { slug: "sets", name: "Jewellery sets", intro: "Necklace and earrings, composed as one. Everything matched, nothing left to chance.", also: ["bridal", "matching"] },
      { slug: "brooches", name: "Brooches and saree pins", intro: "Pins to fasten or decorate a drape." },
    ],
  },
  {
    slug: "clothing", name: "Clothing", intro: "Clean lines, graceful drape and detail that rewards a second look.", also: ["clothes", "wear"],
    children: [
      {
        slug: "kurtis-and-kurtas", name: "Kurtis and kurtas", intro: "Flowing tunics to dress up, dress down and live in.", also: ["tunic", "top"],
        children: [
          { slug: "kurtis", name: "Kurtis", intro: "Short to knee-length tunics, full of colour and ease." },
          { slug: "kurtas", name: "Kurtas", intro: "Longer tunics, usually to the knee or below." },
        ],
      },
      { slug: "kurta-sets", name: "Kurta sets", intro: "A kurta and trousers in perfect agreement, sometimes with a dupatta to finish.", also: ["salwar", "churidar", "suit"] },
      {
        slug: "dresses", name: "Dresses", intro: "One-piece styles for warm days and special ones.",
        children: [
          { slug: "a-line", name: "A-line dresses", intro: "Gently wider towards the hem." },
          { slug: "midi", name: "Midi dresses", intro: "Dresses that finish below the knee." },
          { slug: "maxi", name: "Maxi dresses", intro: "Full-length dresses." },
          { slug: "anarkali", name: "Anarkalis", intro: "A fitted top with a full, flared skirt." },
        ],
      },
      { slug: "tops-and-shirts", name: "Tops and shirts", intro: "Light layers for every day.", also: ["blouse"] },
      { slug: "pants-and-skirts", name: "Pants and skirts", intro: "Pieces to pair with a kurti or top.", also: ["palazzo", "leggings", "trousers"] },
      {
        slug: "dupattas-and-scarves", name: "Dupattas and scarves", intro: "One soft layer, and the whole outfit changes.",
        children: [
          { slug: "dupattas", name: "Dupattas", intro: "Long, flowing scarves that bring movement to a kurta or lehenga.", also: ["chunni"] },
          { slug: "scarves", name: "Scarves and stoles", intro: "Lighter pieces for every day." },
          { slug: "shawls", name: "Shawls", intro: "Larger, warmer wraps." },
        ],
      },
      { slug: "mens-kurtas", name: "Men’s kurtas", intro: "Kurtas in men’s sizes.", also: ["mens"] },
    ],
  },
  {
    slug: "t-shirts", name: "T-shirts", intro: "The essentials, refined: good cotton, clean shapes and nothing out of place.", also: ["tshirt", "tee"],
    children: [
      { slug: "plain", name: "Plain T-shirts", intro: "The quiet foundation of a beautiful wardrobe." },
      { slug: "printed", name: "Printed T-shirts", intro: "Original printed designs.", also: ["graphic"] },
      { slug: "polos", name: "Polos", intro: "A crisp collar and confident colour, for one person or a whole team.", also: ["collar"] },
      { slug: "hoodies", name: "Hoodies and sweatshirts", intro: "Warmer layers for cooler days.", also: ["jumper"] },
    ],
  },
  {
    slug: "festival-wear", name: "Festival wear", intro: "For the days you will talk about for years: sarees, set mundu and lehengas with ceremony in every fold.", also: ["festive", "traditional", "ethnic"],
    children: [
      {
        slug: "sarees", name: "Sarees", intro: "One unbroken length of cloth, and endless ways to make it yours.", also: ["sari"],
        children: [
          { slug: "kasavu", name: "Kasavu sarees", intro: "Calm cream cloth and a gleaming, gold-coloured border: the grace of Onam and Vishu.", also: ["kerala", "settu"] },
          { slug: "woven", name: "Woven sarees", intro: "Colour and pattern built thread by thread, as part of the cloth itself.", also: ["brocade", "handloom"] },
          { slug: "printed", name: "Printed sarees", intro: "Printed flowers, borders and motifs." },
          { slug: "embroidered", name: "Embroidered sarees", intro: "Raised thread and sparkle for occasions." },
        ],
      },
      { slug: "set-mundu", name: "Set mundu", intro: "Two cloths, one graceful line. The timeless festival dress of cream and colour.", also: ["mundum neriyathum", "neriyathu", "settu"] },
      { slug: "mundu", name: "Mundu", intro: "A single lower cloth, often worn by men.", also: ["dhoti", "veshti", "lungi"] },
      { slug: "lehengas", name: "Lehengas", intro: "Sweeping skirts for weddings, dancing and unforgettable entrances.", also: ["chaniya choli", "ghagra", "skirt"] },
      {
        slug: "blouses", name: "Blouses and fabric", intro: "The finishing note that makes a saree entirely yours.",
        children: [
          { slug: "blouse-fabric", name: "Blouse fabric", intro: "Beautiful unstitched cloth, ready for your tailor and your imagination.", also: ["material"] },
          { slug: "ready-made-blouses", name: "Ready-made blouses", intro: "Stitched blouses, ready to wear.", also: ["choli"] },
        ],
      },
    ],
  },
  {
    slug: "bags", name: "Bags", intro: "Companions with character, from morning markets to festive evenings.",
    children: [
      { slug: "totes", name: "Totes", intro: "Generous, easy and always at your shoulder.", also: ["shopping", "shopper"] },
      { slug: "slings", name: "Slings", intro: "Small, polished and hands-free.", also: ["crossbody", "shoulder"] },
      { slug: "potlis", name: "Potlis and pouches", intro: "Gathered pouches that hold a little and say a great deal.", also: ["potli", "drawstring"] },
      { slug: "clutches", name: "Clutches", intro: "Small bags to hold in the hand.", also: ["purse", "evening"] },
      { slug: "handbags", name: "Handbags", intro: "Structured shapes with presence, made to be carried in the hand.", also: ["purse"] },
      { slug: "baskets", name: "Baskets", intro: "Natural weaves with sunlight in them, for slow mornings and warm days.", also: ["straw", "cane"] },
      { slug: "small-purses", name: "Purses and small cases", intro: "Coin purses, make-up bags and small cases.", also: ["wallet"] },
      { slug: "backpacks", name: "Backpacks", intro: "Hands-free bags for work and travel." },
    ],
  },
];

/** The only tags products can use. Add a new one here first. */
export const tags = {
  colour: ["White", "Cream", "Grey", "Black", "Red", "Pink", "Orange", "Yellow", "Green", "Blue", "Purple", "Brown", "Gold tone", "Silver tone", "Multicolour"],
  material: ["Brass", "Alloy", "Cotton", "Linen", "Silk", "Jute", "Cane"],
  style: ["Oxidised", "Kundan-style", "Temple-style", "Meenakari-style", "Beaded", "Block print", "Chikankari-style", "Embroidered", "Mirror work", "Printed", "Striped", "Woven", "Plain"],
  occasion: ["Everyday", "Celebrations", "Wedding", "Vishu", "Onam", "Navratri", "Diwali"],
} as const;

export const swatches: Partial<Record<string, string>> = {
  White: "#ffffff", Cream: "#f3ead6", Grey: "#a9adab", Black: "#232323", Red: "#b3263a", Pink: "#e58f9e", Orange: "#dd7a35",
  Yellow: "#edc53f", Green: "#4d7d57", Blue: "#365f9c", Purple: "#6f4a86", Brown: "#7b5537", "Gold tone": "#c9a24d", "Silver tone": "#c3c8cc",
  Multicolour: "conic-gradient(#b3263a, #edc53f, #4d7d57, #365f9c, #b3263a)",
};

/** "jewellery/earrings" gives the Jewellery and Earrings sections, or null if there is no such section. */
export function getTrail(path: string): Section[] | null {
  const trail: Section[] = [];
  let level: Section[] | undefined = collections;
  for (const slug of path.split("/")) {
    const section: Section | undefined = level?.find((s) => s.slug === slug);
    if (!section) return null;
    trail.push(section);
    level = section.children;
  }
  return trail;
}
