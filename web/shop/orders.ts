import { and, desc, eq, inArray, isNotNull, isNull, ne, not, or, sql } from "drizzle-orm";
import { type Buyer, dueCents, newReference, type Order, type OrderLine, type OrderStatus } from "../lib/order.ts";
import type { Piece } from "../stylist/search.ts";
import type { Database } from "./env.ts";
import { type Offer, readCodes, takeOffer } from "./offers.ts";
import { orderLines, orders } from "./schema.ts";
import { endOrder, shortage, takeStock } from "./stock.ts";

export type Person = { id: string; email: string };
const MAX_QUANTITY = 20;
const MAX_LINES = 40;

/** Looks up what the customer asked for in our own product list. Returns a message if something cannot be ordered. */
export function priceLines(asked: unknown, catalogue: Piece[], allowExamples: boolean): OrderLine[] | string {
  if (!Array.isArray(asked) || !asked.length || asked.length > MAX_LINES) return "Your cart is empty or too large.";
  const lines: OrderLine[] = [];
  for (const item of asked as ({ slug?: unknown; option?: unknown; quantity?: unknown } | null)[]) {
    const piece = catalogue.find((p) => p.slug === item?.slug);
    if (!piece || piece.stock === "sold-out") return `${piece?.name ?? "A piece in your cart"} is no longer available. Remove it to continue.`;
    if (piece.priceCents === null || (piece.example && !allowExamples)) return `${piece.name} is not for sale yet. Remove it to continue.`;
    const quantity = item?.quantity;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) return `Choose between 1 and ${MAX_QUANTITY} of ${piece.name}.`;
    const option = piece.choices?.length ? item?.option : null;
    if (option !== null && (typeof option !== "string" || !piece.choices!.includes(option))) return `Choose an option for ${piece.name} again.`;
    if (lines.some((l) => l.slug === piece.slug && l.option === option)) return "Your cart lists the same piece twice.";
    lines.push({ slug: piece.slug, name: piece.name, option, quantity, priceCents: piece.priceCents, preOrder: piece.stock === "pre-order" });
  }
  return lines;
}

const randomBelow = (max: number) => crypto.getRandomValues(new Uint32Array(1))[0] % max;

/** Saves an order once and takes its pieces out of stock. `isNew` is false when the same request was already saved. Returns a message if something ran out. */
export async function saveOrder(db: Database, requestId: string, lines: OrderLine[], buyer: Buyer, person: Person | null, pay: { deliveryCents: number } | null, codes?: unknown): Promise<{ order: Order; isNew: boolean } | string> {
  const saved = async () => (await load(db, and(eq(orders.requestId, requestId), eq(orders.email, buyer.email))))[0];
  // First, because a gift card can be empty by the time the same request arrives again.
  const before = await saved();
  if (before) return { order: before, isNew: false };
  const offer: Offer | string = await readCodes(db, codes, lines, pay?.deliveryCents ?? null, buyer.email);
  if (typeof offer === "string") return offer;
  const id = crypto.randomUUID();
  const order: Order = { reference: newReference(randomBelow), date: new Date().toISOString(), status: "new", deliveryCents: pay?.deliveryCents ?? null, totalCents: lines.reduce((sum, l) => sum + l.priceCents * l.quantity, 0), lines, buyer, tracking: null, discountCode: offer.discountCode, discountCents: offer.discountCents, giftCents: offer.giftCents };
  // A gift card can pay for everything.
  if (pay) order.status = dueCents(order) ? "unpaid" : "paid";
  try {
    await db.batch([
      db.insert(orders).values({ id, requestId, reference: order.reference, userId: person?.id ?? null, status: order.status, totalCents: order.totalCents, deliveryCents: order.deliveryCents, createdAt: new Date(order.date), stockHeld: true, ...offer, ...buyer }),
      // One at a time: D1 limits how many values one command can hold.
      ...lines.map((line) => db.insert(orderLines).values({ orderId: id, ...line })),
      ...takeStock(db, lines),
      ...takeOffer(db, offer),
    ]);
    return { order, isNew: true };
  } catch (error) {
    const twin = await saved();
    if (twin) return { order: twin, isNew: false };
    const short = await shortage(db, lines);
    if (short) return short;
    const now = await readCodes(db, codes, lines, pay?.deliveryCents ?? null, buyer.email);
    if (typeof now === "string") return now;
    throw error;
  }
}

