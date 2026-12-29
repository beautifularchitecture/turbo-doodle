/** What a piece can help someone feel or achieve. The stylist chat matches what people ask for to these.
    The Feeling column in the product sheet can use only these names. Add a new one here first, then in docs/stylist.md. */
export type Feeling = { name: string; meaning: string; /** Other words people use for it. */ words: string[] };

export const feelingGroups: { name: string; feelings: Feeling[] }[] = [
  {
    name: "Shape and line",
    feelings: [
      { name: "Elongating", meaning: "helps the whole figure look taller or longer", words: ["taller", "tall", "height", "longer legs", "long legs", "petite", "short", "lengthen"] },
      { name: "Neck-lengthening", meaning: "draws the eye down from the face, so the neck can look longer", words: ["long neck", "longer neck", "neck", "swan"] },
      { name: "Streamlined", meaning: "gives a clean, narrow outline", words: ["slim", "slimmer", "slimming", "sleek", "lean", "leaner", "thinner", "narrow"] },
      { name: "Face-framing", meaning: "brings attention to the face or balances its shape", words: ["face shape", "round face", "square face", "long face", "jaw", "cheekbones", "eyes"] },
      { name: "Waist-defining", meaning: "draws attention to the waist", words: ["waist", "hourglass", "curves", "curvy", "shape"] },
      { name: "Balanced", meaning: "evens out proportions", words: ["proportion", "proportions", "balance", "in proportion"] },
      { name: "Softening", meaning: "softens angles, sharp tailoring or strong colour", words: ["soften", "softer", "gentle", "soft"] },
    ],
  },
  {
    name: "Confidence",
    feelings: [
      { name: "Confident", meaning: "helps you feel sure of yourself", words: ["confidence", "self-assured", "assured", "sure of myself", "brave", "interview"] },
      { name: "Powerful", meaning: "has presence and authority", words: ["power", "strong", "strength", "commanding", "in charge", "boss", "leader"] },
      { name: "Bold", meaning: "strong colour or shape that does not hide", words: ["daring", "fearless", "loud", "striking", "strong colour"] },
      { name: "Statement", meaning: "one piece that carries the whole outfit", words: ["stand out", "noticed", "wow", "show stopper", "showstopper", "eye-catching", "attention", "centrepiece"] },
      { name: "Dramatic", meaning: "dark, large or theatrical", words: ["drama", "moody", "intense", "dark", "mysterious"] },
      { name: "Regal", meaning: "rich and ceremonial, like court jewellery", words: ["royal", "queen", "queenly", "princess", "majestic", "grand", "rich"] },
      { name: "Polished", meaning: "neat and finished", words: ["put together", "smart", "tidy", "neat", "sharp", "groomed", "well dressed"] },
      { name: "Professional", meaning: "suits work and formal meetings", words: ["work", "office", "meeting", "job", "business", "corporate", "colleagues"] },
    ],
  },
  {
    name: "Grace",
    feelings: [
      { name: "Elegant", meaning: "composed and beautifully simple", words: ["elegance", "classy", "stylish", "sophisticated", "chic", "dressy"] },
      { name: "Graceful", meaning: "moves or drapes softly", words: ["grace", "flowing", "fluid", "poised", "poise"] },
      { name: "Refined", meaning: "small, careful detail", words: ["delicate detail", "cultured", "tasteful", "fine"] },
      { name: "Romantic", meaning: "tender, floral or rosy", words: ["romance", "love", "date", "date night", "anniversary", "valentine", "dreamy"] },
      { name: "Delicate", meaning: "fine and light to look at", words: ["dainty", "slender", "tiny", "small", "fragile"] },
      { name: "Timeless", meaning: "will not look dated", words: ["classic", "forever", "lasting", "never out of style"] },
    ],
  },
  {
    name: "Calm",
    feelings: [
      { name: "Calm", meaning: "quiet colours and shapes that feel restful", words: ["peaceful", "serene", "relaxed", "quiet", "soothing", "tranquil", "less anxious", "nervous"] },
      { name: "Subtle", meaning: "noticed slowly, never loud", words: ["understated", "discreet", "not too much", "low-key", "modest", "simple"] },
      { name: "Minimal", meaning: "plain, with nothing extra", words: ["minimalist", "plain", "clean", "pared back", "less is more"] },
      { name: "Effortless", meaning: "looks good with little thought", words: ["easy", "quick", "no fuss", "low effort", "throw on"] },
      { name: "Comfortable", meaning: "easy to wear for a long day", words: ["comfort", "comfy", "all day", "loose", "roomy cut", "breathable", "not tight"] },
      { name: "Carefree", meaning: "relaxed, for slow days outdoors", words: ["free", "weekend", "holiday", "beach", "picnic", "casual", "market"] },
    ],
  },
  {
    name: "Joy",
    feelings: [
      { name: "Joyful", meaning: "lifts the mood with colour or movement", words: ["joy", "happy", "cheerful", "uplifting", "mood", "smile", "optimistic"] },
      { name: "Playful", meaning: "light-hearted, with a swing, tassel or surprise", words: ["fun", "cute", "quirky", "whimsical", "flirty"] },
      { name: "Radiant", meaning: "brings warmth or glow near the skin", words: ["glow", "glowing", "bright", "brighten", "luminous", "shine", "shiny"] },
      { name: "Sparkling", meaning: "catches the light with stones or beads", words: ["sparkle", "sparkly", "glitter", "glamorous", "glam", "bling", "dazzling"] },
      { name: "Vibrant", meaning: "full of strong colour", words: ["colourful", "colorful", "vivid", "lively", "colour"] },
      { name: "Warm", meaning: "reds, golds, browns and corals", words: ["warmth", "cosy", "cozy", "earthy tones", "autumn"] },
      { name: "Fresh", meaning: "clear, cool or light", words: ["cool", "crisp", "summer", "spring", "airy", "light colours"] },
      { name: "Youthful", meaning: "lively and light in spirit", words: ["young", "younger", "fresh-faced", "teen", "graduation"] },
    ],
  },
  {
    name: "Celebration and heritage",
    feelings: [
      { name: "Festive", meaning: "made for celebrations", words: ["festival", "celebration", "party", "diwali", "onam", "vishu", "navratri", "christmas", "eid"] },
      { name: "Ceremonial", meaning: "suits formal rites and family occasions", words: ["ceremony", "temple", "puja", "formal", "religious", "blessing"] },
      { name: "Bridal", meaning: "suits the bride, her family or guests", words: ["bride", "wedding", "engagement", "bridesmaid", "reception"] },
      { name: "Traditional", meaning: "keeps a long-standing style", words: ["tradition", "heritage", "cultural", "culture", "ethnic", "roots", "connected to my roots"] },
      { name: "Nostalgic", meaning: "feels like something from a family jewellery box", words: ["heirloom", "vintage", "antique", "memories", "grandmother", "old-fashioned", "retro"] },
      { name: "Dance-ready", meaning: "swings, chimes or opens as you move", words: ["dance", "dancing", "dancer", "garba", "dandiya", "movement", "sway"] },
    ],
  },
  {
    name: "Character",
    feelings: [
      { name: "Distinctive", meaning: "people will ask about it", words: ["unique", "different", "unusual", "uncommon", "interesting", "conversation"] },
      { name: "Artistic", meaning: "looks drawn, painted or sculpted", words: ["art", "arty", "creative", "painted", "sculptural", "expressive"] },
      { name: "Modern", meaning: "clean and of today", words: ["contemporary", "current", "trendy", "fashionable", "minimal modern"] },
      { name: "Bohemian", meaning: "free-spirited, textured and natural", words: ["boho", "hippie", "free spirit", "free-spirited"] },
      { name: "Natural", meaning: "cane, jute, cotton or earthy colours", words: ["nature", "earthy", "organic", "rustic", "raw", "woven"] },
    ],
  },
  {
    name: "Practical and thoughtful",
    feelings: [
      { name: "Versatile", meaning: "works with many outfits or in many ways", words: ["goes with everything", "match anything", "mix and match", "many ways", "everyday"] },
      { name: "Practical", meaning: "does a real job well", words: ["useful", "sturdy", "carry", "laptop", "books", "shopping", "errands"] },
      { name: "Hands-free", meaning: "leaves both hands free", words: ["crossbody", "both hands", "sling"] },
      { name: "Travel-ready", meaning: "packs easily or does several jobs on a trip", words: ["travel", "trip", "flight", "packing", "suitcase", "commute"] },
      { name: "Giftable", meaning: "an easy choice for someone else", words: ["gift", "present", "birthday", "for my mum", "for my sister", "for a friend", "thank you"] },
      { name: "Group-ready", meaning: "suits matching teams, clubs or families", words: ["group", "team", "club", "matching", "volunteers", "family photo"] },
    ],
  },
];

export const feelings = feelingGroups.flatMap((g) => g.feelings);
