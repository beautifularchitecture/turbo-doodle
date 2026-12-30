/** Discount codes and gift cards. The checks at the bottom of a sale happen in the database, so a code cannot be used twice at once. */
import { and, desc, eq, ne, sql } from "drizzle-orm";
import { isEmail, isName, money, newReference, niceDay, type OrderLine, today } from "../lib/order.ts";
import { site } from "../lib/site.ts";
import type { Database } from "./env.ts";
import { discounts, giftCards, orders } from "./schema.ts";

export type Offer = { discountCode: string | null; discountCents: number; giftCardId: string | null; giftCents: number };
const NOTHING: Offer = { discountCode: null, discountCents: 0, giftCardId: null, giftCents: 0 };
/** Stripe cannot take less than 50 cents. */
const SMALLEST_PAYMENT = 50;
const GIFT_LENGTH = 16;
const UNKNOWN = "We do not know that code. Check it and try again.";

const randomBelow = (max: number) => crypto.getRandomValues(new Uint32Array(1))[0] % max;
const tidy = (code: string) => code.toUpperCase().replace(/[\s-]/g, "");
async function hash(code: string) {
  return Buffer.from(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(code))).toString("hex");
}

/** What a customer's codes are worth on these items. Returns a message if one cannot be used. */
export async function readCodes(db: Database, given: unknown, lines: OrderLine[], deliveryCents: number | null, email = ""): Promise<Offer | string> {
  if (given === undefined) return NOTHING;
  if (!Array.isArray(given) || given.length > 2 || given.some((c) => typeof c !== "string" || c.length > 40)) return UNKNOWN;
  const items = lines.reduce((sum, l) => sum + l.priceCents * l.quantity, 0);
  const offer = { ...NOTHING };
  let left = 0;
  for (const code of (given as string[]).map(tidy)) {
    if (code.length === GIFT_LENGTH) {
      const [card] = await db.select().from(giftCards).where(eq(giftCards.codeHash, await hash(code)));
      if (!card || card.status !== "active") return UNKNOWN;
      if (offer.giftCardId) return "Use one gift card for each order.";
      if (!card.leftCents) return "This gift card has been used up.";
      offer.giftCardId = card.id;
      left = card.leftCents;
      continue;
    }
    const [found] = await db.select().from(discounts).where(eq(discounts.code, code));
    if (!found?.on || (found.startsOn && found.startsOn > today())) return UNKNOWN;
    if (offer.discountCode) return "Use one discount code for each order.";
    if (found.endsOn && found.endsOn < today()) return `${code} ended on ${niceDay(found.endsOn)}.`;
    if (found.maxUses !== null && found.used >= found.maxUses) return `${code} has been used as many times as it can be.`;
    if (items < found.minCents) return `${code} is for orders of ${money(found.minCents)} or more, before delivery.`;
    if (found.once && email) {
      const [before] = await db.select({ id: orders.id }).from(orders).where(and(eq(orders.email, email), eq(orders.discountCode, code), ne(orders.status, "cancelled"))).limit(1);
      if (before) return `${code} can be used once for each person, and you have used it.`;
    }
    offer.discountCode = code;
    offer.discountCents = Math.min(items, found.kind === "percent" ? Math.round((items * found.value) / 100) : found.value);
  }
  const total = items - offer.discountCents + (deliveryCents ?? 0);
  offer.giftCents = Math.min(left, total);
  const rest = total - offer.giftCents;
  if (deliveryCents !== null && rest > 0 && rest < SMALLEST_PAYMENT) offer.giftCents = Math.max(0, total - SMALLEST_PAYMENT);
  return offer;
}

/** Part of saving an order. The tables refuse to go past their limits, which cancels the whole order. */
export const takeOffer = (db: Database, offer: Offer) => [
  ...(offer.discountCode ? [db.update(discounts).set({ used: sql`${discounts.used} + 1` }).where(eq(discounts.code, offer.discountCode))] : []),
  ...(offer.giftCardId ? [db.update(giftCards).set({ leftCents: sql`${giftCards.leftCents} - ${offer.giftCents}` }).where(eq(giftCards.id, offer.giftCardId))] : []),
];

/** Part of ending an order: the code can be used again, and the gift card gets its money back. */
export const returnOffer = (db: Database, offer: Offer, unchanged: ReturnType<typeof sql>) => [
  ...(offer.discountCode ? [db.update(discounts).set({ used: sql`max(0, ${discounts.used} - 1)` }).where(and(eq(discounts.code, offer.discountCode), unchanged))] : []),
  ...(offer.giftCardId ? [db.update(giftCards).set({ leftCents: sql`${giftCards.leftCents} + ${offer.giftCents}` }).where(and(eq(giftCards.id, offer.giftCardId), unchanged))] : []),
];

// Gift cards

/** The code is shown or emailed once. We keep only a scrambled copy, so nobody who sees the database can spend a card. */
async function newCode() {
  const code = newReference(randomBelow, GIFT_LENGTH);
  return { code: code.match(/.{4}/g)!.join("-"), set: { codeHash: await hash(code), ending: code.slice(-4) } };
}

export type GiftCard = typeof giftCards.$inferSelect;

/** Saves a card that is waiting for its payment. */
export async function startGiftCard(db: Database, body: Record<string, unknown>): Promise<GiftCard | string> {
  const { requestId, cents } = body;
  const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ").slice(0, 80) : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 120) : "";
  if (typeof requestId !== "string" || !/^[\da-f-]{36}$/.test(requestId)) return "We could not read that.";
  if (typeof cents !== "number" || !(site.giftCardCents as readonly number[]).includes(cents)) return "Choose an amount.";
  if (!isName(name)) return "Enter your name.";
  if (!isEmail(email)) return "Enter an email like name@example.com.";
  await db.insert(giftCards).values({ id: `GIFT-${newReference(randomBelow)}`, requestId, status: "unpaid", startCents: cents, leftCents: cents, name, email, createdAt: new Date() }).onConflictDoNothing();
  const [card] = await db.select().from(giftCards).where(eq(giftCards.requestId, requestId));
  if (!card || card.status !== "unpaid" || card.email !== email || card.startCents !== cents) return "That payment page has closed. Please try again.";
  return card;
}

