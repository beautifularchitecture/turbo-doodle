import assert from "node:assert/strict";
import { test } from "node:test";
import type { Money } from "../lib/money.ts";
import { today } from "../lib/order.ts";
import { adviceFor, breakEven, datesFor, nextSteps, payAtMost, type PieceNow, type Plan, pricesFor, resultAt, RULES, splitPrice } from "../lib/plan.ts";
import { makeShop, newId, order } from "./testing.ts";

const start = async () => {
  const shop = makeShop({ ADMIN_EMAILS: "boss@example.com" });
  const boss = shop.browser();
  await boss.signIn("boss@example.com");
  for (const [code, cells] of [["clutch", { Name: "Clutch" }], ["kurti", { Name: "Kurti", Choices: "Size S; Size M" }]] as const) await boss.go("PUT", `/api/admin/products/${code}`, { cells: { Price: "35", ...cells }, seen: null });
  const id = newId();
  const lines = [{ slug: "clutch", option: "", quantity: 10, costCents: 800, priceCents: 3500 }, { slug: "kurti", option: "Size S", quantity: 5, costCents: 1600, priceCents: 5000 }];
  const plan = (what: string, body: object = {}) => boss.go("POST", `/api/admin/plan/${what}`, { id, ...body });
  const money = (what: string, body: object = {}) => boss.go("POST", `/api/admin/money/${what}`, { id: newId(), day: today(), ...body });
  const save = (more = {}) => plan("save", { name: "Vishu", type: "first", needBy: "2027-03-12", sharedCents: 4000, lines, ...more });
  const pay = (cents: number, more = {}) => boss.go("POST", "/api/admin/plan/pay", { id: newId(), shipment: id, day: today(), cents, what: "Deposit", ...more });
  const arrive = (arrived: number[], finalCents = 20_000) => plan("arrive", { day: today(), arrived, finalCents });
  const read = async () => (await boss.go("GET", "/api/admin/plan")).body as Plan;
  const books = async () => (await boss.go("GET", `/api/admin/money?from=2020-01-01&to=${today()}`)).body as Money;
  const left = (slug = "clutch", option = "") => shop.db.query(`SELECT left FROM stock WHERE slug = '${slug}' AND option = '${option}'`)[0]?.left;
  return { shop, boss, plan, money, save, pay, arrive, read, books, left, lines };
};

test("a shipment goes from plan to profit, and every amount follows it", async () => {
  const { save, plan, pay, arrive, read, books, money, left } = await start();
  assert.equal((await save()).status, 200);
  assert.equal((await read()).flow.plannedCents, 20_000);
  assert.equal((await arrive([10, 5])).status, 400, "not ordered yet");
  await plan("ordered", { ordered: true });
  await pay(5000, { paidBy: "A friend" });
  let now = (await read()).flow;
  assert.deepEqual([now.plannedCents, now.onWayCents, now.toPayCents, now.shelfCents], [0, 5000, 15_000, 0]);
  assert.deepEqual((await read()).pieces.map((p) => p.onWay), [10, 5], "pieces on the way show before the first ones arrive");
  assert.equal((await books()).report.profitCents, 0, "stock on its way is not a loss");
  assert.deepEqual((await books()).owed, [{ name: "A friend", cents: 5000 }]);

  // One clutch is broken. The good ones carry its cost, and every cent is kept.
  await arrive([9, 5]);
  await arrive([9, 5]);
  assert.deepEqual([left(), left("kurti", "Size S")], [9, 5], "a second press adds nothing");
  now = (await read()).flow;
  assert.equal(now.onWayCents, 0);
  assert.equal(now.toPayCents, 15_000);
  assert.ok(Math.abs(now.shelfCents - 20_000) <= 7, "only rounding is lost");
  await pay(15_000);
  assert.equal((await read()).flow.toPayCents, 0);

  await money("sale", { place: "Stall", payment: "Cash", lines: [{ slug: "clutch", option: "", quantity: 2, priceCents: 3500 }] });
  const { report, stock } = await books();
  assert.equal(report.profitCents, 7000 - 2 * stock.find((s) => s.slug === "clutch")!.costCents!);
  assert.equal((await read()).months.at(-1)!.profitCents, report.profitCents, "the chart agrees with the accounts");
  assert.match((await plan("undo-arrival")).body.message, /have been sold/);
});

test("an arrival can be undone and done again", async () => {
  const { save, plan, arrive, read, left, boss, books } = await start();
  await save();
  await plan("ordered", { ordered: true });
  await arrive([10, 5]);
  const move = (await books()).moves.find((m) => m.kind === "bought")!;
  assert.match((await boss.go("POST", "/api/admin/money/undo", { kind: "bought", id: newId() })).body.message, /could not find/);
  assert.equal(move.shipment, true);
  await plan("undo-arrival");
  await plan("undo-arrival");
  assert.equal(left(), 0);
  assert.equal((await read()).shipments[0].status, "ordered");
  await arrive([8, 5], 22_000);
  assert.equal(left(), 8);
  assert.equal((await save()).status, 400, "a finished shipment does not change");
});

test("money paid for a cancelled shipment is a loss until it comes back", async () => {
  const { save, plan, pay, books, read, money } = await start();
  await save();
  await pay(5000);
  await plan("cancel");
  assert.equal((await books()).report.lostCents, 5000);
  assert.equal((await books()).report.profitCents, -5000);
  assert.equal((await read()).flow.onWayCents, 0);
  assert.equal((await pay(100)).status, 400);
  await money("undo", { kind: "expense", id: (await read()).shipments[0].payments[0].id });
  assert.equal((await books()).report.profitCents, 0);
});

