/** The settings the owner can change on the admin page. Each is kept as text, by its key. */
import type { defaults } from "./site.ts";

export type Site = typeof defaults;
/** What was changed, by key. Anything missing keeps its starting value. */
export type Values = Record<string, string>;
export type Field = { key: string; label: string; hint?: string; kind: "line" | "text" | "list" | "steps" | "yes" | "logo"; most: number; empty?: boolean };

const plain = (cents: number) => (cents % 100 ? (cents / 100).toFixed(2) : String(cents / 100));
/** "12.50" in cents, or NaN. */
const cents = (text: string) => (/^\d{1,4}(\.\d{1,2})?$/.test(text) ? Math.round(Number(text) * 100) : NaN);
const amounts = (text: string) => text.split(",").map((part) => cents(part.trim().replace(/^\$/, "")));

/** The settings as the admin page shows them. */
export function settingsAsText(site: Site): Values {
  return {
    name: site.name, spelling: site.spelling, say: site.say, meaning: site.meaning, ...Object.fromEntries(site.names.map((n) => [`names.${n.lang}`, n.name])), description: site.description,
    "logo.small": "", "logo.round": "", abn: site.abn, contact: site.contact, city: site.city,
    delivery: site.deliveryCents === null ? "" : plain(site.deliveryCents), giftCards: site.giftCardCents.map(plain).join(", "), stylistName: site.stylistName, stylistOpen: site.stylistOpen ? "yes" : "no",
  };
}

/** Anything that no longer makes sense, such as after a change to the code, is left as it was. */
export function applySettings(from: Site, values: Values): Site {
  const v = { ...settingsAsText(from), ...values };
  const names = from.names.map((n) => ({ ...n, name: v[`names.${n.lang}`] })).filter((n) => n.name);
  const gifts = amounts(v.giftCards);
  return {
    ...from, name: v.name || from.name, spelling: v.spelling, say: v.say, meaning: v.meaning, names: names.length ? names : from.names, description: v.description || from.description,
    abn: v.abn || from.abn, contact: v.contact || from.contact, city: v.city || from.city,
    deliveryCents: v.delivery && !Number.isNaN(cents(v.delivery)) ? cents(v.delivery) : values.delivery === undefined ? from.deliveryCents : null,
    giftCardCents: gifts.every((n) => n > 0) ? gifts : from.giftCardCents, stylistName: v.stylistName || from.stylistName, stylistOpen: v.stylistOpen !== "no",
  };
}

/** The check numbers built into every ABN, as the tax office describes them. */
export function isAbn(text: string) {
  const digits = text.replace(/\s/g, "");
  if (!/^\d{11}$/.test(digits)) return false;
  return [10, 1, 3, 5, 7, 9, 11, 13, 15, 17, 19].reduce((sum, weight, i) => sum + weight * (Number(digits[i]) - (i ? 0 : 1)), 0) % 89 === 0;
}

export const SETTINGS: { name: string; note?: string; fields: Field[] }[] = [
  { name: "The name", note: "Check that a new name is free before you use it. The name printed on the gift box pictures does not change here.", fields: [
    { key: "name", label: "Shop name", hint: "In the menu, footer, page titles, invoices and emails.", kind: "line", most: 40 },
    { key: "spelling", label: "Spelling with its marks (optional)", kind: "line", most: 40, empty: true },
    { key: "say", label: "How to say it (optional)", kind: "line", most: 40, empty: true },
    { key: "meaning", label: "What it means (optional)", hint: "These three make the line on the About page.", kind: "line", most: 80, empty: true },
    { key: "description", label: "One line about the shop", hint: "Search engines show it.", kind: "text", most: 200 },
  ] },
  { name: "The gold name on the homepage", note: "Shown one after another, English first. Leave a language empty to skip it. A changed name shows in simple gold letters until it is drawn again: ask Claude or Copilot to do that. Have someone who reads each language check it.", fields: [] },
  { name: "Logos", note: "A PNG with a see-through background looks best. The small one also becomes the picture on the browser tab.", fields: [
    { key: "logo.small", label: "Small logo, beside the name", kind: "logo", most: 60, empty: true },
    { key: "logo.round", label: "Round logo, in the footer", kind: "logo", most: 60, empty: true },
  ] },
  { name: "The business", fields: [
    { key: "abn", label: "ABN", hint: "11 numbers. It is checked for typing mistakes. Keep the square brackets until you have one.", kind: "line", most: 20 },
    { key: "contact", label: "Contact", hint: "An email address or phone number that customers can see.", kind: "line", most: 100 },
    { key: "city", label: "City", kind: "line", most: 60 },
  ] },
  { name: "Selling", fields: [
    { key: "delivery", label: "Delivery price for every order, A$ (optional)", hint: "Online payment stays closed while this is empty. 0 means free delivery.", kind: "line", most: 8, empty: true },
    { key: "giftCards", label: "Gift card amounts, A$", hint: "With commas between them, such as 5, 10, 15.", kind: "line", most: 60 },
  ] },
  { name: "The AI stylist", fields: [
    { key: "stylistName", label: "Her name", kind: "line", most: 30 },
    { key: "stylistOpen", label: "Show the chat", kind: "yes", most: 3 },
  ] },
];

/** What is wrong with one value, or null. */
export function problemWith(field: Field, value: string): string | null {
  if (!value) return field.empty ? null : "Fill this in.";
  if (value.length > field.most) return `Too long by ${value.length - field.most} letters.`;
  if (/[<>{}]/.test(value.replace(/\{(name|contact)\}/g, ""))) return "Use plain words. The only brackets with a meaning are {name} and {contact}.";
  if (/\bindian?\b/i.test(value)) return "The website does not use the words “India” or “Indian”.";
  if (field.kind === "line" && value.includes("\n")) return "Keep this on one line.";
  if (field.kind === "steps" && !value.split("\n").every((line) => /^[^:]{2,80}: \S/.test(line))) return "Start each line with a short title and a colon, such as “It has to move us: we look for…”.";
  if (field.kind === "logo" && !/^logo-(small|round)-[0-9a-f]{8}\.png$/.test(value)) return "Choose the picture again.";
  if (field.key === "abn" && !/^\[.*\]$/.test(value) && !isAbn(value)) return "That ABN has a mistake in it. Check its 11 numbers.";
  if (field.key === "delivery" && Number.isNaN(cents(value))) return "Enter an amount, such as 12 or 12.50.";
  if (field.key === "giftCards" && !(amounts(value).length <= 8 && amounts(value).every((n) => n >= 500 && n <= 50_000) && new Set(amounts(value)).size === amounts(value).length)) return "Enter up to 8 different amounts from 5 to 500, with commas between them.";
  return null;
}
/** Words the owner asked us to avoid, for a gentle reminder. */
export const wordsToAvoid = (value: string) => ["luxury", "authentic", "handmade"].filter((word) => new RegExp(`\\b${word}\\b`, "i").test(value));