/** Returns the card and its code the first time only. */
export async function giftCardPaid(db: Database, news: { reference: string; paymentId: string; cents: number }) {
  const { code, set } = await newCode();
  const [card] = await db.update(giftCards).set({ status: "active", paymentId: news.paymentId, ...set })
    .where(and(eq(giftCards.id, news.reference), eq(giftCards.status, "unpaid"), eq(giftCards.startCents, news.cents))).returning();
  if (!card) console.error(`Payment for ${news.reference} was not used. If it is not a repeat, check it by hand.`);
  return card ? { card, code } : null;
}
export const giftCardUnfinished = (db: Database, id: string) => db.delete(giftCards).where(and(eq(giftCards.id, id), eq(giftCards.status, "unpaid")));
export const giftCardRefunded = (db: Database, paymentId: string) => db.update(giftCards).set({ status: "cancelled", leftCents: 0 }).where(eq(giftCards.paymentId, paymentId));

export const allOffers = async (db: Database) => ({
  discounts: await db.select().from(discounts).orderBy(discounts.code),
  giftCards: (await db.select().from(giftCards).where(ne(giftCards.status, "unpaid")).orderBy(desc(giftCards.createdAt)).limit(300))
    .map(({ id, ending, status, startCents, leftCents, name, email, paymentId, createdAt }) => ({ id, ending, status, startCents, leftCents, name, email, createdAt, online: Boolean(paymentId) })),
});

const isDay = (day: unknown) => typeof day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(day) && !Number.isNaN(Date.parse(day));
/** An empty box, or a real date. */
export const isDayOrEmpty = (day: unknown) => day === null || isDay(day);
const isWhole = (n: unknown, min: number, max: number) => typeof n === "number" && Number.isInteger(n) && n >= min && n <= max;

/** Returns a message if something is wrong. */
export async function saveDiscount(db: Database, name: string, given: Record<string, unknown>): Promise<string | null> {
  const { kind, value, minCents, startsOn, endsOn, maxUses, once, on } = given;
  if (!/^[A-Z0-9]{3,12}$/.test(name)) return "A code needs 3 to 12 capital letters and numbers, such as WELCOME10.";
  if (kind === "percent" ? !isWhole(value, 1, 100) : kind !== "amount" || !isWhole(value, 1, 100_000)) return "The discount must be 1 to 100%, or an amount up to $1,000.";
  if (!isWhole(minCents, 0, 1_000_000)) return "The smallest order must be an amount, or empty.";
  if (!isDayOrEmpty(startsOn) || !isDayOrEmpty(endsOn) || (startsOn && endsOn && startsOn > endsOn)) return "Check the dates. The last day must be after the first.";
  if (maxUses !== null && !isWhole(maxUses, 1, 100_000)) return "The number of uses must be a whole number, or empty.";
  const [now] = await db.select().from(discounts).where(eq(discounts.code, name));
  if (now && maxUses !== null && now.used > (maxUses as number)) return `This code was already used ${now.used} times.`;
  const saved = { kind, value, minCents, startsOn, endsOn, maxUses, once: once === true, on: on === true } as Omit<typeof discounts.$inferInsert, "code">;
  await db.insert(discounts).values({ code: name, ...saved }).onConflictDoUpdate({ target: discounts.code, set: saved });
  return null;
}
export const removeDiscount = (db: Database, name: string) => db.delete(discounts).where(eq(discounts.code, name));

/** For a card sold at a stall, or given as a thank you. Returns the code, or a message. */
export async function giveGiftCard(db: Database, given: Record<string, unknown>): Promise<{ code: string } | string> {
  const { cents, name } = given;
  if (!isWhole(cents, 100, 100_000)) return "The amount must be from $1 to $1,000.";
  if (typeof name !== "string" || !name.trim() || name.length > 80) return "Say who or what it is for.";
  const { code, set } = await newCode();
  await db.insert(giftCards).values({ id: `GIFT-${newReference(randomBelow)}`, requestId: crypto.randomUUID(), status: "active", startCents: cents as number, leftCents: cents as number, name: name.trim(), email: "", createdAt: new Date(), ...set });
  return { code };
}
export const giftCardById = async (db: Database, id: string) => (await db.select().from(giftCards).where(and(eq(giftCards.id, id), eq(giftCards.status, "active"))))[0] ?? null;
/** For a lost code. The old one stops working. */
export async function replaceCode(db: Database, id: string) {
  const { code, set } = await newCode();
  await db.update(giftCards).set(set).where(eq(giftCards.id, id));
  return { code };
}
export const cancelGiftCard = (db: Database, id: string) => db.update(giftCards).set({ status: "cancelled", leftCents: 0 }).where(eq(giftCards.id, id));
/** Empties an unused card before its money goes back, so it cannot be spent meanwhile. Null if some was already spent. */
export const holdUnusedCard = async (db: Database, id: string) =>
  (await db.update(giftCards).set({ leftCents: 0 }).where(and(eq(giftCards.id, id), eq(giftCards.status, "active"), eq(giftCards.leftCents, giftCards.startCents))).returning())[0] ?? null;
export const releaseCard = (db: Database, card: GiftCard) => db.update(giftCards).set({ leftCents: card.startCents }).where(eq(giftCards.id, card.id));

