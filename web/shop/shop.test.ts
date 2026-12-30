import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import { test } from "node:test";
import { whatIsOpen } from "./env.ts";
import { signedByStripe } from "./payment.ts";
import { buyer, makeShop, newId, order } from "./testing.ts";

test("everything is closed until it is set up", async () => {
  const shop = makeShop({ DB: undefined });
  const { body } = await shop.browser().go("GET", "/api/shop");
  assert.deepEqual(body, { google: false, email: false, orders: false, payment: false, deliveryCents: null, examples: true, messages: false, user: null, admin: false, details: null });
  assert.equal((await shop.browser().go("POST", "/api/orders", order(newId()))).status, 503);
  assert.equal(whatIsOpen({ ...makeShop().env, ALLOW_EXAMPLES: "" }, "[number]").orders, false, "no orders without an ABN");
  assert.equal(whatIsOpen({ ...makeShop().env, ALLOW_EXAMPLES: "" }, "12 345 678 901").orders, true);
  assert.equal(whatIsOpen({ ...makeShop().env, AUTH_SECRET: "short" }).accounts, false);
});

test("a guest can order, and both emails go out", async () => {
  const shop = makeShop();
  const { status, body } = await shop.browser().go("POST", "/api/orders", order(newId()));
  assert.equal(status, 200);
  assert.equal(body.payUrl, null);
  assert.equal(body.order.totalCents, 7000);
  assert.deepEqual(shop.sent.map((m) => m.to), ["guest@example.com", "orders@example.com"]);
  assert.ok(shop.sent[1].text.includes("Private note"));
  for (const typed of ["Private note", "Sample St", "Test Person"]) assert.ok(!(shop.sent[0].text + shop.sent[0].html).includes(typed), "the customer's email repeats nothing they typed");
});

test("the server sets the price, and refuses what cannot be sold", async () => {
  const { go } = makeShop({ ALLOW_EXAMPLES: "yes" }).browser();
  const cheap = await go("POST", "/api/orders", order(newId(), [{ slug: "clutch", option: null, quantity: 1, priceCents: 1, name: "Free" }]));
  assert.equal(cheap.body.order.lines[0].priceCents, 3500);
  assert.equal(cheap.body.order.lines[0].name, "clutch");
  const bad = [[], [{ slug: "gone", option: null, quantity: 1 }], [{ slug: "unpriced", option: null, quantity: 1 }], [{ slug: "nothing", quantity: 1 }],
    [{ slug: "clutch", quantity: -1 }], [{ slug: "clutch", quantity: 1.5 }], [{ slug: "clutch", quantity: 21 }], [{ slug: "kurti", option: "Size XL", quantity: 1 }], [null], "x"];
  for (const lines of bad) assert.equal((await go("POST", "/api/orders", order(newId(), lines))).status, 400, JSON.stringify(lines));
});

test("trying again does not order twice", async () => {
  const shop = makeShop();
  const { go } = shop.browser();
  const id = newId();
  const first = await go("POST", "/api/orders", order(id));
  const second = await go("POST", "/api/orders", order(id));
  assert.equal(first.body.order.reference, second.body.order.reference);
  assert.equal(shop.sent.length, 2);
  const stranger = await go("POST", "/api/orders", order(id, undefined, { ...buyer, email: "other@example.com" })).catch(() => null);
  assert.notEqual(stranger?.body?.order?.reference, first.body.order.reference);
});

test("signing in finds earlier guest orders, and nobody else's", async () => {
  const shop = makeShop();
  const guest = shop.browser(), owner = shop.browser(), other = shop.browser();
  const { reference } = (await guest.go("POST", "/api/orders", order(newId()))).body.order;
  assert.equal((await guest.go("GET", "/api/orders")).status, 401);
  assert.equal((await guest.go("GET", `/api/orders/${reference}`)).status, 401);

  await owner.signIn("Guest@Example.com", "Guest");
  assert.deepEqual((await owner.go("GET", "/api/shop")).body.user, { name: "Guest", email: "guest@example.com" });
  assert.deepEqual((await owner.go("GET", "/api/orders")).body.map((o: { reference: string }) => o.reference), [reference]);

  await other.signIn("other@example.com");
  assert.deepEqual((await other.go("GET", "/api/orders")).body, []);
  assert.equal((await other.go("GET", `/api/orders/${reference}`)).status, 404);
});

