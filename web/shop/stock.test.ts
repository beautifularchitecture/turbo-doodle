import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { readQuantity } from "../scripts/sheet.ts";
import { withLiveStock } from "./stock.ts";
import { buyer, catalogue, makeShop, newId, order } from "./testing.ts";

const start = async (settings = {}) => {
  const shop = makeShop({ ADMIN_EMAILS: "boss@example.com", ...settings });
  const boss = shop.browser(), guest = shop.browser();
  await boss.signIn("boss@example.com");
  shop.sent.length = 0;
  const left = (slug = "clutch") => shop.db.query(`SELECT left FROM stock WHERE slug = '${slug}'`)[0]?.left;
  const count = (n: number, slug = "clutch", option = "") => shop.db.query(`INSERT INTO stock VALUES ('${slug}', '${option}', ${n})`);
  const buy = (quantity: number, id = newId()) => guest.go("POST", "/api/orders", order(id, [{ slug: "clutch", option: null, quantity }]));
  const status = (reference: string, value: string, tracking = "") => boss.go("PUT", `/api/admin/orders/${reference}`, { status: value, tracking });
  return { shop, boss, guest, left, count, buy, status };
};

test("the last piece can be sold only once", async () => {
  const { shop, guest, left, count, buy } = await start();
  count(3);
  const id = newId();
  assert.equal((await buy(2, id)).status, 200);
  assert.equal((await buy(2, id)).status, 200, "the same request again");
  assert.equal(left(), 1, "counted once");
  const refused = await buy(2);
  assert.equal(refused.status, 400);
  assert.match(refused.body.message, /only 1 of clutch left/);
  const both = await Promise.all([buy(1), buy(1)]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 400]);
  assert.equal(left(), 0);
  assert.match((await buy(1)).body.message, /sold out/);
  assert.equal(shop.db.query("SELECT id FROM orders").length, 2, "refused orders are not kept");
  assert.deepEqual((await guest.go("GET", "/api/stock")).body, [{ slug: "clutch", option: "" }]);
});

test("pre-orders and pieces without a number are not limited", async () => {
  const { left, count, buy, guest } = await start();
  count(0, "kurti", "Size S");
  assert.equal((await guest.go("POST", "/api/orders", order(newId(), [{ slug: "kurti", option: "Size S", quantity: 1 }]))).status, 200);
  assert.equal(left("kurti"), 0);
  assert.equal((await buy(5)).status, 200);
});

test("cancelling puts pieces back once, and never after sending", async () => {
  const { left, count, buy, status, shop } = await start();
  count(5);
  const first = (await buy(2)).body.order.reference, second = (await buy(1)).body.order.reference;
  assert.equal(left(), 2);
  assert.equal((await status(first, "cancelled")).status, 200);
  assert.equal((await status(first, "cancelled")).status, 400);
  assert.equal((await status(first, "paid")).status, 400, "it cannot be opened again");
  assert.equal(left(), 4);
  shop.sent.length = 0;
  const sent = await status(second, "sent", "Post 123-456");
  assert.equal(sent.body.emailed, true);
  assert.equal(shop.sent.length, 1);
  assert.equal(shop.sent[0].to, buyer.email);
  assert.match(shop.sent[0].text, /on its way[\s\S]*Post 123-456/);
  assert.ok(!shop.sent[0].text.includes(buyer.street));
  await status(second, "sent");
  assert.equal(shop.sent.length, 1, "one email only");
  assert.equal((await status(second, "sent", "<b>")).status, 400);
  await status(second, "refunded");
  assert.equal(left(), 4, "a sent piece does not come back by itself");
});

test("an unfinished online payment puts its pieces back", async () => {
  const real = globalThis.fetch;
  let working = true;
  globalThis.fetch = (async () => (working ? Response.json({ url: "https://checkout.stripe.com/pay" }) : new Response("{}", { status: 500 }))) as typeof fetch;
  try {
    const { left, count, buy, guest } = await start({ STRIPE_SECRET_KEY: "sk_test", STRIPE_WEBHOOK_SECRET: "whsec", TEST_DELIVERY_CENTS: "1000" });
    count(2);
    const { reference } = (await buy(2)).body.order;
    assert.equal(left(), 0);
    const message = JSON.stringify({ type: "checkout.session.expired", data: { object: { client_reference_id: reference } } });
    const time = Math.floor(Date.now() / 1000);
    const signature = `t=${time},v1=${createHmac("sha256", "whsec").update(`${time}.${message}`).digest("hex")}`;
    for (let i = 0; i < 2; i++) await guest.go("POST", "/api/payment-news", message, { "Stripe-Signature": signature });
    assert.equal(left(), 2);
    working = false;
    assert.equal((await buy(1)).status, 409);
    assert.equal(left(), 2, "a payment page that did not open holds nothing");
  } finally {
    globalThis.fetch = real;
  }
});

