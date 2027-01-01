/** Stock, sales and accounts: stock that came in, stall sales, costs and profit. It is not tax advice, and lodges nothing. */
import { and, desc, eq, gte, inArray, lte, sql } from "drizzle-orm";
import { sheet as startingSheet } from "../generated/sheet.ts";
import { COST_KINDS, type CostKind, COUNT_REASONS, isDay, type Money, PAYMENTS, type Piece, type Report, type SaleLine } from "../lib/money.ts";
import { today } from "../lib/order.ts";
import { type Cells, list, quote, readCells } from "../scripts/sheet.ts";
import type { Database } from "./env.ts";
import { expenses, giftCards, orderLines, orders, products, receipts, shipments, stallSales, stock, stockMoves } from "./schema.ts";

type Given = Record<string, unknown>;
const MAX_CENTS = 100_000_000;
export const isId = (id: unknown): id is string => typeof id === "string" && /^[0-9a-f-]{36}$/.test(id);
export const isCents = (n: unknown): n is number => Number.isInteger(n) && (n as number) >= 0 && (n as number) <= MAX_CENTS;
export const isCount = (n: unknown): n is number => Number.isInteger(n) && (n as number) > 0 && (n as number) < 100_000;
export const text = (value: unknown, most = 200) => (typeof value === "string" ? value.trim().replace(/\s+/g, " ").slice(0, most) : "");
export const isPiece = (slug: string, option: string) => and(eq(stock.slug, slug), eq(stock.option, option));

/** Every piece, drafts too, because stock arrives before it goes on sale. Before the first "Copy them in", the pieces the website was built from. */
export async function allPieces(db: Database): Promise<Piece[]> {
  const saved = await db.select({ cells: products.cells, archived: products.archived }).from(products).orderBy(products.position, products.code);
  return (saved.length ? saved : readCells(startingSheet).map((cells: Cells) => ({ cells, archived: false }))).map(({ cells: c, archived }) => ({
    archived,
    slug: c.Code, name: c.Name || c.Code, options: list(c.Choices ?? ""), priceCents: /^\d+(\.\d{1,2})?$/.test(c.Price ?? "") ? Math.round(Number(c.Price) * 100) : null,
  }));
}
async function findPiece(db: Database, slug: unknown, option: unknown) {
  const piece = (await allPieces(db)).find((p) => p.slug === slug);
  return piece && typeof option === "string" && (piece.options.length ? piece.options.includes(option) : option === "") ? piece : null;
}
export const stamp = (id: string, day: string, addedBy: string) => ({ id, day, addedBy, addedAt: new Date() });
export function badDay(given: Given) {
  if (!isId(given.id)) return "We could not read that. Reload the page and try again.";
  return !isDay(given.day) || given.day > today() ? "Choose a day, up to today." : null;
}

export async function addBought(db: Database, given: Given, by: string): Promise<string | null> {
  const { id, day, slug, option, quantity, costCents } = given;
  const problem = badDay(given);
  if (problem) return problem;
  if (!(await findPiece(db, slug, option))) return "Choose the piece, and its size or colour.";
  if (!isCount(quantity)) return "Enter how many came in, as a whole number.";
  if (!isCents(costCents)) return "Enter what each one cost, such as 12.50.";
  if ((await db.select({ id: stockMoves.id }).from(stockMoves).where(eq(stockMoves.id, id as string))).length) return null;
  const piece = { slug: slug as string, option: option as string };
  await db.batch([
    db.insert(stockMoves).values({ ...stamp(id as string, day as string, by), ...piece, kind: "bought", change: quantity, costCents, note: text(given.note) }),
    db.insert(stock).values({ ...piece, left: quantity }).onConflictDoUpdate({ target: [stock.slug, stock.option], set: { left: sql`${stock.left} + ${quantity}` } }),
  ]);
  return null;
}

