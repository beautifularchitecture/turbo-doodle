/** Sums for planning: what a piece costs once it is here, what to sell it for, when to order, and what to do next. Shared by the page and the server. */
import { money, niceDay } from "./order.ts";

/** How prices are worked out. The owner changes these under "Prices". */
export type Rules = { /** Out of 100 pieces, how many we expect to sell at full price. */ sellPercent: number; /** How much of the price we want to keep. */ keepPercent: number; packCents: number; feePercent: number; feeCents: number };
/** Starting points. The sell share is the "reorder" line in docs/business/shipment-schedule.md, and the card fee is in docs/business/business-model-maths.md. */
export const RULES: Rules = { sellPercent: 75, keepPercent: 30, packCents: 150, feePercent: 1.65, feeCents: 30 };

const whole = (n: unknown, least: number, most: number): n is number => Number.isInteger(n) && (n as number) >= least && (n as number) <= most;
export const areRules = (r: Record<string, unknown>) =>
  whole(r.sellPercent, 10, 100) && whole(r.keepPercent, 0, 80) && whole(r.packCents, 0, 10_000) && whole(r.feeCents, 0, 1000) && typeof r.feePercent === "number" && r.feePercent >= 0 && r.feePercent <= 10;

/** The prices for a piece that cost `here` cents once it arrived. */
export function pricesFor(here: number, r: Rules) {
  const fee = r.feePercent / 100;
  const fair = (here / (r.sellPercent / 100) + r.packCents + r.feeCents) / (1 - fee - r.keepPercent / 100);
  return { /** Up to the next whole dollar. */ sellCents: Math.ceil(Math.round(fair) / 100) * 100, /** Below this, we lose money on the piece we sell. */ lowestCents: Math.ceil((here + r.packCents + r.feeCents) / (1 - fee)) };
}
/** The most to pay a supplier, to sell at this price and still keep our share. `extra` is the freight and duty for one piece. */
export const payAtMost = (priceCents: number, extra: number, r: Rules) =>
  Math.max(0, Math.floor((priceCents * (1 - r.feePercent / 100 - r.keepPercent / 100) - r.packCents - r.feeCents) * (r.sellPercent / 100) - extra));
/** Where one sale's money goes. The parts add up to the price, and `keep` is below zero when the price is too low. */
export function splitPrice(priceCents: number, buy: number, extra: number, r: Rules) {
  const here = buy + extra;
  const unsold = Math.round(here / (r.sellPercent / 100) - here);
  const selling = Math.round((priceCents * r.feePercent) / 100) + r.feeCents + r.packCents;
  return { buy, extra, unsold, selling, keep: priceCents - here - unsold - selling };
}

export const SHIPMENT_TYPES = {
  first: { name: "First time, with samples", start: 10, order: 5 },
  ready: { name: "Repeat, already made", start: 6, order: 5 },
  made: { name: "Repeat, made to order", start: 9, order: 8 },
  customer: { name: "A customer’s order", start: 10, order: 7 },
} as const;
export type ShipmentType = keyof typeof SHIPMENT_TYPES;
const SHIP_WEEKS = 3;
export const weeksBefore = (day: string, weeks: number) => new Date(Date.parse(day) - weeks * 7 * 864e5).toISOString().slice(0, 10);
/** Counted back from the day it is needed, as in docs/business/shipment-schedule.md. */
export const datesFor = (type: ShipmentType, needBy: string) => [
  { name: "Start", day: weeksBefore(needBy, SHIPMENT_TYPES[type].start) },
  { name: "Order by", day: weeksBefore(needBy, SHIPMENT_TYPES[type].order) },
  { name: "Send by", day: weeksBefore(needBy, SHIP_WEEKS) },
  { name: "In Sydney", day: needBy },
];

