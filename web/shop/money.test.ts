import assert from "node:assert/strict";
import { test } from "node:test";
import { centsFrom, isDay, type Money } from "../lib/money.ts";
import { today } from "../lib/order.ts";
import { makeShop, newId, order } from "./testing.ts";

const start = async () => {
  const shop = makeShop({ ADMIN_EMAILS: "boss@example.com" });
  const boss = shop.browser(), guest = shop.browser();
  await boss.signIn("boss@example.com");
  // One piece without a choice and one with sizes, as the admin page saves them.
  const add = (code: string, cells: object) => boss.go("PUT", `/api/admin/products/${code}`, { cells: { Name: code, Price: "35", ...cells }, seen: null });
  await add("clutch", { Name: "Clutch, small" });
  await add("kurti", { Name: "Kurti", Choices: "Size S; Size M" });
  const post = (what: string, body: object) => boss.go("POST", `/api/admin/money/${what}`, { id: newId(), day: today(), ...body });
  const bought = (quantity: number, costCents: number, more = {}) => post("bought", { slug: "clutch", option: "", quantity, costCents, ...more });
  const sale = (quantity: number, more = {}) => post("sale", { place: "Stall", payment: "Cash", lines: [{ slug: "clutch", option: "", quantity, priceCents: 3500 }], ...more });
  const cost = (cents: number, more = {}) => post("expense", { kind: "stall", what: "Table", cents, ...more });
  const count = (was: number | null, now: number, more = {}) => post("count", { slug: "clutch", option: "", was, now, reason: "Counted", ...more });
  const read = async (from = "2020-01-01", to = today()) => (await boss.go("GET", `/api/admin/money?from=${from}&to=${to}`)).body as Money;
  const left = (slug = "clutch", option = "") => shop.db.query(`SELECT left FROM stock WHERE slug = '${slug}' AND option = '${option}'`)[0]?.left;
  return { shop, boss, guest, post, bought, sale, cost, count, read, left };
};

test("the example in the help is right", async () => {
  const { bought, sale, cost, read, left } = await start();
  await bought(10, 1000);
  await sale(4);
  await cost(3000);
  const { report, stockCents } = await read();
  assert.equal(report.profitCents, 7000);
  assert.equal(stockCents, 6000);
  assert.equal(left(), 6);
});

test("paying for pieces is not counted twice", async () => {
  const { bought, cost, sale, read } = await start();
  await bought(10, 1000);
  await cost(10_000, { kind: "pieces", what: "Supplier bill", paidBy: "A friend" });
  await sale(1);
  const money = await read();
  assert.equal(money.report.profitCents, 2500);
  assert.equal(money.report.costs.pieces, 10_000);
  assert.deepEqual(money.owed, [{ name: "A friend", cents: 10_000 }]);
});

test("the cost of a piece is the average of all that came in", async () => {
  const { bought, sale, read, post } = await start();
  await sale(1);
  assert.equal((await read()).report.noCost, 1, "sold with no cost yet");
  await bought(1, 1000);
  await bought(3, 2000);
  await sale(2);
  const { report, stock } = await read();
  assert.equal(stock[0].costCents, 1750);
  assert.equal(report.pieceCostCents, 5250);
  assert.equal(report.noCost, 0);
  await post("bought", { slug: "kurti", option: "Size S", quantity: 2, costCents: 1001 });
  assert.equal((await read()).stock.find((s) => s.slug === "kurti")!.option, "Size S");
});

test("website orders, discounts and delivery are in the sums, unpaid and refunded ones are not", async () => {
  const { boss, guest, bought, read, left, shop } = await start();
  await bought(10, 1000);
  await boss.go("PUT", "/api/admin/discounts/TEN", { kind: "percent", value: 10, minCents: 0, startsOn: null, endsOn: null, maxUses: null, once: false, on: true });
  const buy = async () => (await guest.go("POST", "/api/orders", { ...order(newId()), codes: ["TEN"] })).body.order.reference as string;
  const [first, second] = [await buy(), await buy()];
  assert.equal((await read()).report.onlineCents, 0, "not paid for yet");
  shop.db.query("UPDATE orders SET delivery_cents = 1000");
  await boss.go("PUT", `/api/admin/orders/${first}`, { status: "sent" });
  await boss.go("PUT", `/api/admin/orders/${second}`, { status: "paid" });
  let { report } = await read();
  assert.deepEqual([report.onlineCents, report.deliveryCents, report.pieceCostCents, report.sold], [12_600, 2000, 4000, 4]);
  assert.equal((await read()).yearCents, 14_600);
  await boss.go("PUT", `/api/admin/orders/${second}`, { status: "refunded" });
  ({ report } = await read());
  assert.equal(report.profitCents, 6300 + 1000 - 2000);
  assert.equal(left(), 8, "the refunded pieces are back");
});

