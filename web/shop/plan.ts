/** Shipments, prices and the overview: what we plan to buy, what is on its way, and what it turned into. */
import { and, eq, inArray, isNotNull, sql } from "drizzle-orm";
import { today } from "../lib/order.ts";
import { isDay } from "../lib/money.ts";
import { areRules, costOnArrival, type PieceNow, type Plan, type PlanLine, type Rules, RULES, SHIPMENT_TYPES, type ShipmentType, totalOf, weeksBefore } from "../lib/plan.ts";
import type { Database } from "./env.ts";
import { addExpense, allPieces, averageCosts, badDay, between, cancelledShipments, isCents, isCount, isId, isPiece, onlineSales, reportOf, shelfValue, stamp, text } from "./money.ts";
import { expenses, messages, orderLines, orders, priceRules, reviews, shipments, stallSales, stock, stockMoves } from "./schema.ts";

type Given = Record<string, unknown>;
const GONE = "We could not find that shipment.";
const find = async (db: Database, id: unknown) => (isId(id) ? (await db.select().from(shipments).where(eq(shipments.id, id)))[0] : undefined);

export async function savePlan(db: Database, given: Given, by: string): Promise<string | null> {
  const { id, type, needBy, sharedCents } = given;
  if (!isId(id)) return "We could not read that. Reload the page and try again.";
  const name = text(given.name, 80);
  if (!name) return "Give the shipment a name, such as Vishu.";
  if (typeof type !== "string" || !Object.hasOwn(SHIPMENT_TYPES, type)) return "Choose what kind of shipment it is.";
  if (needBy !== null && !isDay(needBy)) return "Choose the day you need it, or leave it empty.";
  if (!isCents(sharedCents)) return "Enter freight, duty and other shared costs, or 0.";
  if (!Array.isArray(given.lines) || !given.lines.length || given.lines.length > 60) return "Add at least one piece.";
  const pieces = await allPieces(db);
  const lines: PlanLine[] = [];
  for (const line of given.lines as Given[]) {
    const piece = line?.slug ? pieces.find((p) => p.slug === line.slug) : null;
    const called = piece?.name ?? text(line?.name, 80);
    const option = typeof line?.option === "string" ? line.option : "";
    if (line?.slug ? !piece || (piece.options.length ? !piece.options.includes(option) : option !== "") : !called) return "Choose each piece, or type a name for a new one.";
    if (!isCount(line.quantity)) return `Enter how many of ${called}, as a whole number.`;
    if (!isCents(line.costCents)) return `Enter what the supplier asks for each ${called}.`;
    if (!isCents(line.priceCents)) return `Enter the price you would sell ${called} for.`;
    if (lines.some((l) => l.slug === (piece?.slug ?? "") && l.option === option && l.name === called)) return `${called} is there twice. Change its number instead.`;
    lines.push({ slug: piece?.slug ?? "", option: piece ? option : "", name: called, quantity: line.quantity, costCents: line.costCents, priceCents: line.priceCents });
  }
  if (!isCents(totalOf({ lines, sharedCents }))) return "That total is too large.";
  const plan = { name, type: type as ShipmentType, needBy: needBy as string | null, lines, sharedCents };
  const old = await find(db, id);
  if (!old) await db.insert(shipments).values({ id, ...plan, addedBy: by, addedAt: new Date() }).onConflictDoNothing();
  else if (old.status === "arrived" || old.status === "cancelled") return "This shipment is finished, so it cannot be changed.";
  else await db.update(shipments).set(plan).where(and(eq(shipments.id, id), inArray(shipments.status, ["planning", "ordered"])));
  return null;
}

export async function setOrdered(db: Database, { id, ordered }: Given): Promise<string | null> {
  const row = await find(db, id);
  if (!row) return GONE;
  if (row.status !== "planning" && row.status !== "ordered") return "This shipment is finished, so it cannot be changed.";
  await db.update(shipments).set({ status: ordered === true ? "ordered" : "planning" }).where(and(eq(shipments.id, row.id), inArray(shipments.status, ["planning", "ordered"])));
  return null;
}