test("a signed-in customer cannot order under another email", async () => {
  const shop = makeShop();
  const person = shop.browser();
  await person.signIn("me@example.com");
  assert.equal((await person.go("POST", "/api/orders", order(newId()))).body.order.buyer.email, "me@example.com");
});

test("a sign-in link works once, and is not kept in plain words", async () => {
  const shop = makeShop();
  const first = shop.browser(), second = shop.browser();
  await first.go("POST", "/api/auth/sign-in/magic-link", { email: "me@example.com" });
  const token = first.lastToken();
  assert.ok(!JSON.stringify(shop.db.query("SELECT * FROM verification")).includes(token));
  await first.go("GET", `/api/auth/magic-link/verify?token=${token}`);
  await second.go("GET", `/api/auth/magic-link/verify?token=${token}`);
  assert.ok((await first.go("GET", "/api/shop")).body.user);
  assert.equal((await second.go("GET", "/api/shop")).body.user, null);
});

test("details can be saved and removed, and signing out works", async () => {
  const { go, signIn } = makeShop().browser();
  await signIn("me@example.com");
  assert.equal((await go("PUT", "/api/details", { ...buyer, postcode: "x" })).status, 400);
  assert.equal((await go("PUT", "/api/details", buyer)).status, 200);
  assert.equal((await go("PUT", "/api/details", { ...buyer, suburb: "Ryde" })).status, 200);
  assert.equal((await go("GET", "/api/shop")).body.details.suburb, "Ryde");
  await go("DELETE", "/api/details");
  assert.equal((await go("GET", "/api/shop")).body.details, null);
  await go("POST", "/api/auth/sign-out", {});
  assert.equal((await go("GET", "/api/shop")).body.user, null);
});

test("deleting an account removes the person and keeps the order", async () => {
  const shop = makeShop();
  const { go, signIn } = shop.browser();
  await signIn("me@example.com");
  await go("PUT", "/api/details", buyer);
  await go("POST", "/api/orders", order(newId()));
  assert.equal((await go("POST", "/api/auth/delete-user", {})).status, 200);
  for (const table of ["user", "session", "account", "saved_details"]) assert.equal(shop.db.query(`SELECT * FROM ${table}`).length, 0, table);
  assert.equal(shop.db.query("SELECT user_id FROM orders")[0].user_id, null);
});

test("other websites and unused sign-in features are refused", async () => {
  const { go } = makeShop().browser();
  assert.equal((await go("POST", "/api/orders", order(newId()), { Origin: "https://evil.example" })).status, 403);
  assert.equal((await go("POST", "/api/auth/sign-in/magic-link", { email: "a@b.co" }, { Origin: "https://evil.example" })).status, 403);
  for (const path of ["sign-up/email", "update-user", "list-sessions", "change-email"]) assert.equal((await go("POST", `/api/auth/${path}`, {})).status, 404, path);
});

test("too many tries are slowed down", async () => {
  const shop = makeShop({ SHOP_LIMIT: { limit: async () => ({ success: false }) } });
  const { go } = shop.browser();
  assert.equal((await go("POST", "/api/orders", order(newId()))).status, 429);
  assert.equal((await go("POST", "/api/auth/sign-in/magic-link", { email: "a@b.co" })).status, 429);
  assert.equal(shop.sent.length, 0);
});