async function load(db: Database, where: ReturnType<typeof and>, limit = 50): Promise<Order[]> {
  const rows = await db.select().from(orders).where(where).orderBy(desc(orders.createdAt)).limit(limit);
  if (!rows.length) return [];
  const lines = await db.select().from(orderLines).where(inArray(orderLines.orderId, rows.map((r) => r.id))).orderBy(orderLines.id);
  return rows.map((r) => ({
    reference: r.reference, date: r.createdAt.toISOString(), status: r.status, totalCents: r.totalCents, deliveryCents: r.deliveryCents, tracking: r.tracking,
    discountCode: r.discountCode, discountCents: r.discountCents, giftCents: r.giftCents,
    lines: lines.filter((l) => l.orderId === r.id).map(({ slug, name, option, quantity, priceCents, preOrder }) => ({ slug, name, option, quantity, priceCents, preOrder })),
    buyer: { name: r.name, email: r.email, phone: r.phone, street: r.street, suburb: r.suburb, state: r.state, postcode: r.postcode, note: r.note },
  }));
}

/** Orders made while signed in, and guest orders with the same email. Signing in has proved the email is theirs. Leaves out payments that were never finished. */
const mine = (person: Person) => and(or(eq(orders.userId, person.id), eq(orders.email, person.email)), ne(orders.status, "unpaid"),
  not(and(eq(orders.status, "cancelled"), isNotNull(orders.deliveryCents), isNull(orders.paymentId),
    sql`${orders.totalCents} - ${orders.discountCents} + ${orders.deliveryCents} - ${orders.giftCents} > 0`)!));
export const myOrders = (db: Database, person: Person) => load(db, mine(person));
export const myOrder = async (db: Database, person: Person, reference: string) =>
  (await load(db, and(mine(person), eq(orders.reference, reference))))[0] ?? null;

/** Marks an order as paid. Returns it the first time only, because payment companies can send the same news twice. */
export async function markPaid(db: Database, news: { reference: string; paymentId: string; cents: number }): Promise<Order | null> {
  const [order] = await load(db, eq(orders.reference, news.reference));
  if (order?.status === "cancelled") console.error(`Order ${news.reference} was cancelled, then paid. Refund it by hand.`);
  if (!order || order.status !== "unpaid") return null;
  const due = dueCents(order);
  if (news.cents !== due) {
    console.error(`Order ${news.reference}: paid ${news.cents} but ${due} was due. Check it by hand.`);
    return null;
  }
  const changed = await db.update(orders).set({ status: "paid", paymentId: news.paymentId })
    .where(and(eq(orders.reference, news.reference), eq(orders.status, "unpaid"))).returning({ id: orders.id });
  return changed.length ? { ...order, status: "paid" } : null;
}

export async function markRefunded(db: Database, paymentId: string) {
  const [order] = await db.select().from(orders).where(eq(orders.paymentId, paymentId));
  if (order && order.status !== "refunded") await endOrder(db, order, "refunded");
}

/** The customer left the payment page. Its pieces go back on sale. */
export async function markUnfinished(db: Database, reference: string) {
  const [order] = await db.select().from(orders).where(eq(orders.reference, reference));
  if (order?.status === "unpaid") await endOrder(db, order, "cancelled");
}

/** For the admin page. The newest 90, because D1 allows 100 values in one question. */
export const allOrders = (db: Database) => load(db, undefined, 90);

/** Returns a message if the status cannot be changed, or the order when it has just been sent. Money taken online is only refunded through the payment company. */
export async function setStatus(db: Database, reference: string, status: OrderStatus, tracking: string | null): Promise<string | { sent: Order | null }> {
  const [found] = await db.select().from(orders).where(eq(orders.reference, reference));
  if (!found) return "We could not find this order.";
  if (status === "unpaid" || found.status === "unpaid") return "This order is waiting for an online payment, so its status changes by itself.";
  if (found.status === "cancelled" || found.status === "refunded") return `This order was ${found.status}, so it cannot be changed. Its pieces may already be sold to someone else.`;
  if (found.paymentId && (status === "refunded" || status === "cancelled")) return "This was paid online. Use the refund button.";
  if (status === "refunded" || status === "cancelled") await endOrder(db, found, status);
  else await db.update(orders).set({ status, ...(status === "sent" && { tracking }) }).where(and(eq(orders.id, found.id), eq(orders.status, found.status)));
  const [sent] = status === "sent" && found.status !== "sent" ? await load(db, eq(orders.id, found.id)) : [];
  return { sent: sent ?? null };
}

export async function paymentOf(db: Database, reference: string) {
  const [found] = await db.select({ status: orders.status, paymentId: orders.paymentId }).from(orders).where(eq(orders.reference, reference));
  return found?.paymentId && found.status !== "refunded" ? found.paymentId : null;
}

/** The order's own id, if this person bought it and it has been sent. With a slug, only if that piece is in it. */
export async function orderIdFor(db: Database, person: Person, reference: string, slug?: string): Promise<string | null> {
  const [found] = await db.select({ id: orders.id }).from(orders).where(and(mine(person), eq(orders.reference, reference), eq(orders.status, "sent")));
  if (!found || !slug) return found?.id ?? null;
  const [line] = await db.select({ id: orderLines.id }).from(orderLines).where(and(eq(orderLines.orderId, found.id), eq(orderLines.slug, slug)));
  return line ? found.id : null;
}