/** Sets a number from the product page or a spreadsheet, and keeps a record of the change like any other count. */
export async function setCount(db: Database, slug: string, option: string, was: number | null, now: number, note: string, by: string) {
  const change = was === null ? 0 : now - was;
  await db.batch([
    db.insert(stockMoves).values({ ...stamp(crypto.randomUUID(), today(), by), slug, option, kind: "counted", change, note: was === null ? `First count: ${now}` : note }),
    db.insert(stock).values({ slug, option, left: now }).onConflictDoUpdate({ target: [stock.slug, stock.option], set: { left: now } }),
  ]);
}

/** Sets the number on the shelf, and keeps what the difference was. */
export async function addCount(db: Database, given: Given, by: string): Promise<string | null> {
  const { id, day, slug, option, was, now, reason } = given;
  const problem = badDay(given);
  if (problem) return problem;
  if (!(await findPiece(db, slug, option))) return "Choose the piece, and its size or colour.";
  if (now !== 0 && !isCount(now)) return "Enter how many you counted, as a whole number.";
  if (!(COUNT_REASONS as readonly unknown[]).includes(reason)) return "Choose a reason.";
  if ((await db.select({ id: stockMoves.id }).from(stockMoves).where(eq(stockMoves.id, id as string))).length) return null;
  const piece = { slug: slug as string, option: option as string };
  const [row] = await db.select().from(stock).where(isPiece(piece.slug, piece.option));
  if ((row?.left ?? null) !== was) return "The number changed while you were counting, because of a sale. Reload the page and count this one again.";
  // The first count has nothing to compare with, so nothing is missing.
  const move = { ...stamp(id as string, day as string, by), ...piece, kind: "counted" as const, change: row ? now - row.left : 0, note: row ? (reason as string) : `First count: ${now}` };
  await db.batch([
    db.insert(stockMoves).values(move),
    // Adding the difference, not setting the number, keeps a sale that arrives at this moment.
    db.insert(stock).values({ ...piece, left: now }).onConflictDoUpdate({ target: [stock.slug, stock.option], set: { left: sql`${stock.left} + ${move.change}` } }),
  ]);
  return null;
}

/** Takes pieces off sale without losing them, such as for a customer, a photo or a repair. "Undo" puts them back. */
export async function setAside(db: Database, given: Given, by: string): Promise<string | null> {
  const { id, slug, option, quantity } = given;
  if (!isId(id)) return "We could not read that. Reload the page and try again.";
  if (!(await findPiece(db, slug, option))) return "Choose the piece, and its size or colour.";
  if (!isCount(quantity)) return "Enter how many to set aside, as a whole number.";
  const note = text(given.note);
  if (!note) return "Say why, such as “Kept for a customer”.";
  if ((await db.select({ id: stockMoves.id }).from(stockMoves).where(eq(stockMoves.id, id))).length) return null;
  const piece = { slug: slug as string, option: option as string };
  const [row] = await db.select().from(stock).where(isPiece(piece.slug, piece.option));
  if (!row || row.left < quantity) return `Only ${row?.left ?? 0} can be set aside.`;
  await db.batch([
    db.insert(stockMoves).values({ ...stamp(id, today(), by), ...piece, kind: "held", change: -quantity, note }),
    db.update(stock).set({ left: sql`${stock.left} - ${quantity}` }).where(isPiece(piece.slug, piece.option)),
  ]);
  return null;
}

