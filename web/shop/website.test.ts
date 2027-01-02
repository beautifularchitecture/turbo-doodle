import assert from "node:assert/strict";
import { test } from "node:test";
import { applySettings, isAbn, problemWith } from "../lib/settings.ts";
import { defaults } from "../lib/site.ts";
import { FIELDS, STARTS } from "../lib/website.ts";
import { makeShop } from "./testing.ts";

const KEY = "a-build-key-used-only-in-tests-012345";
async function open(settings = {}) {
  const shop = makeShop({ ADMIN_EMAILS: "boss@example.com", BUILD_KEY: KEY, ...settings });
  const boss = shop.browser();
  await boss.signIn("boss@example.com");
  const built = async () => {
    const { handleBuild } = await import("./admin.ts");
    const response = await handleBuild(new Request("https://shop.example/api/build/website", { headers: { Authorization: `Bearer ${KEY}` } }), shop.env, "website");
    return response.status === 404 ? null : ((await response.json()) as Record<string, string>);
  };
  const seen = async () => (await boss.go("GET", "/api/admin/website")).body.seen;
  const save = async (values: object) => boss.go("PUT", "/api/admin/website", { values, seen: await seen() });
  return { shop, boss, built, seen, save };
}

test("the starting settings and wording pass their own checks", () => {
  for (const field of FIELDS) assert.equal(problemWith(field, STARTS[field.key]), null, field.key);
  assert.equal(new Set(FIELDS.map((f) => f.key)).size, FIELDS.length);
  assert.deepEqual(applySettings(defaults, {}), defaults);
});

test("legal wording cannot be changed here", () => {
  assert.deepEqual(FIELDS.filter((f) => /return|privacy|refund|terms|safety|skin/i.test(`${f.key} ${f.label}`)), []);
});

test("changes reach the website only after publishing, and an older version can come back", async () => {
  const { shop, boss, built, save } = await open();
  await boss.go("POST", "/api/admin/import", "");
  assert.equal(await built(), null);
  assert.equal((await save({ ...STARTS, "home.title": "  Made to be  kept ", name: "Noor" })).status, 200);
  assert.equal(await built(), null);
  const early = await boss.go("POST", "/api/admin/website/publish", {});
  assert.equal(early.status, 400);
  assert.match(early.body.message, /products once first/);
  shop.env.DB!.prepare("INSERT INTO publishes (sheet, published_at, published_by) VALUES ('x', 0, 'x')").all();
  assert.deepEqual((await boss.go("POST", "/api/admin/website/publish", {})).body, { published: true, building: false });
  assert.deepEqual(await built(), { "home.title": "Made to be  kept", name: "Noor" });
  await save({ name: defaults.name });
  await boss.go("POST", "/api/admin/website/publish", {});
  assert.deepEqual(await built(), {});
  const { versions } = (await boss.go("GET", "/api/admin/website")).body;
  assert.deepEqual(versions.map((v: { changes: number }) => v.changes), [0, 2]);
  assert.equal((await boss.go("POST", "/api/admin/website/restore", { id: versions[1].id })).status, 200);
  const now = (await boss.go("GET", "/api/admin/website")).body;
  assert.equal(now.edits.name, "Noor");
  assert.equal(now.changed, true);
  assert.deepEqual(await built(), {}, "bringing a version back does not publish it");
  assert.equal((await boss.go("POST", "/api/admin/website/restore", { id: 99 })).status, 400);
});

test("mistakes are refused and nothing is saved", async () => {
  const { boss, save } = await open();
  const bad: [string, string][] = [["name", ""], ["name", "x".repeat(41)], ["home.intro", "Fine Indian wear"], ["home.title", "<b>Hi</b>"], ["abn", "12 345 678 901"], ["delivery", "free"], ["giftCards", "5, 5"], ["giftCards", "1"], ["about.steps", "No colon here"], ["names.en", ""], ["logo.small", "other.png"]];
  for (const [key, value] of bad) assert.equal((await save({ [key]: value })).status, 400, `${key}: ${value}`);
  assert.equal((await save({ "help.returns": "No refunds" })).status, 400);
  assert.equal((await save({ "logo.small": "logo-small-0123abcd.png" })).status, 400, "a logo that was never uploaded");
  assert.deepEqual((await boss.go("GET", "/api/admin/website")).body.edits, {});
});

test("two people cannot overwrite each other", async () => {
  const { boss, save } = await open();
  await save({ name: "Noor" });
  const late = await boss.go("PUT", "/api/admin/website", { values: { name: "Mira" }, seen: null });
  assert.equal(late.status, 409);
});

test("the settings become what the shop uses", () => {
  const site = applySettings(defaults, { name: "Noor", delivery: "12.50", giftCards: "$20, 50", "names.hi": "", stylistOpen: "no", abn: "51 824 753 556" });
  assert.deepEqual([site.name, site.deliveryCents, site.giftCardCents, site.stylistOpen, site.abn], ["Noor", 1250, [2000, 5000], false, "51 824 753 556"]);
  assert.ok(!site.names.some((n) => n.lang === "hi"));
  assert.equal(applySettings(defaults, { delivery: "0" }).deliveryCents, 0);
  assert.equal(applySettings({ ...defaults, deliveryCents: 900 }, { delivery: "" }).deliveryCents, null);
  assert.ok(isAbn("51 824 753 556") && !isAbn("51 824 753 557"));
});
