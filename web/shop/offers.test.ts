import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { today } from "../lib/order.ts";
import { makeShop, newId, order } from "./testing.ts";

const day = (days: number) => new Date(Date.parse(today()) + days * 864e5).toISOString().slice(0, 10);
const PAY = { STRIPE_SECRET_KEY: "sk_test", STRIPE_WEBHOOK_SECRET: "whsec", TEST_DELIVERY_CENTS: "1000" };

const start = async (settings = {}) => {
  const shop = makeShop({ ADMIN_EMAILS: "boss@example.com", ...settings });
  const boss = shop.browser(), guest = shop.browser();
  await boss.signIn("boss@example.com");
  shop.sent.length = 0;
  const discount = (code: string, more = {}) =>
    boss.go("PUT", `/api/admin/discounts/${code}`, { kind: "percent", value: 10, minCents: 0, startsOn: null, endsOn: null, maxUses: null, once: false, on: true, ...more });
  const card = async (cents: number) => (await boss.go("POST", "/api/admin/gift-cards", { cents, name: "Stall sale" })).body.code as string;
  const left = () => shop.db.query("SELECT left_cents FROM gift_cards")[0]?.left_cents;
  const used = () => shop.db.query("SELECT used FROM discounts")[0]?.used;
  /** One clutch costs $35. */
  const buy = (codes: string[], quantity = 1, id = newId()) => guest.go("POST", "/api/orders", { ...order(id, [{ slug: "clutch", option: null, quantity }]), codes });
  const news = (type: string, object: object) => {
    const message = JSON.stringify({ type, data: { object } }), time = Math.floor(Date.now() / 1000);
    return guest.go("POST", "/api/payment-news", message, { "Stripe-Signature": `t=${time},v1=${createHmac("sha256", "whsec").update(`${time}.${message}`).digest("hex")}` });
  };
  const paid = (reference: string, cents: number, id = "pi_1") => news("checkout.session.completed", { client_reference_id: reference, payment_intent: id, amount_total: cents, currency: "aud", payment_status: "paid" });
  return { shop, boss, guest, discount, card, left, used, buy, news, paid };
};
/** Pretends to be Stripe, and keeps what it was asked. */
async function withStripe(work: (asked: URLSearchParams[], stripe: { working: boolean }) => Promise<void>) {
  const real = globalThis.fetch;
  const asked: URLSearchParams[] = [], stripe = { working: true };
  globalThis.fetch = (async (_: string, init: RequestInit) => {
    asked.push(new URLSearchParams(String(init.body)));
    return stripe.working ? Response.json({ url: "https://checkout.stripe.com/pay", status: "succeeded" }) : Response.json({}, { status: 500 });
  }) as typeof fetch;
  try {
    await work(asked, stripe);
  } finally {
    globalThis.fetch = real;
  }
}

test("a discount comes off the pieces, within its limits", async () => {
  const { discount, buy, used, boss } = await start();
  await discount("TEN", { minCents: 5000, maxUses: 2 });
  assert.match((await buy(["ten"])).body.message, /orders of \$50\.00 or more/);
  const { body } = await buy([" ten "], 2);
  assert.equal(body.order.discountCents, 700);
  assert.equal(used(), 1);
  const both = await Promise.all([buy(["TEN"], 2), buy(["TEN"], 2)]);
  assert.deepEqual(both.map((r) => r.status).sort(), [200, 400], "the last use goes to one order");
  await boss.go("PUT", `/api/admin/orders/${body.order.reference}`, { status: "cancelled" });
  assert.equal(used(), 1, "a cancelled order gives its use back");
  assert.equal((await buy(["TEN", "TEN"], 2)).status, 400);
  assert.equal((await buy(["NOPE"], 2)).status, 400);
});

test("discounts follow their dates, their switch and once for each person", async () => {
  const { discount, buy } = await start();
  await discount("LATER", { startsOn: day(1) });
  await discount("OVER", { startsOn: day(-9), endsOn: day(-1) });
  await discount("OFF", { on: false });
  await discount("TODAY", { startsOn: day(0), endsOn: day(0), kind: "amount", value: 99_999, once: true });
  for (const code of ["LATER", "OVER", "OFF"]) assert.equal((await buy([code])).status, 400, code);
  const { body } = await buy(["TODAY"]);
  assert.equal(body.order.discountCents, 3500, "never more than the pieces cost");
  assert.match((await buy(["TODAY"])).body.message, /once for each person/);
  for (const wrong of [{ value: 0 }, { value: 101 }, { value: 1.5 }, { kind: "free" }, { endsOn: "2027-13-01" }, { startsOn: day(2), endsOn: day(1) }, { maxUses: 0 }, { minCents: -1 }]) assert.equal((await discount("BAD", wrong)).status, 400, JSON.stringify(wrong));
  assert.equal((await discount("no")).status, 400);
});