test("Google sign-in starts at Google and comes back to us", async () => {
  const { go } = makeShop({ GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret" }).browser();
  const { body } = await go("POST", "/api/auth/sign-in/social", { provider: "google", callbackURL: "/account/" });
  const url = new URL(body.url);
  assert.equal(url.host, "accounts.google.com");
  assert.equal(url.searchParams.get("redirect_uri"), "https://shop.example/api/auth/callback/google");
  assert.equal((await go("POST", "/api/auth/sign-in/social", { provider: "google", callbackURL: "https://evil.example/" })).status, 403);
});

const SECRET = "whsec_test";
const sign = (raw: string, secret = SECRET, time = Math.floor(Date.now() / 1000)) => ({ "Stripe-Signature": `t=${time},v1=${createHmac("sha256", secret).update(`${time}.${raw}`).digest("hex")}` });

test("only fresh messages signed by Stripe are believed", async () => {
  const header = sign("{}")["Stripe-Signature"];
  assert.equal(await signedByStripe("{}", header, SECRET), true);
  assert.equal(await signedByStripe("{} ", header, SECRET), false);
  assert.equal(await signedByStripe("{}", header, "other"), false);
  assert.equal(await signedByStripe("{}", header, SECRET, Date.now() / 1000 + 400), false);
  for (const wrong of ["", "t=1", "v1=00", "nonsense"]) assert.equal(await signedByStripe("{}", wrong, SECRET), false);
});

test("an online payment is taken, confirmed once and refunded", async () => {
  const real = globalThis.fetch;
  const asked: { url: string; form: URLSearchParams; key: string }[] = [];
  let working = false;
  globalThis.fetch = (async (url: string, init: RequestInit) => {
    asked.push({ url, form: new URLSearchParams(String(init.body)), key: (init.headers as Record<string, string>)["Idempotency-Key"] });
    return working ? Response.json({ url: "https://checkout.stripe.com/pay" }) : Response.json({ error: { type: "api_error" } }, { status: 500 });
  }) as typeof fetch;
  try {
    const shop = makeShop({ STRIPE_SECRET_KEY: "sk_test", STRIPE_WEBHOOK_SECRET: SECRET, TEST_DELIVERY_CENTS: "1000" });
    const me = shop.browser();
    await me.signIn("me@example.com");
    shop.sent.length = 0;
    const id = newId();
    assert.equal((await me.go("POST", "/api/orders", order(id))).status, 409);
    working = true;
    assert.equal((await me.go("POST", "/api/orders", order(id))).status, 409, "a closed order is not reused");
    const { body } = await me.go("POST", "/api/orders", order(newId()));
    assert.equal(body.payUrl, "https://checkout.stripe.com/pay");
    assert.equal(asked[1].form.get("line_items[0][price_data][unit_amount]"), "3500");
    assert.equal(asked[1].form.get("line_items[1][price_data][unit_amount]"), "1000");
    assert.equal(shop.sent.length, 0, "no email before the money is confirmed");
    assert.deepEqual((await me.go("GET", "/api/orders")).body, [], "unfinished payments are not shown as orders");

    const news = (type: string, object: object, secret = SECRET) => {
      const message = { type, data: { object } };
      return me.go("POST", "/api/payment-news", message, sign(JSON.stringify(message), secret));
    };
    const paid = { client_reference_id: body.order.reference, payment_intent: "pi_1", amount_total: 8000, currency: "aud", payment_status: "paid" };
    const status = () => shop.db.query("SELECT status FROM orders ORDER BY rowid DESC")[0].status;
    assert.equal((await news("checkout.session.completed", paid, "forged")).status, 400);
    await news("checkout.session.completed", { ...paid, payment_status: "unpaid" });
    await news("checkout.session.completed", { ...paid, amount_total: 1 });
    assert.equal(status(), "unpaid");
    await news("checkout.session.completed", paid);
    await news("checkout.session.completed", paid);
    assert.equal(status(), "paid");
    assert.equal(shop.sent.length, 2, "one email each, even if Stripe tells us twice");
    assert.equal((await me.go("GET", "/api/orders")).body[0].deliveryCents, 1000);
    await news("charge.refunded", { payment_intent: "pi_1", refunded: false });
    assert.equal(status(), "paid");
    await news("charge.refunded", { payment_intent: "pi_1", refunded: true });
    assert.equal(status(), "refunded");
  } finally {
    globalThis.fetch = real;
  }
});