export async function addSale(db: Database, given: Given, by: string): Promise<string | null> {
  const { id, day, payment } = given;
  const problem = badDay(given);
  if (problem) return problem;
  const place = text(given.place, 80);
  if (!place) return "Say where you sold it, such as a stall or an event.";
  if (!(PAYMENTS as readonly unknown[]).includes(payment)) return "Choose how they paid.";
  if (!Array.isArray(given.lines) || !given.lines.length || given.lines.length > 40) return "Add at least one piece.";
  if ((await db.select({ id: stallSales.id }).from(stallSales).where(eq(stallSales.id, id as string))).length) return null;
  const pieces = await allPieces(db);
  const counts = await db.select().from(stock);
  const lines: SaleLine[] = [];
  for (const line of given.lines as Given[]) {
    const piece = pieces.find((p) => p.slug === line?.slug);
    const option = line?.option;
    if (!piece || typeof option !== "string" || !(piece.options.length ? piece.options.includes(option) : option === "")) return "Choose each piece, and its size or colour.";
    if (!isCount(line.quantity) || !isCents(line.priceCents)) return `Check the number and price of ${piece.name}.`;
    if (lines.some((l) => l.slug === piece.slug && l.option === option)) return `${piece.name} is there twice. Change its number instead.`;
    const left = counts.find((c) => c.slug === piece.slug && c.option === option)?.left;
    if (left !== undefined && left < line.quantity) return `The shop thinks there ${left === 1 ? "is" : "are"} only ${left} of ${[piece.name, option].filter(Boolean).join(", ")}. Count it under "Stock" first.`;
    lines.push({ slug: piece.slug, name: piece.name, option, quantity: line.quantity, priceCents: line.priceCents, counted: left !== undefined });
  }
  const totalCents = lines.reduce((sum, l) => sum + l.quantity * l.priceCents, 0);
  if (!isCents(totalCents)) return "That total is too large.";
  // The table refuses to go below zero, which cancels the whole sale.
  await db.batch([
    db.insert(stallSales).values({ ...stamp(id as string, day as string, by), place, payment: payment as string, lines, totalCents }),
    ...lines.filter((l) => l.counted).map((l) => db.update(stock).set({ left: sql`${stock.left} - ${l.quantity}` }).where(isPiece(l.slug, l.option))),
  ]);
  return null;
}

export async function addExpense(db: Database, given: Given, by: string, shipmentId: string | null = null): Promise<string | null> {
  const { id, day, kind, cents } = given;
  const problem = badDay(given);
  if (problem) return problem;
  if (typeof kind !== "string" || !Object.hasOwn(COST_KINDS, kind)) return "Choose what kind of cost it is.";
  const what = text(given.what, 120);
  if (!what) return "Say what it was for.";
  if (!isCents(cents) || !cents) return "Enter the amount, such as 12.50.";
  await db.insert(expenses).values({ ...stamp(id as string, day as string, by), kind: kind as CostKind, what, cents, paidBy: text(given.paidBy, 60), shipmentId }).onConflictDoNothing();
  return null;
}
export const setRepaid = async (db: Database, { id, repaid }: Given) => {
  if (!isId(id)) return "We could not find that.";
  await db.update(expenses).set({ repaid: repaid === true }).where(eq(expenses.id, id));
  return null;
};

export async function saveReceipt(db: Database, expenseId: string, data: string): Promise<string | null> {
  if (!(await db.select({ id: expenses.id }).from(expenses).where(eq(expenses.id, expenseId))).length) return "Save the cost first.";
  await db.insert(receipts).values({ expenseId, type: "image/jpeg", data }).onConflictDoUpdate({ target: receipts.expenseId, set: { data } });
  return null;
}
export const receiptOf = async (db: Database, expenseId: string) => (await db.select().from(receipts).where(eq(receipts.expenseId, expenseId)))[0];