test("a plan is checked, and a new piece must be in the shop before it arrives", async () => {
  const { save, plan, arrive, lines, left } = await start();
  for (const wrong of [{ name: " " }, { type: "x" }, { needBy: "2027-02-31" }, { sharedCents: -1 }, { lines: [] }, { lines: [{ ...lines[1], option: "Size L" }] }, { lines: [{ ...lines[0], quantity: 0 }] }, { lines: [lines[0], lines[0]] }]) assert.equal((await save(wrong)).status, 400, JSON.stringify(wrong));
  await save({ lines: [{ slug: "", option: "", name: "Shawl", quantity: 3, costCents: 1000, priceCents: 4000 }, lines[0]] });
  await plan("ordered", { ordered: true });
  assert.match((await arrive([3, 10])).body.message, /Shawl is not in the shop yet/);
  assert.equal(left(), undefined, "nothing was half saved");
  for (const wrong of [[3], [3, -1], [0, 0]]) assert.equal((await arrive(wrong)).status, 400);
});

test("pieces set aside are not for sale, and are still ours", async () => {
  const { money, left, books, read, shop } = await start();
  await money("bought", { slug: "clutch", option: "", quantity: 10, costCents: 1000 });
  const aside = newId();
  const hold = (quantity: number, id = aside) => money("aside", { id, slug: "clutch", option: "", quantity, note: "Kept for a customer" });
  await hold(3);
  await hold(3);
  assert.equal(left(), 7);
  assert.equal((await hold(8, newId())).status, 400);
  assert.equal((await books()).stockCents, 10_000);
  assert.equal((await books()).report.missingCents, 0);
  await shop.browser().go("POST", "/api/orders", order(newId()));
  const [piece] = (await read()).pieces;
  assert.equal(piece.aside, 3);
  assert.equal(piece.left + piece.toSend, 7, "an order moves pieces, it does not lose them");
  await money("undo", { kind: "bought", id: aside });
  assert.equal((await read()).pieces[0].aside, 0);
});

test("an archived piece leaves the shop but keeps its history", async () => {
  const { boss, money, books, read } = await start();
  await money("bought", { slug: "clutch", option: "", quantity: 2, costCents: 1000 });
  await money("sale", { place: "Stall", payment: "Cash", lines: [{ slug: "clutch", option: "", quantity: 1, priceCents: 3500 }] });
  await boss.go("DELETE", "/api/admin/products/clutch", {});
  const list = (await boss.go("GET", "/api/admin/products")).body.products as { code: string; archived: boolean }[];
  assert.equal(list.find((p) => p.code === "clutch")!.archived, true);
  assert.equal((await books()).report.profitCents, 2500);
  assert.equal((await read()).pieces[0].name, "Clutch");
  await boss.go("POST", "/api/admin/products/clutch/restore", {});
  assert.equal(((await boss.go("GET", "/api/admin/products")).body.products as typeof list).every((p) => !p.archived), true);
});

test("prices cover the cost and keep our share", () => {
  for (const [buy, extra] of [[800, 200], [50, 10], [12_345, 678]]) {
    const { sellCents, lowestCents } = pricesFor(buy + extra, RULES);
    const parts = splitPrice(sellCents, buy, extra, RULES);
    assert.equal(parts.buy + parts.extra + parts.unsold + parts.selling + parts.keep, sellCents);
    assert.ok(parts.keep >= Math.floor(sellCents * 0.3) - 1, "we keep at least our share");
    assert.ok(lowestCents < sellCents);
    assert.ok(payAtMost(sellCents, extra, RULES) >= buy, "the two sums agree");
  }
  const s = { lines: [{ slug: "a", option: "", name: "A", quantity: 10, costCents: 1000, priceCents: 1000 }], sharedCents: 0 };
  assert.equal(breakEven(s, RULES), null, "fees make this a loss");
  const good = { ...s, lines: [{ ...s.lines[0], priceCents: 3000 }] };
  assert.ok(Math.abs(resultAt(good, breakEven(good, RULES)!, RULES)) <= 1);
});

test("dates and reorder advice follow the shipment schedule", () => {
  assert.deepEqual(datesFor("first", "2027-03-12").map((d) => d.day), ["2027-01-01", "2027-02-05", "2027-02-19", "2027-03-12"]);
  const piece: PieceNow = { slug: "a", name: "A", option: "", priceCents: 3500, costCents: 1000, left: 20, sold: 80, recent: 32, onWay: 0, toSend: 0, aside: 0, missing: 0, lastBuy: 100, since: "2026-01-01", archived: false };
  // Four a week for six weeks is 24.
  const say = (more: Partial<PieceNow>) => adviceFor({ ...piece, ...more }, "2027-01-01").say;
  assert.equal(say({}), "Reorder 100");
  assert.equal(say({ left: 25 }), "Enough for now");
  assert.equal(say({ left: 20, sold: 30 }), "Reorder 30, only what sold");
  assert.equal(say({ sold: 5 }), "Do not reorder");
  assert.equal(say({ sold: 5, since: "2026-12-20" }), "Too early to say");
  assert.equal(say({ onWay: 10 }), "10 on the way");
});

test("the rules can change, and an empty shop is told where to start", async () => {
  const { plan, read } = await start();
  const empty = await read();
  assert.deepEqual(nextSteps(empty, 0, today()).map((s) => s.part), ["shipments"]);
  assert.equal((await plan("rules", { ...RULES, keepPercent: 90 })).status, 400);
  await plan("rules", { ...RULES, keepPercent: 40 });
  assert.equal((await read()).rules.keepPercent, 40);
});
