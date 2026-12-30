/** How many of each piece are left. A piece without a count is never limited. Pre-orders are not counted. */
import { and, eq, inArray, sql } from "drizzle-orm";
import type { OrderLine } from "../lib/order.ts";
import type { Piece } from "../stylist/search.ts";
import type { Database } from "./env.ts";
import { returnOffer } from "./offers.ts";
import { orderLines, orders, stock } from "./schema.ts";

/** No choice, such as a size, is saved as empty text. */
const isPiece = (slug: string, option: string | null) => and(eq(stock.slug, slug), eq(stock.option, option ?? ""));

/** Part of saving an order. The table refuses to go below zero, which cancels the whole order. */
export const takeStock = (db: Database, lines: OrderLine[]) =>
  lines.filter((l) => !l.preOrder).map((l) => db.update(stock).set({ left: sql`${stock.left} - ${l.quantity}` }).where(isPiece(l.slug, l.option)));

/** Says what ran out, or null. */
export async function shortage(db: Database, lines: OrderLine[]): Promise<string | null> {
  const rows = await db.select().from(stock).where(inArray(stock.slug, lines.map((l) => l.slug)));
  for (const line of lines) {
    const left = line.preOrder ? undefined : rows.find((r) => r.slug === line.slug && r.option === (line.option ?? ""))?.left;
    if (left === undefined || left >= line.quantity) continue;
    const name = line.option ? `${line.name}, ${line.option}` : line.name;
    return left ? `We have only ${left} of ${name} left. Change the number to continue.` : `${name} has sold out. Remove it to continue.`;
  }
  return null;
}

/** Ends an order, gives back its codes, and puts its pieces back if they never left us. Does nothing if the status has changed since. */
export async function endOrder(db: Database, order: typeof orders.$inferSelect, status: "cancelled" | "refunded") {
  const lines = order.status === "sent" ? [] : await db.select().from(orderLines).where(and(eq(orderLines.orderId, order.id), eq(orderLines.preOrder, false)));
  const unchanged = sql`exists (select 1 from ${orders} where id = ${order.id} and status = ${order.status} and stock_held = 1)`;
  const [first, ...rest] = [
    ...lines.map((l) => db.update(stock).set({ left: sql`${stock.left} + ${l.quantity}` }).where(and(isPiece(l.slug, l.option), unchanged))),
    ...returnOffer(db, order, unchanged),
    db.update(orders).set({ status, stockHeld: false }).where(and(eq(orders.id, order.id), eq(orders.status, order.status))),
  ];
  await db.batch([first, ...rest]);
}

/** Everything that has run out, for the shop pages. Numbers are not given away. */
export const soldOut = (db: Database) => db.select({ slug: stock.slug, option: stock.option }).from(stock).where(eq(stock.left, 0));

/** The catalogue with pieces that have run out marked, so the stylist does not suggest them. */
export async function withLiveStock(db: Database, catalogue: Piece[]): Promise<Piece[]> {
  const gone = new Set((await soldOut(db)).map((r) => `${r.slug}|${r.option}`));
  return gone.size ? catalogue.map((p) => (p.stock === "ready" && (p.choices?.length ? p.choices : [""]).every((c) => gone.has(`${p.slug}|${c}`)) ? { ...p, stock: "sold-out" } : p)) : catalogue;
}