/** Marks a mistake as undone, and puts the stock numbers back. A second click does nothing. */
export async function undo(db: Database, { id, kind }: Given): Promise<string | null> {
  if (!isId(id)) return "We could not find that.";
  if (kind === "expense") return db.update(expenses).set({ undone: true }).where(eq(expenses.id, id)).then(() => null);
  if (kind === "sale") {
    const [sale] = await db.select().from(stallSales).where(eq(stallSales.id, id));
    if (!sale) return "We could not find that.";
    const still = sql`exists (select 1 from ${stallSales} where id = ${id} and undone = 0)`;
    const [first, ...rest] = [
      ...sale.lines.filter((l) => l.counted).map((l) => db.update(stock).set({ left: sql`${stock.left} + ${l.quantity}` }).where(and(isPiece(l.slug, l.option), still))),
      db.update(stallSales).set({ undone: true }).where(eq(stallSales.id, id)),
    ];
    await db.batch([first, ...rest]);
    return null;
  }
  const [move] = await db.select().from(stockMoves).where(and(eq(stockMoves.id, id), inArray(stockMoves.kind, ["bought", "held"])));
  if (!move) return "We could not find that.";
  if (move.shipmentId) return "These came in a shipment. Undo its arrival under \"Shipments\" instead.";
  const [row] = await db.select().from(stock).where(isPiece(move.slug, move.option));
  if (!move.undone && row && row.left < move.change) return "Some of these have been sold, so this cannot be undone. Count the piece instead.";
  await db.batch([
    db.update(stock).set({ left: sql`${stock.left} - ${move.change}` }).where(and(isPiece(move.slug, move.option), sql`exists (select 1 from ${stockMoves} where id = ${id} and undone = 0)`)),
    db.update(stockMoves).set({ undone: true }).where(eq(stockMoves.id, id)),
  ]);
  return null;
}

/** The average of everything bought so far, for each piece in all its sizes. */
export async function averageCosts(db: Database) {
  const rows = await db.select({ slug: stockMoves.slug, cents: sql<number>`sum(${stockMoves.change} * ${stockMoves.costCents})`, count: sql<number>`sum(${stockMoves.change})` })
    .from(stockMoves).where(and(eq(stockMoves.kind, "bought"), eq(stockMoves.undone, false))).groupBy(stockMoves.slug);
  return new Map(rows.map((r) => [r.slug, r.cents / r.count]));
}

/** Stock we own, at cost: for sale, and set aside. */
export async function shelfValue(db: Database, costs: Map<string, number>) {
  const [counts, held] = await Promise.all([db.select().from(stock), db.select().from(stockMoves).where(and(eq(stockMoves.kind, "held"), eq(stockMoves.undone, false)))]);
  return Math.round(counts.reduce((sum, c) => sum + c.left * (costs.get(c.slug) ?? 0), 0) - held.reduce((sum, m) => sum + m.change * (costs.get(m.slug) ?? 0), 0));
}

/** Orders that were paid for or sent. A gift card counts as a sale here, when it is used, not when it is bought. */
export async function onlineSales(db: Database, from: string, to: string) {
  const rows = await db.select({ order: orders, line: orderLines }).from(orders).innerJoin(orderLines, eq(orderLines.orderId, orders.id))
    // A day more on each side, because the database keeps world time.
    .where(and(inArray(orders.status, ["paid", "sent"]), gte(orders.createdAt, new Date(Date.parse(from) - 864e5)), lte(orders.createdAt, new Date(Date.parse(to) + 2 * 864e5))))
    .orderBy(desc(orders.createdAt), orderLines.id);
  const found = new Map<string, { order: typeof orders.$inferSelect; day: string; lines: SaleLine[] }>();
  for (const { order, line } of rows) {
    const day = today(order.createdAt);
    if (day < from || day > to) continue;
    if (!found.has(order.id)) found.set(order.id, { order, day, lines: [] });
    found.get(order.id)!.lines.push({ slug: line.slug, name: line.name, option: line.option ?? "", quantity: line.quantity, priceCents: line.priceCents, counted: true });
  }
  return [...found.values()];
}
export const between = <T extends typeof stockMoves | typeof stallSales | typeof expenses>(table: T, from: string, to: string) => and(eq(table.undone, false), gte(table.day, from), lte(table.day, to));