test("a gift card is spent, kept and given back", async () => {
  const { shop, card, buy, left, boss, guest } = await start();
  const code = await card(5000);
  assert.match(code, /^(\w{4}-){3}\w{4}$/);
  assert.ok(!JSON.stringify(shop.db.query("SELECT * FROM gift_cards")).includes(code.replaceAll("-", "")), "the code is not kept");
  const worth = await guest.go("POST", "/api/codes", { codes: [code.toLowerCase()], lines: [{ slug: "clutch", option: null, quantity: 1 }] });
  assert.deepEqual(worth.body, { discountCents: 0, giftCents: 3500 });
  assert.equal(left(), 5000, "asking spends nothing");
  const id = newId();
  const { body } = await buy([code], 1, id);
  assert.equal(left(), 1500);
  assert.equal((await buy([code], 1, id)).body.order.reference, body.order.reference, "the same request again");
  assert.equal(left(), 1500);
  const both = await Promise.all([buy([code]), buy([code])]);
  assert.equal(both.filter((r) => r.status === 200).length, 1, "it cannot be spent twice at once");
  assert.equal(left(), 0);
  assert.match((await buy([code])).body.message, /used up/);
  const cancel = () => boss.go("PUT", `/api/admin/orders/${body.order.reference}`, { status: "cancelled" });
  await Promise.all([cancel(), cancel()]);
  assert.equal(left(), 3500, "back once");
  const [{ id: name }] = (await boss.go("GET", "/api/admin/offers")).body.giftCards;
  const fresh = (await boss.go("POST", `/api/admin/gift-cards/${name}/new-code`, {})).body.code;
  assert.equal((await buy([code])).status, 400, "the old code stops");
  assert.equal((await buy([fresh])).status, 200);
  await boss.go("POST", `/api/admin/gift-cards/${name}/cancel`, {});
  assert.equal((await buy([fresh])).status, 400);
});

test("codes and online payment add up", () => withStripe(async (asked) => {
  const { shop, discount, card, buy, left, used, news, paid, boss } = await start(PAY);
  await discount("TEN");
  const code = await card(2000);
  // $35 less 10%, with $10 delivery, less $20.
  const first = (await buy(["TEN", code])).body.order;
  assert.equal(asked[0].get("line_items[0][price_data][unit_amount]"), "2150");
  assert.equal(asked[0].get("line_items[1][quantity]"), null);
  assert.deepEqual([left(), used()], [0, 1]);
  await news("checkout.session.expired", { client_reference_id: first.reference });
  assert.deepEqual([left(), used()], [2000, 0], "an unfinished payment gives both back");
  const second = (await buy(["TEN", code])).body.order;
  await paid(second.reference, 4150);
  assert.equal(shop.db.query("SELECT status FROM orders ORDER BY rowid DESC")[0].status, "unpaid", "a wrong amount does not count");
  await paid(second.reference, 2150);
  assert.match(shop.sent[0].text, /Discount TEN: -\$3\.50[\s\S]*Gift card: -\$20\.00/);
  await boss.go("POST", `/api/admin/orders/${second.reference}/refund`, {});
  await news("charge.refunded", { payment_intent: "pi_1", refunded: true });
  assert.equal(left(), 2000, "the card's part goes back on the card, once");
}));

test("a gift card can pay for everything, or leave enough for Stripe to take", () => withStripe(async (asked) => {
  const { shop, card, buy, boss } = await start(PAY);
  const { body } = await buy([await card(5000)]);
  assert.equal(body.order.status, "paid");
  assert.equal(body.payUrl, null);
  assert.equal(asked.length, 0);
  assert.equal(shop.sent.length, 2);
  assert.equal((await boss.go("PUT", `/api/admin/orders/${body.order.reference}`, { status: "refunded" })).status, 200);
  const small = (await buy([await card(4480)])).body.order;
  assert.equal(small.giftCents, 4450);
  assert.equal(asked[0].get("line_items[0][price_data][unit_amount]"), "50");
}));