test("a stall and the website share one number", async () => {
  const { bought, sale, guest, left } = await start();
  await bought(3, 1000);
  await sale(2);
  assert.equal((await guest.go("POST", "/api/orders", order(newId()))).status, 400, "only one is left");
  assert.match((await sale(2)).body.message, /only 1 of Clutch, small/);
  const both = await Promise.allSettled([sale(1), sale(1)]);
  assert.equal(both.filter((r) => r.status === "fulfilled" && r.value.status === 200).length, 1, "the last one is sold once");
  assert.equal(left(), 0);
});

test("a stocktake finds what is missing, and never hides a sale", async () => {
  const { bought, count, read, left, sale } = await start();
  assert.equal((await count(null, 5)).status, 200);
  assert.equal((await read()).report.missingCents, 0, "a first count has nothing missing");
  await bought(5, 1000);
  assert.equal((await count(10, 8, { reason: "Damaged" })).status, 200);
  const { report, moves } = await read();
  assert.equal(report.missingCents, 2000);
  assert.equal(report.profitCents, -2000);
  assert.ok(moves.some((m) => m.note === "Damaged" && m.change === -2));
  await sale(1);
  assert.match((await count(8, 8)).body.message, /changed while you were counting/);
  assert.equal(left(), 7);
  assert.equal((await count(7, 0)).status, 200);
  assert.equal(left(), 0);
});

test("sending twice saves once, and undoing twice undoes once", async () => {
  const { bought, sale, cost, count, read, left, post, shop } = await start();
  const [a, b, c, d] = [newId(), newId(), newId(), newId()];
  for (let i = 0; i < 2; i++) for (const done of [await bought(5, 1000, { id: a }), await sale(2, { id: b }), await cost(500, { id: c })]) assert.equal(done.status, 200);
  assert.equal(left(), 3);
  await count(3, 2, { id: d });
  await count(3, 2, { id: d });
  assert.equal(left(), 2);
  assert.match((await post("undo", { kind: "bought", id: a })).body.message, /have been sold/);
  await post("undo", { kind: "sale", id: b });
  await post("undo", { kind: "sale", id: b });
  assert.equal(left(), 4);
  await bought(1, 1000);
  await post("undo", { kind: "bought", id: a });
  await post("undo", { kind: "bought", id: a });
  assert.equal(left(), 0);
  await post("undo", { kind: "expense", id: c });
  const { report, sales, expenses } = await read();
  assert.deepEqual([report.stallCents, sales.length, expenses.length], [0, 0, 0]);
  assert.equal(shop.db.query("SELECT count(*) n FROM stall_sales WHERE undone = 1")[0].n, 1, "kept as a record");
});

test("a piece that is not counted can be sold, and undoing that adds nothing", async () => {
  const { sale, post, left, bought } = await start();
  const id = newId();
  assert.equal((await sale(2, { id })).status, 200);
  assert.equal(left(), undefined);
  await bought(3, 1000);
  await post("undo", { kind: "sale", id });
  assert.equal(left(), 3);
});

test("only the days asked for are in the sums", async () => {
  const { sale, cost, read, boss } = await start();
  await sale(1, { day: "2026-06-30" });
  await sale(1, { day: "2026-07-01" });
  await cost(100, { day: "2026-07-01" });
  assert.equal((await read("2025-07-01", "2026-06-30")).report.profitCents, 3500);
  assert.equal((await read("2026-07-01", "2026-07-01")).report.profitCents, 3400);
  for (const query of ["", "?from=2026-07-01", "?from=2026-07-02&to=2026-07-01", "?from=2026-02-30&to=2026-07-01"]) assert.equal((await boss.go("GET", `/api/admin/money${query}`)).status, 400, query);
});

