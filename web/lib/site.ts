import { published } from "../generated/website.ts";
import { applySettings } from "./settings.ts";

/** The shop's starting settings. The owner changes most of them on the admin page, under "Settings", and what is published there wins.
 *  Change them here for everything else. Every page, email and invoice follows. How to: docs/settings.md
 *  Square brackets mark details that still need a decision.
 *  This file is public: never put a password, key or private address here. */
export const defaults = {
  // --- The name ---
  name: "Akriti", // Working name: not yet checked or registered.
  spelling: "Ākṛti", // How the About page writes it, with its marks.
  say: "AA-kri-ti",
  meaning: "form",
  // The gold name on the homepage, in this order, which the owner chose.
  // After changing one, run scripts/shop-names.py to draw it again.
  names: [
    { lang: "en", language: "English", name: "Ākṛti" },
    { lang: "hi", language: "Hindi and Nepali", name: "आकृति" },
    { lang: "pa", language: "Punjabi", name: "ਆਕ੍ਰਿਤੀ" },
    { lang: "ta", language: "Tamil", name: "ஆகிருதி" },
    { lang: "ml", language: "Malayalam", name: "ആകൃതി" },
    { lang: "gu", language: "Gujarati", name: "આકૃતિ" },
    { lang: "te", language: "Telugu", name: "ఆకృతి" },
    { lang: "bn", language: "Bengali", name: "আকৃতি" },
    { lang: "si", language: "Sinhala", name: "ආකෘති" },
    { lang: "ar", language: "Arabic", name: "أكريتي" },
  ],
  description: "Jewellery, clothing, festival wear and bags, chosen piece by piece for the days you want to remember.", // For search results.

  // --- The business ---
  abn: "[number]",
  contact: "[email or phone]",
  city: "Sydney, Australia",
  address: "https://akriti.thebeautifularchitecture.workers.dev", // Change it in Cloudflare and Google first.

  // --- Selling ---
  // One delivery price for every order, in cents. Online payment stays closed while this is null.
  deliveryCents: null as number | null, // [delivery price]
  // Amounts a gift card can be bought for, in cents.
  giftCardCents: [500, 1000, 1500],

  // --- The AI stylist ---
  stylistName: "Akriti",
  // Set to false to hide the chat.
  stylistOpen: true,
};

/** The settings in use: the ones above, with what was published on the admin page. */
export const site = applySettings(defaults, published);

/** The line about the name on the About page, or nothing. */
export const nameNote = ({ name, spelling, say, meaning }: Pick<typeof defaults, "name" | "spelling" | "say" | "meaning">) => {
  const how = [spelling, say && `say ${say}`].filter(Boolean).join(", ");
  return how || meaning ? `${name}${how && ` (${how})`}${meaning && ` means “${meaning}”`}.` : "";
};