test("a gift card is bought, emailed once and refunded only if unused", () => withStripe(async (asked, stripe) => {
  const { shop, guest, boss, buy, news, paid, left } = await start(PAY);
  const id = newId();
  const ask = (more = {}) => guest.go("POST", "/api/gift-cards", { requestId: id, cents: 1500, name: "Test Person", email: "me@example.com", ...more });
  assert.equal((await ask({ cents: 1 })).status, 400);
  assert.equal((await ask()).body.payUrl, "https://checkout.stripe.com/pay");
  await ask();
  const reference = asked[0].get("client_reference_id")!;
  assert.equal(asked[1].get("client_reference_id"), reference, "asking twice makes one card");
  assert.equal((await boss.go("GET", "/api/admin/offers")).body.giftCards.length, 0, "not a card until it is paid");
  await paid(reference, 100);
  assert.equal(shop.sent.length, 0);
  await paid(reference, 1500);
  await paid(reference, 1500);
  assert.equal(shop.sent.length, 1);
  assert.equal(shop.sent[0].to, "me@example.com");
  assert.match(shop.sent[0].text, /does not expire/);
  const code = shop.sent[0].text.match(/Code: ([\w-]+)/)![1];
  const spent = (await buy([code])).body.order;
  const refund = () => boss.go("POST", `/api/admin/gift-cards/${reference}/refund`, {});
  assert.equal((await refund()).status, 400, "part of it is spent");
  await news("checkout.session.expired", { client_reference_id: spent.reference });
  assert.equal(left(), 1500);
  stripe.working = false;
  await assert.rejects(refund());
  assert.equal(left(), 1500, "a refund that failed leaves the card as it was");
  stripe.working = true;
  assert.equal((await refund()).status, 200);
  assert.equal((await buy([code])).status, 400);
  assert.equal((await makeShop().browser().go("POST", "/api/gift-cards", { requestId: id, cents: 1500, name: "A", email: "a@example.com" })).status, 503, "closed without online payment");
}));

test("only people who were sent a piece can review it, and bad reviews stay", async () => {
  const { shop, boss, guest } = await start();
  const me = shop.browser(), other = shop.browser();
  await me.signIn("me@example.com");
  await other.signIn("other@example.com");
  const { reference } = (await me.go("POST", "/api/orders", order(newId()))).body.order;
  const write = (who = me, more = {}) => who.go("POST", "/api/reviews", { reference, slug: "clutch", stars: 1, name: "Test", text: "The clasp broke.", ...more });
  assert.equal((await write()).status, 400, "not sent yet");
  await boss.go("PUT", `/api/admin/orders/${reference}`, { status: "sent" });
  assert.equal((await write(guest)).status, 401);
  assert.equal((await write(other)).status, 400);
  for (const wrong of [{ stars: 0 }, { stars: 6 }, { text: "" }, { name: "<b>" }, { slug: "kurti" }]) assert.equal((await write(me, wrong)).status, 400, JSON.stringify(wrong));
  assert.equal((await write()).status, 200);
  assert.equal((await write()).status, 400, "one for each piece in an order");
  assert.deepEqual((await me.go("GET", `/api/orders/${reference}`)).body.reviewed, ["clutch"]);
  const shown = async () => (await guest.go("GET", "/api/reviews?piece=clutch")).body;
  assert.deepEqual(await shown(), []);
  const [{ id }] = (await boss.go("GET", "/api/admin/reviews")).body;
  assert.match((await boss.go("PUT", `/api/admin/reviews/${id}`, { status: "hidden", reason: "Bad for sales" })).body.message, /cannot be hidden for being unhappy/);
  await boss.go("PUT", `/api/admin/reviews/${id}`, { status: "shown", reply: "We are sorry. We have written to you." });
  const [seen] = await shown();
  assert.equal(seen.reply, "We are sorry. We have written to you.");
  assert.ok(!JSON.stringify(seen).includes("me@example.com") && !JSON.stringify(seen).includes(reference));
  shop.db.query("DELETE FROM user WHERE email = 'me@example.com'");
  assert.deepEqual(await shown(), [], "deleted with the account");
});

test("a festival shows itself between its dates", async () => {
  const { shop, boss, guest } = await start();
  const save = (more = {}) => boss.go("PUT", "/api/admin/festivals/vishu", { name: "Vishu", intro: "A bright start.", photo: null, photoAlt: "", pieces: ["clutch"], startsOn: day(0), endsOn: day(0), orderBy: null, on: true, ...more });
  const now = async () => (await guest.go("GET", "/api/festivals")).body.map((f: { name: string }) => f.name);
  await save();
  assert.deepEqual(await now(), ["Vishu"]);
  for (const hidden of [{ on: false }, { startsOn: day(1), endsOn: day(2) }, { startsOn: day(-2), endsOn: day(-1) }]) {
    assert.equal((await save(hidden)).status, 200);
    assert.deepEqual(await now(), [], JSON.stringify(hidden));
  }
  for (const wrong of [{ name: "" }, { pieces: [] }, { startsOn: "" }, { startsOn: day(3) }, { photo: "x.jpg" }]) assert.equal((await save(wrong)).status, 400, JSON.stringify(wrong));
  shop.db.query("INSERT INTO photos VALUES ('festival-1.jpg', 'image/jpeg', 'aGk=', 0, 'x')");
  await save({ photo: "festival-1.jpg", photoAlt: "Yellow flowers" });
  assert.equal((await guest.go("GET", "/api/festivals/vishu")).headers.get("Content-Type"), "image/jpeg");
  await save({ photo: "festival-1.jpg", photoAlt: "Yellow flowers", on: false });
  assert.equal((await guest.go("GET", "/api/festivals/vishu")).status, 404, "its photo is private while it is off");
});