type Sold = { online: Awaited<ReturnType<typeof onlineSales>>; stall: (typeof stallSales.$inferSelect)[]; spent: (typeof expenses.$inferSelect)[]; moves: (typeof stockMoves.$inferSelect)[] };
const priced = ({ order }: Sold["online"][number]) => order.totalCents - order.discountCents;
/** The profit sums for whatever it is given. `cancelled` holds the shipments that will never arrive. */
export function reportOf({ online, stall, spent, moves }: Sold, costs: Map<string, number>, cancelled: Set<string>): Report {
  const report: Report = { onlineCents: 0, stallCents: 0, deliveryCents: 0, pieceCostCents: 0, missingCents: 0, lostCents: 0, costs: {}, profitCents: 0, sold: 0, noCost: 0 };
  for (const sale of online) {
    report.onlineCents += priced(sale);
    report.deliveryCents += sale.order.deliveryCents ?? 0;
  }
  for (const sale of stall) report.stallCents += sale.totalCents;
  for (const line of [...online, ...stall].flatMap((s) => s.lines)) {
    report.sold += line.quantity;
    const cost = costs.get(line.slug);
    if (cost === undefined) report.noCost += line.quantity;
    else report.pieceCostCents += cost * line.quantity;
  }
  for (const move of moves) if (move.kind === "counted") report.missingCents -= move.change * (costs.get(move.slug) ?? 0);
  for (const { kind, cents, shipmentId } of spent) {
    report.costs[kind] = (report.costs[kind] ?? 0) + cents;
    if (shipmentId && cancelled.has(shipmentId)) report.lostCents += cents;
  }
  report.pieceCostCents = Math.round(report.pieceCostCents);
  report.missingCents = Math.round(report.missingCents);
  const other = Object.entries(report.costs).reduce((sum, [kind, cents]) => sum + (kind === "pieces" ? 0 : cents), 0);
  report.profitCents = report.onlineCents + report.stallCents + report.deliveryCents - report.pieceCostCents - report.missingCents - report.lostCents - other;
  return report;
}
export const cancelledShipments = async (db: Database) => new Set((await db.select({ id: shipments.id }).from(shipments).where(eq(shipments.status, "cancelled"))).map((s) => s.id));

export async function readMoney(db: Database, from: string, to: string): Promise<Money> {
  const yearAgo = new Date(Date.parse(today()) - 364 * 864e5).toISOString().slice(0, 10);
  const [online, stall, spent, moves, costs, pieces, counts, owed, [gifts], photographed, yearOnline, [yearStall], cancelled] = await Promise.all([
    onlineSales(db, from, to),
    db.select().from(stallSales).where(between(stallSales, from, to)).orderBy(desc(stallSales.day), desc(stallSales.addedAt)),
    db.select().from(expenses).where(between(expenses, from, to)).orderBy(desc(expenses.day), desc(expenses.addedAt)),
    db.select().from(stockMoves).where(between(stockMoves, from, to)).orderBy(desc(stockMoves.day), desc(stockMoves.addedAt)),
    averageCosts(db), allPieces(db), db.select().from(stock),
    db.select({ name: expenses.paidBy, cents: sql<number>`sum(${expenses.cents})` }).from(expenses).where(and(eq(expenses.undone, false), eq(expenses.repaid, false), sql`${expenses.paidBy} <> ''`)).groupBy(expenses.paidBy),
    db.select({ cents: sql<number>`coalesce(sum(${giftCards.leftCents}), 0)` }).from(giftCards).where(eq(giftCards.status, "active")),
    db.select({ id: receipts.expenseId }).from(receipts),
    onlineSales(db, yearAgo, today()),
    db.select({ cents: sql<number>`coalesce(sum(${stallSales.totalCents}), 0)` }).from(stallSales).where(between(stallSales, yearAgo, today())),
    cancelledShipments(db),
  ]);
  const nameOf = new Map(pieces.map((p) => [p.slug, p.name]));
  const report = reportOf({ online, stall, spent, moves }, costs, cancelled);
  const rows = counts.map((c) => ({ ...c, name: nameOf.get(c.slug) ?? c.slug, costCents: costs.has(c.slug) ? Math.round(costs.get(c.slug)!) : null })).sort((a, b) => a.name.localeCompare(b.name) || a.option.localeCompare(b.option));
  const withPhoto = new Set(photographed.map((r) => r.id));
  return {
    report, pieces, stock: rows, owed, giftCents: gifts.cents,
    stockCents: await shelfValue(db, costs),
    yearCents: yearOnline.reduce((sum, s) => sum + priced(s) + (s.order.deliveryCents ?? 0), 0) + yearStall.cents,
    boughtCents: moves.reduce((sum, m) => sum + (m.kind === "bought" ? m.change * m.costCents! : 0), 0),
    sales: [
      ...online.map((s) => ({ id: s.order.reference, day: s.day, place: "Website", payment: s.order.paymentId ? "Card" : s.order.giftCents ? "Gift card" : "", lines: s.lines, totalCents: priced(s) + (s.order.deliveryCents ?? 0), online: true, code: s.order.discountCode ?? "", discountCents: s.order.discountCents })),
      ...stall.map(({ id, day, place, payment, lines, totalCents }) => ({ id, day, place, payment, lines, totalCents, online: false, code: "", discountCents: 0 })),
    ].sort((a, b) => b.day.localeCompare(a.day)),
    expenses: spent.map(({ id, day, kind, what, cents, paidBy, repaid }) => ({ id, day, kind, what, cents, paidBy, repaid, receipt: withPhoto.has(id) })),
    moves: moves.map(({ id, day, slug, option, change, kind, costCents, note, shipmentId }) => ({ id, day, name: nameOf.get(slug) ?? slug, option, change, kind, costCents, note, shipment: Boolean(shipmentId) })),
  };
}