/** `slug` is empty for a piece that is not in the shop yet. */
export type PlanLine = { slug: string; option: string; name: string; quantity: number; costCents: number; priceCents: number };
export type ShipmentStatus = "planning" | "ordered" | "arrived" | "cancelled";
export type Shipment = {
  id: string; name: string; type: ShipmentType; needBy: string | null; status: ShipmentStatus; lines: PlanLine[]; /** Freight, duty and anything else shared by all the pieces. */ sharedCents: number;
  /** What it cost in the end. Empty until it arrives. */ finalCents: number | null; arrivedDay: string | null;
  payments: { id: string; day: string; what: string; cents: number; paidBy: string }[]; paidCents: number;
};
type Sums = Pick<Shipment, "lines" | "sharedCents">;
const valueOf = (lines: PlanLine[]) => lines.reduce((sum, l) => sum + l.quantity * l.costCents, 0);
export const totalOf = (s: Sums & { finalCents?: number | null }) => s.finalCents ?? valueOf(s.lines) + s.sharedCents;
/** One piece's share of the freight. A dearer piece carries more of it. */
export function extraEach(s: Sums, line: PlanLine) {
  const value = valueOf(s.lines);
  if (value) return Math.round((s.sharedCents * line.costCents) / value);
  return Math.round(s.sharedCents / (s.lines.reduce((sum, l) => sum + l.quantity, 0) || 1));
}
/** What is left if we sell this share of every line, after the whole shipment is paid for. */
export function resultAt(s: Sums, share: number, r: Rules) {
  const back = s.lines.reduce((sum, l) => sum + l.quantity * share * (l.priceCents * (1 - r.feePercent / 100) - r.feeCents - r.packCents), 0);
  return Math.round(back - totalOf(s));
}
/** The share of the shipment that must sell to get our money back, or null if even all of it would not. */
export function breakEven(s: Sums, r: Rules) {
  const all = resultAt(s, 1, r) + totalOf(s);
  return all > 0 && all >= totalOf(s) ? totalOf(s) / all : null;
}
/** What each piece that arrived in good condition cost. Broken and missing ones are paid for by the rest. */
export function costOnArrival(lines: PlanLine[], arrived: number[], finalCents: number) {
  const good = arrived.reduce((sum, n) => sum + n, 0);
  const value = lines.reduce((sum, l, i) => sum + arrived[i] * l.costCents, 0);
  return lines.map((l) => (good ? Math.round(value ? (finalCents * l.costCents) / value : finalCents / good) : 0));
}

export type PieceNow = {
  slug: string; name: string; option: string; priceCents: number | null; costCents: number | null; left: number; sold: number; /** In the last eight weeks. */ recent: number;
  onWay: number; /** In website orders that are not sent yet. Already taken from `left`. */ toSend: number; /** Set aside, so not for sale. */ aside: number; missing: number; lastBuy: number; /** The first day we had it. */ since: string; archived: boolean;
};
export type Advice = { kind: "reorder" | "wait" | "stop" | "early" | "coming"; say: string; why: string };
/** The reorder rules in docs/business/shipment-schedule.md, section 4. */
export function adviceFor(p: PieceNow, now: string): Advice {
  const weeks = Math.max(1, (Date.parse(now) - Date.parse(p.since)) / (7 * 864e5));
  const share = p.sold + p.left > 0 ? p.sold / (p.sold + p.left) : 0;
  const perWeek = p.recent / Math.min(8, weeks);
  const trigger = Math.ceil(perWeek * 6);
  const percent = `${Math.round(share * 100)}% sold`;
  const speed = `about ${perWeek < 1 ? perWeek.toFixed(1) : Math.round(perWeek)} a week`;
  if (p.archived) return { kind: "stop", say: "Archived", why: `${p.left} left.` };
  if (p.onWay) return { kind: "coming", say: `${p.onWay} on the way`, why: `${percent}, ${p.left} left.` };
  if (share < 0.5 && weeks < 4) return { kind: "early", say: "Too early to say", why: `${percent}. Look again after four weeks on sale.` };
  if (share < 0.5) return { kind: "stop", say: "Do not reorder", why: `${percent} after ${Math.floor(weeks)} weeks. Sell what is left first, at a lower price if needed.` };
  if (p.left > trigger) return { kind: "wait", say: "Enough for now", why: `${percent}, ${speed}. Reorder when ${trigger} are left.` };
  if (share >= 0.75) return { kind: "reorder", say: `Reorder ${p.lastBuy || p.sold}`, why: `${percent}${perWeek ? `, ${speed}` : ""}. New stock takes about five weeks, and ${p.left} ${p.left === 1 ? "is" : "are"} left. Skip it if its season is over.` };
  return { kind: "reorder", say: `Reorder ${p.sold}, only what sold`, why: `${percent}${perWeek ? `, ${speed}` : ""}, ${p.left} left. Skip it if its season is over.` };
}

