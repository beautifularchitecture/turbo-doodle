/** The wording the owner can change on the admin page, under "Text". Privacy, returns, safety and gift card terms are not here on purpose: they carry legal meaning. */
import { published } from "../generated/website.ts";
import type { Field, Values } from "./settings.ts";
import { site } from "./site.ts";

type Words = Field & { start: string };
const line = (key: string, label: string, start: string, most = 80): Words => ({ key, label, start, kind: "line", most });
const text = (key: string, label: string, start: string, most = 600, hint?: string): Words => ({ key, label, start, kind: "text", most, hint });
const list = (key: string, label: string, start: string[]): Words => ({ key, label, start: start.join("\n"), kind: "list", most: 1500, hint: "One on each line." });

export const PAGES = [
  { name: "Homepage", path: "/", fields: [
    line("home.title", "Headline", "Beautiful things, quietly made", 60),
    text("home.intro", "Introduction", "Jewellery, clothing, festival wear and bags, chosen piece by piece for the days you want to remember.", 220),
    line("home.button", "Gold button", "Shop the collection", 30),
    line("home.collections", "Heading above the collections", "Our collections", 50),
    line("home.group", "Group orders heading", "Celebrate as one", 50),
    text("home.groupText", "Group orders text", "Matching pieces for families, clubs and associations, arranged with care. Tell us the event, the date and how many you need.", 260),
    line("home.new", "Heading above new pieces", "Newly chosen", 50),
    line("home.promise", "Promise heading", "Beauty with nothing to hide", 50),
    text("home.promiseText", "Promise text", "Every piece measured. Every material named. You will know exactly what you are choosing before it is yours.", 260),
  ] },
  { name: "About", path: "/about/", fields: [
    line("about.title", "Title", "About us", 50),
    text("about.lead", "Introduction", "We are a small Sydney business with one goal: to offer premium, one-off pieces that you will be proud to wear, carry and give.", 300),
    text("about.story", "Our story", "We are a group of deeply passionate people. We love the curve of an earring, the fall of a saree and the story behind a pattern, and we can talk about them for hours. That love makes us hard to please.\n\nSo we choose jewellery, clothing, festival wear and bags one piece at a time. We would rather offer you a few things we believe in than many that we do not.", 2000, "Leave an empty line between paragraphs."),
    line("about.checks", "Heading above the steps", "How a piece earns its place", 60),
    text("about.checksText", "Text above the steps", "Beautiful is only the beginning. Every piece must pass each of these steps before we consider it worth selling.", 300),
    { key: "about.steps", label: "The steps", kind: "steps", most: 2500, hint: "One on each line: a title, a colon, then the text. Only say what we really do.", start: [
      "It has to move us: We look for character first: a detail, a colour or a shape we have not seen before. If a piece does not make us look twice, we leave it behind.",
      "AI looks for what we could miss: We use AI to compare photos, measurements, materials and descriptions, and to question anything that is missing or does not add up.",
      "People have the final say: Then it goes into human hands. We and the experts who help us look closely at the finish, the stitching, the stones and the clasps, and at how it feels to wear or carry.",
      "One last question: Would we be proud to give this to someone we love? Only a yes earns a place in our collection.",
    ].join("\n") } as Words,
    line("about.promise", "Promise heading", "Our promise", 50),
    text("about.promiseText", "Promise text", "We tell you what a piece is made of, how big it is and how to care for it, in plain words. If we have not tested something, we say so.", 500),
  ] },
  { name: "Care guide", path: "/care/", fields: [
    line("care.title", "Title", "Care guide", 50),
    text("care.lead", "Introduction", "A little care helps your pieces look good for longer.", 220),
    list("care.jewellery", "Jewellery care", [
      "Put jewellery on last, after perfume, make-up, hairspray and sunscreen have dried.", "Wipe it with a soft, dry cloth after wearing.", "Store each piece in its own zip bag or soft pouch.",
      "Take it off before showering, swimming, exercising or sleeping.", "Do not use silver dip, toothpaste or bicarb on plated, oxidised or stone-set pieces.",
    ]),
    text("care.clothing", "Clothing, festival wear and bags", "Follow the care label on each piece. [Care summary for each product type]", 1500, "Leave an empty line between paragraphs."),
  ] },
  { name: "Group orders", path: "/group-orders/", fields: [
    line("group.title", "Title", "Celebrate as one", 50),
    text("group.lead", "Introduction", "Matching jewellery, festival wear, T-shirts and custom bags for families, clubs and associations, arranged with care from first idea to the day itself.", 300),
    list("group.steps", "How it works", ["Tell us the event, quantity and date.", "Approve a sample and quote.", "Pay the deposit, then we order."]),
  ] },
  { name: "Help", path: "/help/", fields: [
    text("help.sizes", "Size guide", "Each product page shows its measurements. [Size chart for clothing and bangles]", 1500, "Leave an empty line between paragraphs."),
    text("help.delivery", "Delivery", "[Delivery cost, areas and timing]", 1500, "Promise only what we can keep."),
  ] },
  { name: "Gift cards", path: "/gift-cards/", fields: [
    line("gift.title", "Title", "Gift cards", 50),
    text("gift.lead", "Introduction", "Let them choose the piece they will reach for again and again.", 220),
  ] },
] satisfies { name: string; path: string; fields: Words[] }[];

const starts: Values = Object.fromEntries(PAGES.flatMap((p) => p.fields).map((f) => [f.key, f.start]));
export const wordsAsText = () => starts;
/** Puts in the shop's name and contact details. */
export const fill = (words: string, { name, contact }: { name: string; contact: string } = site) => words.replaceAll("{name}", name).replaceAll("{contact}", contact);
export const words = (key: string) => fill(published[key] || starts[key]);
/** "A title: the rest" in two. */
export const splitStep = (step: string) => [step.slice(0, step.indexOf(":")), step.slice(step.indexOf(":") + 1).trim()] as const;