const dollars = (cents: number) => (cents / 100).toFixed(2);
/** A spreadsheet runs text that starts with one of these as a sum, so it gets a quote mark in front. */
const cell = (value: string | number) => quote(typeof value === "string" && /^[=+\-@\t]/.test(value) && !/^-?\d+(\.\d+)?$/.test(value) ? `'${value}` : String(value));

/** For the accountant. It holds no customer names. */
export async function moneySheet(db: Database, what: string, from: string, to: string): Promise<string | null> {
  const rows: (string | number)[][] = [];
  if (what === "sales") {
    rows.push(["Date", "Where", "Number", "Item", "Choice", "Quantity", "Price each", "Total", "Paid by"]);
    const { sales } = await readMoney(db, from, to);
    const extra = new Map((await onlineSales(db, from, to)).map(({ order }) => [order.reference, order]));
    for (const s of sales) {
      const order = extra.get(s.id);
      const number = s.online ? s.id : s.id.slice(0, 8);
      for (const l of s.lines) rows.push([s.day, s.place, number, l.name, l.option, l.quantity, dollars(l.priceCents), dollars(l.quantity * l.priceCents), s.payment]);
      if (order?.discountCents) rows.push([s.day, s.place, number, "Discount", order.discountCode ?? "", 1, dollars(-order.discountCents), dollars(-order.discountCents), s.payment]);
      if (order?.deliveryCents) rows.push([s.day, s.place, number, "Delivery", "", 1, dollars(order.deliveryCents), dollars(order.deliveryCents), s.payment]);
    }
  } else if (what === "costs") {
    rows.push(["Date", "Kind", "What", "Amount", "Paid by", "Repaid", "Receipt photo"]);
    for (const e of (await readMoney(db, from, to)).expenses) rows.push([e.day, COST_KINDS[e.kind], e.what, dollars(e.cents), e.paidBy || "The shop", e.paidBy ? (e.repaid ? "Yes" : "No") : "", e.receipt ? "Yes" : "No"]);
  } else if (what === "stock") {
    rows.push(["Item", "Code", "Choice", "How many", "Average cost each", "Value at cost"]);
    for (const s of (await readMoney(db, from, to)).stock) rows.push([s.name, s.slug, s.option, s.left, s.costCents === null ? "" : dollars(s.costCents), s.costCents === null ? "" : dollars(s.left * s.costCents)]);
  } else return null;
  return `\ufeff${rows.map((r) => r.map(cell).join(",")).join("\n")}\n`;
}