export type Month = { month: string; inCents: number; outCents: number; profitCents: number };
export type Plan = {
  /** Things customers are waiting for. */ waiting: { orders: number; messages: number; reviews: number };
  rules: Rules; shipments: Shipment[]; pieces: PieceNow[]; months: Month[]; lastCount: string | null; /** The last day each piece was counted, by "code|choice". */ counted: Record<string, string>;
  flow: { plannedCents: number; onWayCents: number; toPayCents: number; shelfCents: number; shelfSellsCents: number };
};
/** The parts of the admin page, by the names on their buttons. */
export type Part = "overview" | "products" | "orders" | "messages" | "festivals" | "reviews" | "offers" | "inventory" | "stocktake" | "shipments" | "sales" | "accounts" | "prices" | "help" | "settings" | "text";
/** What to do now, the most urgent first. */
export function nextSteps(plan: Plan, noCost: number, now: string): { say: string; part: Part }[] {
  const steps: { say: string; part: Part }[] = [];
  const some = (n: number, one: string, more: string, part: Part) => n && steps.push({ say: `${n} ${n === 1 ? one : more}`, part });
  some(plan.waiting.orders, "order is waiting for you.", "orders are waiting for you.", "orders");
  some(plan.waiting.messages, "message needs an answer.", "messages need an answer.", "messages");
  some(plan.waiting.reviews, "review is waiting to be read.", "reviews are waiting to be read.", "reviews");
  for (const s of plan.shipments) {
    if (s.status === "ordered" && s.needBy && s.needBy < now) steps.push({ say: `${s.name} was due ${niceDay(s.needBy)}. Ask where it is, or mark it as arrived.`, part: "shipments" });
    if (s.status === "planning" && s.needBy) {
      const by = weeksBefore(s.needBy, SHIPMENT_TYPES[s.type].order);
      if (by < now) steps.push({ say: `${s.name} should have been ordered by ${niceDay(by)}. Choose a later day, or cancel it.`, part: "shipments" });
      else if (weeksBefore(by, 2) <= now) steps.push({ say: `Decide on ${s.name}. Order it by ${niceDay(by)}.`, part: "shipments" });
    }
    if (s.status === "arrived" && totalOf(s) > s.paidCents) steps.push({ say: `${money(totalOf(s) - s.paidCents)} is still to pay for ${s.name}, or a payment has not been added.`, part: "shipments" });
  }
  if (noCost) steps.push({ say: `Add what ${noCost} sold ${noCost === 1 ? "piece" : "pieces"} cost, so the profit is right.`, part: "inventory" });
  const unique = plan.pieces.filter((p, i, all) => all.findIndex((q) => q.slug === p.slug) === i);
  const low = unique.filter((p) => !p.archived && p.priceCents && p.costCents !== null && p.priceCents < pricesFor(p.costCents, plan.rules).lowestCents).length;
  if (low) steps.push({ say: `${low} ${low === 1 ? "piece sells" : "pieces sell"} for less than ${low === 1 ? "it costs" : "they cost"}. Check the price.`, part: "prices" });
  const again = plan.pieces.filter((p) => adviceFor(p, now).kind === "reorder").length;
  if (again) steps.push({ say: `${again} ${again === 1 ? "piece is" : "pieces are"} worth reordering.`, part: "inventory" });
  if (plan.flow.shelfCents && (!plan.lastCount || plan.lastCount < weeksBefore(now, 4.5))) steps.push({ say: plan.lastCount ? `Count the shelf. The last count was ${niceDay(plan.lastCount)}.` : "Count the shelf for the first time.", part: "stocktake" });
  if (!plan.shipments.length) steps.push({ say: "Plan your next shipment, to see the cost and likely profit before you pay.", part: "shipments" });
  return steps;
}