/** A payment is also a cost, so it shows under "Costs" and in what we owe each person. */
export async function pay(db: Database, given: Given, by: string): Promise<string | null> {
  const row = await find(db, given.shipment);
  if (!row) return GONE;
  if (row.status === "cancelled") return "This shipment was cancelled.";
  return addExpense(db, { ...given, kind: "pieces", what: `${row.name}: ${text(given.what, 60) || "payment"}` }, by, row.id);
}

/** Puts what arrived on the shelf, with its share of every cost. */
export async function arrive(db: Database, given: Given, by: string): Promise<string | null> {
  const row = await find(db, given.id);
  if (!row) return GONE;
  if (row.status === "arrived") return null;
  if (row.status !== "ordered") return "Mark the shipment as ordered first.";
  const problem = badDay(given);
  if (problem) return problem;
  const day = given.day as string;
  const { arrived, finalCents } = given;
  if (!Array.isArray(arrived) || arrived.length !== row.lines.length || !arrived.every((n) => n === 0 || isCount(n))) return "Enter how many of each piece arrived in good condition. Use 0 for none.";
  if (!arrived.some(Boolean)) return "Nothing arrived? Cancel the shipment instead.";
  if (!isCents(finalCents)) return "Enter what the whole shipment cost in the end.";
  const pieces = await allPieces(db);
  for (const [i, line] of row.lines.entries()) {
    const piece = pieces.find((p) => p.slug === line.slug);
    if (arrived[i] && !(piece && (piece.options.length ? piece.options.includes(line.option) : line.option === ""))) return `${line.name} is not in the shop yet. Add it under "Products", without showing it, then choose it in this shipment.`;
  }
  const costs = costOnArrival(row.lines, arrived, finalCents);
  // The round makes each id new after an undo, and the same when two people press at once, so the second is refused whole.
  const round = (await db.select({ id: stockMoves.id }).from(stockMoves).where(eq(stockMoves.shipmentId, row.id))).length;
  const writes = row.lines.flatMap((line, i) => (arrived[i] ? [
    db.insert(stockMoves).values({ ...stamp(`${row.id}-${round}-${i}`, day, by), slug: line.slug, option: line.option, kind: "bought" as const, change: arrived[i], costCents: costs[i], note: row.name, shipmentId: row.id }),
    db.insert(stock).values({ slug: line.slug, option: line.option, left: arrived[i] }).onConflictDoUpdate({ target: [stock.slug, stock.option], set: { left: sql`${stock.left} + ${arrived[i]}` } }),
  ] : []));
  await db.batch([db.update(shipments).set({ status: "arrived", arrivedDay: day, finalCents }).where(eq(shipments.id, row.id)), ...writes]);
  return null;
}

export async function undoArrival(db: Database, { id }: Given): Promise<string | null> {
  const row = await find(db, id);
  if (!row) return GONE;
  if (row.status !== "arrived") return null;
  const moves = await db.select().from(stockMoves).where(and(eq(stockMoves.shipmentId, row.id), eq(stockMoves.undone, false)));
  const counts = await db.select().from(stock);
  for (const m of moves) if ((counts.find((c) => c.slug === m.slug && c.option === m.option)?.left ?? 0) < m.change) return "Some of these have been sold, so the arrival cannot be undone. Count the pieces instead.";
  await db.batch([
    db.update(shipments).set({ status: "ordered", arrivedDay: null, finalCents: null }).where(eq(shipments.id, row.id)),
    ...moves.flatMap((m) => [
      db.update(stock).set({ left: sql`${stock.left} - ${m.change}` }).where(and(isPiece(m.slug, m.option), sql`exists (select 1 from ${stockMoves} where id = ${m.id} and undone = 0)`)),
      db.update(stockMoves).set({ undone: true }).where(eq(stockMoves.id, m.id)),
    ]),
  ]);
  return null;
}