test("the admin page sets how many there are, but not over a sale", async () => {
  const { boss, left, buy } = await start();
  await boss.go("POST", "/api/admin/import");
  const { products } = (await boss.go("GET", "/api/admin/products")).body;
  const piece = products.find((p: { cells: Record<string, string> }) => !p.cells.Choices);
  const save = (counts: unknown, seen = piece.updatedAt) => boss.go("PUT", `/api/admin/products/${piece.code}`, { cells: piece.cells, seen, counts });
  for (const now of [-1, 1.5, "3"]) assert.equal((await save([{ option: "", was: null, now }])).status, 400);
  const saved = await save([{ option: "", was: null, now: 3 }]);
  assert.equal(saved.status, 200);
  assert.equal(left(piece.code), 3);
  assert.equal((await save([{ option: "", was: 4, now: 9 }], saved.body.updatedAt)).status, 409);
  assert.equal((await save([{ option: "", was: 3, now: null }], saved.body.updatedAt)).status, 200);
  assert.equal(left(piece.code), undefined);
  assert.equal((await buy(1)).status, 200);
});

test("quantities in a sheet are read and checked", () => {
  assert.deepEqual(readQuantity("5"), [["", 5]]);
  assert.deepEqual(readQuantity("size s 2; Size M 0", "Size S; Size M"), [["Size S", 2], ["Size M", 0]]);
  assert.deepEqual(readQuantity("", "S; M"), []);
  for (const [text, choices] of [["-1", ""], ["two", ""], ["5", "S; M"], ["L 3", "S; M"], ["S 1; S 2", "S; M"]]) assert.equal(typeof readQuantity(text, choices), "string", text);
});

test("the stylist sees what has sold out", async () => {
  const { shop, count } = await start();
  count(0);
  const { openDatabase } = await import("./env.ts");
  const live = await withLiveStock(openDatabase(shop.env), catalogue);
  assert.equal(live.find((p) => p.slug === "clutch")!.stock, "sold-out");
  assert.equal(live.find((p) => p.slug === "kurti")!.stock, "pre-order");
});

test("messages reach the admin page and the shop's email", async () => {
  const { shop, boss, guest } = await start();
  const send = (more = {}) => guest.go("POST", "/api/messages", { kind: "question", name: "Test Person", email: "me@example.com", message: "Hello?", ...more });
  assert.equal((await send({ email: "no" })).status, 400);
  assert.equal((await send({ message: " " })).status, 400);
  assert.equal((await send({ website: "spam" })).status, 200);
  assert.equal(shop.db.query("SELECT id FROM messages").length, 0, "a program's message is dropped");
  shop.db.query(`INSERT INTO messages (kind, name, email, message, created_at) VALUES ('question', 'Old', 'o@example.com', 'Old', ${Date.now() - 366 * 864e5})`);
  assert.equal((await send()).status, 200);
  assert.equal(shop.sent[0].to, "orders@example.com");
  assert.equal(shop.sent[0].replyTo, "me@example.com");
  assert.equal((await send({ kind: "group", message: "" })).status, 400);
  assert.equal((await send({ kind: "group", message: "", event: "Family wedding", pieces: "20 bags", date: "May" })).status, 200);
  const list = (await boss.go("GET", "/api/admin/messages")).body;
  assert.equal(list.length, 2, "year-old messages are gone");
  assert.match(list[0].message, /Family wedding\n.*20 bags/);
  await boss.go("PUT", `/api/admin/messages/${list[0].id}`, { done: true });
  await boss.go("DELETE", `/api/admin/messages/${list[1].id}`);
  assert.deepEqual((await boss.go("GET", "/api/admin/messages")).body.map((m: { done: boolean }) => m.done), [true]);

  const unread = makeShop();
  assert.equal((await unread.browser().go("POST", "/api/messages", { kind: "question", name: "A B", email: "a@example.com", message: "Hi" })).status, 503, "closed while nobody can read them");
});
