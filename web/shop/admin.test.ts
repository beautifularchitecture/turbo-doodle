import assert from "node:assert/strict";
import { test } from "node:test";
import { type Cells, readSheet } from "../scripts/sheet.ts";
import { makeShop, newId, order } from "./testing.ts";

const KEY = "a-build-key-used-only-in-tests-0123456789";
type Piece = { code: string; cells: Cells; updatedAt: string };
const admin = async (settings = {}) => {
  const shop = makeShop({ ADMIN_EMAILS: "Boss@Example.com, other@example.com", BUILD_KEY: KEY, ...settings });
  const boss = shop.browser();
  await boss.signIn("boss@example.com");
  const list = async () => (await boss.go("GET", "/api/admin/products")).body as { products: Piece[]; changed: boolean };
  return { shop, boss, list };
};
const ALL: [string, string][] = [["GET", "products"], ["PUT", "products/x"], ["DELETE", "products/x"], ["POST", "products/x/restore"], ["POST", "import"], ["GET", "export"], ["POST", "publish"], ["PUT", "photos/x.jpg"], ["GET", "photos/x.jpg"], ["GET", "orders"], ["PUT", "orders/X"], ["POST", "orders/X/refund"], ["GET", "messages"], ["PUT", "messages/1"], ["DELETE", "messages/1"],
  ["GET", "festivals"], ["PUT", "festivals/x"], ["DELETE", "festivals/x"], ["GET", "reviews"], ["PUT", "reviews/1"], ["GET", "offers"], ["PUT", "discounts/X"], ["DELETE", "discounts/X"],
  ["POST", "gift-cards"], ["POST", "gift-cards/X/new-code"], ["POST", "gift-cards/X/cancel"], ["POST", "gift-cards/X/refund"],
  ["GET", "website"], ["PUT", "website"], ["POST", "website/publish"], ["POST", "website/restore"], ["GET", "plan"], ["POST", "plan/save"], ["POST", "plan/ordered"], ["POST", "plan/pay"], ["POST", "plan/arrive"], ["POST", "plan/undo-arrival"], ["POST", "plan/cancel"], ["POST", "plan/rules"], ["GET", "money"], ["GET", "money/sales"], ["POST", "money/bought"], ["POST", "money/count"], ["POST", "money/sale"], ["POST", "money/aside"], ["POST", "money/expense"], ["POST", "money/repaid"], ["POST", "money/undo"], ["PUT", "receipts/X"], ["GET", "receipts/X"]];

test("only the people on the list can use the admin page", async () => {
  const { shop, boss } = await admin();
  const guest = shop.browser(), customer = shop.browser();
  await customer.signIn("customer@example.com");
  for (const [method, path] of ALL) {
    const body = method === "GET" ? undefined : {};
    assert.equal((await guest.go(method, `/api/admin/${path}`, body)).status, 401, `guest ${path}`);
    assert.equal((await customer.go(method, `/api/admin/${path}`, body)).status, 403, `customer ${path}`);
  }
  assert.equal((await boss.go("GET", "/api/shop")).body.admin, true);
  assert.equal((await customer.go("GET", "/api/shop")).body.admin, false);
  assert.equal((await boss.go("POST", "/api/admin/import", {}, { Origin: "https://evil.example" })).status, 403);

  const nobody = makeShop({ ADMIN_EMAILS: undefined }).browser();
  await nobody.signIn("boss@example.com");
  assert.equal((await nobody.go("GET", "/api/admin/products")).status, 403, "nobody is an admin until the list is set");
});

test("an emailed link cannot open the admin page when Google is on", async () => {
  const shop = makeShop({ ADMIN_EMAILS: "boss@example.com", GOOGLE_CLIENT_ID: "id", GOOGLE_CLIENT_SECRET: "secret", ALLOW_EXAMPLES: undefined });
  for (const [email, link] of [["Boss@example.com", false], ["customer@example.com", true]] as const) {
    await shop.browser().go("POST", "/api/auth/sign-in/magic-link", { email });
    assert.equal(shop.sent.at(-1)!.text.includes("#token="), link, email);
  }
});

test("an old sign-in must be renewed", async () => {
  const { shop, boss } = await admin();
  shop.db.query(`UPDATE session SET created_at = ${Date.now() - 8 * 24 * 60 * 60 * 1000}`);
  assert.equal((await boss.go("GET", "/api/admin/products")).status, 403);
});