/** What was paid and not returned counts as a loss. */
export async function cancel(db: Database, { id }: Given): Promise<string | null> {
  const row = await find(db, id);
  if (!row) return GONE;
  if (row.status === "arrived") return "This shipment has arrived. Undo its arrival first.";
  await db.update(shipments).set({ status: "cancelled" }).where(and(eq(shipments.id, row.id), inArray(shipments.status, ["planning", "ordered"])));
  return null;
}

export async function saveRules(db: Database, given: Given): Promise<string | null> {
  if (!areRules(given)) return "Check the numbers. Percentages are whole numbers, and the card fee is at most 10%.";
  const { sellPercent, keepPercent, packCents, feePercent, feeCents } = given as Rules;
  const rules = { sellPercent, keepPercent, packCents, feePercent, feeCents };
  await db.insert(priceRules).values({ id: 1, rules }).onConflictDoUpdate({ target: priceRules.id, set: { rules } });
  return null;
}

const START = "2020-01-01";
export async function readPlan(db: Database): Promise<Plan> {
  const now = today();
  const count = sql<number>`count(*)`;
  const [inOrders, shelfCents, [toSend], [toAnswer], [toRead], rows, paid, [saved], pieces, counts, costs, moves, online, stall, spent, cancelled] = await Promise.all([
    db.select({ slug: orderLines.slug, option: orderLines.option, quantity: orderLines.quantity }).from(orderLines).innerJoin(orders, eq(orderLines.orderId, orders.id)).where(inArray(orders.status, ["unpaid", "new", "confirmed", "paid"])), averageCosts(db).then((c) => shelfValue(db, c)),
    db.select({ n: count }).from(orders).where(inArray(orders.status, ["new", "confirmed", "paid"])), db.select({ n: count }).from(messages).where(eq(messages.done, false)), db.select({ n: count }).from(reviews).where(eq(reviews.status, "waiting")),
    db.select().from(shipments).orderBy(shipments.needBy, shipments.addedAt),
    db.select().from(expenses).where(and(eq(expenses.undone, false), isNotNull(expenses.shipmentId))).orderBy(expenses.day),
    db.select().from(priceRules), allPieces(db), db.select().from(stock), averageCosts(db),
    db.select().from(stockMoves).where(eq(stockMoves.undone, false)).orderBy(stockMoves.day),
    onlineSales(db, START, now), db.select().from(stallSales).where(eq(stallSales.undone, false)),
    db.select().from(expenses).where(between(expenses, weeksBefore(now, 31), now)), cancelledShipments(db),
  ]);
  const all = rows.map(({ id, name, type, needBy, status, lines, sharedCents, finalCents, arrivedDay }) => {
    const payments = paid.filter((e) => e.shipmentId === id).map((e) => ({ id: e.id, day: e.day, what: e.what, cents: e.cents, paidBy: e.paidBy }));
    return { id, name, type, needBy, status, lines, sharedCents, finalCents, arrivedDay, payments, paidCents: payments.reduce((sum, p) => sum + p.cents, 0) };
  });

  const sales = [...online, ...stall];
  const recentFrom = weeksBefore(now, 8);
  const shelf = counts.flatMap(({ slug, option, left }): PieceNow[] => {
    const piece = pieces.find((p) => p.slug === slug);
    if (!piece) return [];
    const mine = moves.filter((m) => m.slug === slug && m.option === option);
    const sold = (from: string) => sales.filter((s) => s.day >= from).flatMap((s) => s.lines).filter((l) => l.slug === slug && l.option === option).reduce((sum, l) => sum + l.quantity, 0);
    const firstSale = sales.filter((s) => s.lines.some((l) => l.slug === slug && l.option === option)).map((s) => s.day).sort()[0];
    return [{
      slug, option, left, name: piece.name, priceCents: piece.priceCents, costCents: costs.has(slug) ? Math.round(costs.get(slug)!) : null, sold: sold(START), recent: sold(recentFrom),
      archived: piece.archived, onWay: all.filter((s) => s.status === "ordered").flatMap((s) => s.lines).filter((l) => l.slug === slug && l.option === option).reduce((sum, l) => sum + l.quantity, 0),
      lastBuy: mine.filter((m) => m.kind === "bought").at(-1)?.change ?? 0, toSend: inOrders.filter((l) => l.slug === slug && (l.option ?? "") === option).reduce((sum, l) => sum + l.quantity, 0),
      aside: -mine.filter((m) => m.kind === "held").reduce((sum, m) => sum + m.change, 0), missing: Math.max(0, -mine.filter((m) => m.kind === "counted").reduce((sum, m) => sum + m.change, 0)),
      since: [mine[0]?.day, firstSale, now].filter((d): d is string => Boolean(d)).sort()[0],
    }];
  }).concat(all.filter((s) => s.status === "ordered").flatMap((s) => s.lines).filter((l, i, lines) => !counts.some((c) => c.slug === l.slug && c.option === l.option) && lines.findIndex((m) => m.slug === l.slug && m.option === l.option && m.name === l.name) === i).map((l): PieceNow => ({
    // On its way for the first time, so there is nothing else to say about it yet.
    slug: l.slug, option: l.option, name: l.name, priceCents: l.priceCents, costCents: null, left: 0, sold: 0, recent: 0, toSend: 0, aside: 0, missing: 0, lastBuy: 0, since: now, archived: false,
    onWay: all.filter((s) => s.status === "ordered").flatMap((s) => s.lines).filter((m) => m.slug === l.slug && m.option === l.option && m.name === l.name).reduce((sum, m) => sum + m.quantity, 0),
  }))).sort((a, b) => a.name.localeCompare(b.name) || a.option.localeCompare(b.option));

  const [year, month] = now.split("-").map(Number);
  const months = [5, 4, 3, 2, 1, 0].map((back) => new Date(Date.UTC(year, month - 1 - back, 1)).toISOString().slice(0, 7)).map((name) => {
    const only = <T extends { day: string }>(list: T[]) => list.filter((x) => x.day.startsWith(name));
    const report = reportOf({ online: only(online), stall: only(stall), spent: only(spent), moves: only(moves) }, costs, cancelled);
    return { month: name, inCents: report.onlineCents + report.stallCents + report.deliveryCents, outCents: only(spent).reduce((sum, e) => sum + e.cents, 0), profitCents: report.profitCents };
  });
  const sum = (list: typeof all, of: (s: (typeof all)[number]) => number) => list.reduce((total, s) => total + of(s), 0);
  const coming = all.filter((s) => s.status === "ordered");
  return {
    waiting: { orders: toSend.n, messages: toAnswer.n, reviews: toRead.n }, rules: saved?.rules ?? RULES, shipments: all, pieces: shelf, months, counted: Object.fromEntries(moves.filter((m) => m.kind === "counted").map((m) => [`${m.slug}|${m.option}`, m.day])), lastCount: moves.filter((m) => m.kind === "counted").at(-1)?.day ?? null,
    flow: {
      plannedCents: sum(all.filter((s) => s.status === "planning"), totalOf),
      // A deposit is money on its way too, even before the whole order is placed.
      onWayCents: sum(all.filter((s) => s.status === "planning" || s.status === "ordered"), (s) => s.paidCents),
      toPayCents: sum([...coming, ...all.filter((s) => s.status === "arrived")], (s) => Math.max(0, totalOf(s) - s.paidCents)),
      shelfCents,
      shelfSellsCents: shelf.reduce((total, p) => total + p.left * (p.priceCents ?? 0), 0),
    },
  };
}