test("mistakes in the forms are explained", async () => {
  const { bought, sale, cost, count, read } = await start();
  const tomorrow = new Date(Date.parse(today()) + 864e5).toISOString().slice(0, 10);
  const line = { slug: "clutch", option: "", quantity: 1, priceCents: 100 };
  const wrong = [
    await bought(0, 100), await bought(1.5, 100), await bought(1, -1), await bought(1, NaN), await bought(1, 100, { slug: "nothing" }), await bought(1, 100, { slug: "kurti" }), await bought(1, 100, { day: tomorrow }), await bought(1, 100, { id: "x" }),
    await sale(0), await sale(1, { place: " " }), await sale(1, { payment: "Shells" }), await sale(1, { lines: [] }), await sale(1, { lines: [line, line] }), await sale(1, { lines: [null] }), await sale(1, { lines: [{ ...line, priceCents: null }] }),
    await cost(0), await cost(100, { kind: "toString" }), await cost(100, { what: "" }), await cost(1.5), await count(null, -1), await count(null, 1, { reason: "" }), await count(null, 1, { option: "Size S" }),
  ];
  wrong.forEach((r, i) => assert.ok(r.status === 400 && r.body.message.length > 10, `${i}: ${r.status}`));
  const { stock, sales, expenses } = await read();
  assert.deepEqual([stock.length, sales.length, expenses.length], [0, 0, 0]);
});

test("receipts are private, and people are paid back", async () => {
  const { cost, boss, guest, read, post } = await start();
  const id = newId();
  await cost(1234, { id, paidBy: "A friend" });
  const photo = String.fromCharCode(0xff, 0xd8);
  assert.equal((await boss.go("PUT", `/api/admin/receipts/${id}`, "not a photo")).status, 400);
  // The test browser sends text, so the photo goes straight in.
  const { saveReceipt } = await import("./money.ts");
  const { openDatabase } = await import("./env.ts");
  const { shop } = { shop: makeShop() };
  assert.equal(await saveReceipt(openDatabase(shop.env), id, btoa(photo)), "Save the cost first.");
  assert.equal((await guest.go("GET", `/api/admin/receipts/${id}`)).status, 401);
  assert.equal((await boss.go("GET", `/api/admin/receipts/${id}`)).status, 404);
  await post("repaid", { id, repaid: true });
  assert.deepEqual((await read()).owed, []);
  await post("repaid", { id, repaid: false });
  assert.equal((await read()).owed[0].cents, 1234);
});

test("the accountant's files add up, hold no customers and cannot run sums", async () => {
  const { shop, boss, guest, bought, sale, cost } = await start();
  await bought(10, 1000);
  await sale(2);
  await cost(500, { what: "=HYPERLINK(1)", paidBy: "+61" });
  const { reference } = (await guest.go("POST", "/api/orders", order(newId()))).body.order;
  shop.db.query("UPDATE orders SET delivery_cents = 1000, discount_cents = 700, discount_code = 'TEN'");
  await boss.go("PUT", `/api/admin/orders/${reference}`, { status: "sent" });
  const { moneySheet } = await import("./money.ts");
  const { openDatabase } = await import("./env.ts");
  const file = (what: string) => moneySheet(openDatabase(shop.env), what, "2020-01-01", today());
  const sales = (await file("sales"))!;
  const total = sales.trim().split("\n").slice(1).reduce((sum, row) => sum + Number(row.match(/(-?\d+\.\d\d),[^,]*$/)![1]), 0);
  assert.equal(total, 70 + 70 - 7 + 10);
  assert.match(sales, /"Clutch, small"/);
  assert.doesNotMatch(sales, /Test Person|guest@example|Sample St/);
  assert.match((await file("costs"))!, /'=HYPERLINK\(1\),5\.00,'\+61,No,No/);
  assert.match((await file("stock"))!, /"Clutch, small",clutch,,6,10\.00,60\.00/);
  assert.equal(await file("else"), null);
  assert.equal((await boss.go("GET", `/api/admin/money/sales?from=2026-01-01&to=${today()}`)).headers.get("Content-Disposition")?.startsWith("attachment"), true);
});

test("amounts and days are read strictly", () => {
  assert.deepEqual(["12.50", "$3", " 7 ", "0.1", "19.99"].map(centsFrom), [1250, 300, 700, 10, 1999]);
  for (const text of ["", "1,000", "-5", "1.234", "abc", "."]) assert.ok(Number.isNaN(centsFrom(text)), text);
  assert.deepEqual(["2027-02-28", "2027-02-29", "2027-13-01", "27-01-01", null].map(isDay), [true, false, false, false, false]);
});