test("the current products can be copied in, changed and published", async () => {
  const asked: string[] = [];
  const real = globalThis.fetch;
  globalThis.fetch = (async (url: string) => { asked.push(url); return Response.json({ success: true }); }) as typeof fetch;
  try {
    const { shop, boss, list } = await admin({ DEPLOY_HOOK: "https://hook.example/1" });
    const build = (path: string, key = KEY) => shop.browser().go("GET", `/api/build/${path}`, undefined, { Authorization: `Bearer ${key}` });
    assert.equal((await build("sheet")).status, 404);
    assert.ok((await boss.go("POST", "/api/admin/import")).body.added >= 1);
    const { products } = await list();
    const [first] = products;

    const cells = { ...first.cells, Name: 'A "new", longer\nname', Price: "41.50" };
    const saved = await boss.go("PUT", `/api/admin/products/${first.code}`, { cells, seen: first.updatedAt });
    assert.equal(saved.status, 200);
    assert.equal((await boss.go("PUT", `/api/admin/products/${first.code}`, { cells, seen: first.updatedAt })).status, 409, "an old copy cannot overwrite a newer one");
    assert.equal((await list()).products[0].code, first.code, "the order stays");
    assert.equal((await list()).changed, true);

    assert.equal((await boss.go("POST", "/api/admin/publish", {})).body.building, true);
    assert.deepEqual(asked, ["https://hook.example/1"]);
    assert.equal((await list()).changed, false);
    assert.equal((await build("sheet", "wrong")).status, 401);
    const published = shop.db.query("SELECT sheet FROM publishes")[0].sheet as string;
    const { products: checked, problems } = readSheet(published);
    assert.deepEqual(problems, []);
    assert.equal(checked[0].name, 'A "new", longer\nname');
    assert.equal(checked[0].priceCents, 4150);
  } finally {
    globalThis.fetch = real;
  }
});

test("mistakes are not published, and drafts can wait", async () => {
  const { boss, list } = await admin();
  await boss.go("POST", "/api/admin/import");
  const put = (code: string, cells: object, seen: string | null = null) => boss.go("PUT", `/api/admin/products/${code}`, { cells, seen });
  assert.equal((await put("Bad Code", {})).status, 400);
  assert.equal((await put("a", { Supplier: "x" })).status, 400);
  assert.equal((await put("half-done", { Name: "Half done", Show: "No" })).status, 200);
  assert.equal((await boss.go("POST", "/api/admin/publish", {})).status, 200);
  const draft = (await list()).products.find((p) => p.code === "half-done")!;
  await put("half-done", { Name: "Half done", Show: "Yes" }, draft.updatedAt);
  const refused = await boss.go("POST", "/api/admin/publish", {});
  assert.equal(refused.status, 400);
  assert.ok(refused.body.problems.some((p: string) => p.startsWith("half-done: Price is empty")));
  await boss.go("DELETE", "/api/admin/products/half-done", {});
  assert.equal((await boss.go("POST", "/api/admin/publish", {})).status, 200);
});

test("a spreadsheet with a mistake changes nothing", async () => {
  const { shop, boss } = await admin();
  const bad = await boss.go("POST", "/api/admin/import", "Code,Name,Cost\nx,X,3");
  assert.equal(bad.status, 400);
  assert.ok(bad.body.problems.length);
  assert.equal(shop.db.query("SELECT * FROM products").length, 0);
});

test("photos are saved and read back exactly", async () => {
  const { shop, boss } = await admin();
  assert.equal((await boss.go("PUT", "/api/admin/photos/../x.jpg", "x")).status, 404);
  assert.equal((await boss.go("PUT", "/api/admin/photos/x.svg", "x")).status, 400);
  assert.equal((await boss.go("PUT", "/api/admin/photos/x.jpg", "x".repeat(1_400_001))).status, 413);
  assert.equal((await boss.go("PUT", "/api/admin/photos/x.jpg", "[1, 2, 3]")).status, 200);
  const read = await shop.browser().go("GET", "/api/build/photos/x.jpg", undefined, { Authorization: `Bearer ${KEY}` });
  assert.deepEqual(read.body, [1, 2, 3]);
  assert.equal(read.headers.get("Content-Type"), "image/jpeg");
});

test("orders can be moved along, and online payments only refunded through the payment company", async () => {
  const { shop, boss } = await admin();
  const { reference } = (await shop.browser().go("POST", "/api/orders", order(newId()))).body.order;
  assert.equal((await boss.go("GET", "/api/admin/orders")).body[0].buyer.note, "Private note");
  assert.equal((await boss.go("PUT", `/api/admin/orders/${reference}`, { status: "sent" })).status, 200);
  assert.equal((await boss.go("PUT", `/api/admin/orders/${reference}`, { status: "unpaid" })).status, 400);
  assert.equal((await boss.go("PUT", `/api/admin/orders/${reference}`, { status: "lost" })).status, 400);
  assert.equal((await boss.go("POST", `/api/admin/orders/${reference}/refund`, {})).status, 503);

  shop.db.query("UPDATE orders SET payment_id = 'pi_1', status = 'paid'");
  Object.assign(shop.env, { STRIPE_SECRET_KEY: "sk_test", STRIPE_WEBHOOK_SECRET: "whsec", TEST_DELIVERY_CENTS: "0" });
  assert.equal((await boss.go("PUT", `/api/admin/orders/${reference}`, { status: "refunded" })).status, 400);
  const real = globalThis.fetch;
  const asked: string[] = [];
  globalThis.fetch = (async (url: string, init: RequestInit) => { asked.push(`${url} ${init.body} ${(init.headers as Record<string, string>)["Idempotency-Key"]}`); return Response.json({ status: "succeeded" }); }) as typeof fetch;
  try {
    assert.equal((await boss.go("POST", `/api/admin/orders/${reference}/refund`, {})).body.status, "refunded");
    assert.equal((await boss.go("POST", `/api/admin/orders/${reference}/refund`, {})).status, 400, "not twice");
    assert.deepEqual(asked, [`https://api.stripe.com/v1/refunds payment_intent=pi_1 refund-${reference}`]);
  } finally {
    globalThis.fetch = real;
  }
});
