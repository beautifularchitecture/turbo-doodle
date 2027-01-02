// Retakes the pictures in the main README. How to run it: ../../.github/skills/update-screenshots/SKILL.md
// It runs the whole shop in a new, empty folder with made-up people, orders and costs. It never opens the real admin page.
import { spawn, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { site } from "../lib/site.ts";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const sharp = require("sharp");

const LIVE = site.address;
const SITE = "http://localhost:8799";
const folder = fileURLToPath(new URL("../../docs/images/website/", import.meta.url));
const web = fileURLToPath(new URL("..", import.meta.url));
const [tool, ...first] = (process.env.WRANGLER ?? "npx --yes wrangler@4").split(" ");
const store = mkdtempSync(join(tmpdir(), "shop-pictures-"));
const settings = ["-c", "wrangler.local.jsonc", "--persist-to", store];
const environment = { ...process.env, CI: "1", WRANGLER_SEND_METRICS: "false" };
const wait = (ms) => new Promise((done) => setTimeout(done, ms));

if (spawnSync(tool, [...first, "d1", "migrations", "apply", "akriti-local", "--local", ...settings], { cwd: web, env: environment }).status !== 0) throw new Error("The database could not be made.");
const shop = spawn(tool, [...first, "dev", "--port", "8799", ...settings], { cwd: web, env: environment, detached: true });
let log = "";
for (const out of [shop.stdout, shop.stderr]) out.on("data", (text) => (log += text));
const browser = await chromium.launch({ args: ["--lang=en-AU"], env: { ...process.env, LANGUAGE: "en_AU", LANG: "en_AU.UTF-8" } });

const computer = { viewport: { width: 1280, height: 800 }, deviceScaleFactor: 1.5 };
const phone = { viewport: { width: 390, height: 800 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Sydney" }).format(new Date());
const newId = () => crypto.randomUUID();

/** Someone's browser, on a computer or a phone. */
async function person(screen, site = SITE) {
  const context = await browser.newContext({ ...screen, baseURL: site, locale: "en-AU", timezoneId: "Australia/Sydney", extraHTTPHeaders: site === SITE ? { Origin: SITE } : {} });
  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  const send = async (method, path, data) => {
    const answer = await context.request.fetch(path, { method, data });
    if (!answer.ok()) throw new Error(`${method} ${path}: ${answer.status()} ${await answer.text()}`);
    return answer.json();
  };
  return { context, page, send };
}

async function signIn({ context, send }, email, name) {
  await send("POST", "/api/auth/sign-in/magic-link", { email, name });
  for (let i = 0; i < 40; i++) {
    const emails = [...log.matchAll(/(\/\S+\.txt)/g)].map(([, file]) => { try { return readFileSync(file, "utf8"); } catch { return ""; } });
    const token = emails.filter((text) => text.includes(email) || emails.length).at(-1)?.match(/#token=(\w+)/)?.[1];
    if (token) {
      await context.request.get(`/api/auth/magic-link/verify?token=${token}`);
      if ((await send("GET", "/api/shop")).user?.email === email) return;
    }
    await wait(250);
  }
  throw new Error(`${email} could not sign in.`);
}

/** Opens a page if one is given, does something on it, scrolls and takes the picture. */
async function picture(page, name, { path, act, scrollTo, gap = 120 } = {}) {
  if (path) await page.goto(path, { waitUntil: "load" });
  await act?.();
  if (scrollTo) await page.locator(scrollTo).first().evaluate((el, gap) => window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - gap, behavior: "instant" }), gap);
  await page.mouse.move(2, 2);
  await page.waitForLoadState("networkidle").catch(() => {});
  await wait(1500); // Let the lettering, photos and earring settle.
  await sharp(await page.screenshot()).webp({ quality: 80 }).toFile(`${folder}${name}.webp`);
  console.log(`${name}.webp`);
}

try {
  for (let i = 0; i < 120 && !(await fetch(`${SITE}/api/shop`).then((r) => r.ok, () => false)); i++) await wait(500);

  // Made-up data: a shop with a few orders, a message, a review and some costs.
  const owner = await person(computer);
  const customer = await person(computer);
  await signIn(owner, "admin@example.com", "Shop Owner");
  await signIn(customer, "sample@example.com", "Sample Customer");
  await owner.send("POST", "/api/admin/import");
  const festival = await fetch(`${LIVE}/api/festivals`).then((r) => r.json()).then(([f]) => f, () => undefined);
  if (festival) {
    const photo = await fetch(`${LIVE}/api/festivals/${festival.slug}`).then((r) => (r.ok ? r.arrayBuffer() : null), () => null);
    if (photo) await owner.context.request.fetch(`/api/admin/photos/${festival.photo}`, { method: "PUT", data: Buffer.from(photo) });
    const { slug, name, intro, pieces } = festival;
    await owner.send("PUT", `/api/admin/festivals/${slug}`, { name, intro, pieces, photo: photo && festival.photo, photoAlt: festival.photoAlt || name, startsOn: today, endsOn: festival.endsOn > today ? festival.endsOn : today, orderBy: null, on: true });
  }
  const discount = { kind: "percent", value: 10, minCents: 5000, startsOn: null, endsOn: null, maxUses: null, once: true, on: true };
  await owner.send("PUT", "/api/admin/discounts/WELCOME10", discount);
  const ago = (days) => new Date(Date.parse(today) - days * 864e5).toISOString().slice(0, 10);
  const post = (path, body) => owner.send("POST", `/api/admin/${path}`, { id: newId(), day: today, ...body });
  const sold = (days, place, payment, ...lines) => post("money/sale", { day: ago(days), place, payment, lines: lines.map(([slug, quantity, priceCents, option = ""]) => ({ slug, option, quantity, priceCents })) });
  const spent = (days, kind, what, cents, paidBy = "") => post("money/expense", { day: ago(days), kind, what, cents, paidBy });
  for (const [slug, quantity, costCents, days] of [["pearl-drop-earrings", 30, 900, 150], ["gold-tone-jhumkas", 40, 850, 150], ["bead-bracelet", 25, 600, 120]]) await post("money/bought", { day: ago(days), slug, option: slug === "pearl-drop-earrings" ? "Dark red" : "", quantity, costCents, note: "Example" });
  await spent(150, "pieces", "Example supplier bill", 61_000);
  await spent(120, "pieces", "Example bracelets", 15_000);
  await sold(118, "Example spring fair", "Card", ["gold-tone-jhumkas", 9, 2200], ["pearl-drop-earrings", 6, 2800, "Dark red"]);
  await spent(118, "stall", "Example fair table", 6000);
  await sold(80, "Example night market", "Cash", ["gold-tone-jhumkas", 12, 2200], ["bead-bracelet", 7, 1600], ["pearl-drop-earrings", 5, 2800, "Dark red"]);
  await spent(80, "stall", "Example market stall", 8000, "Sample Person");
  await sold(40, "Example stall", "Card", ["gold-tone-jhumkas", 11, 2200], ["bead-bracelet", 4, 1600]);
  await spent(38, "packing", "Example gift boxes", 4850);
  await sold(10, "Example stall", "Card", ["gold-tone-jhumkas", 4, 2200], ["pearl-drop-earrings", 8, 2800, "Dark red"]);
  await post("money/aside", { slug: "bead-bracelet", option: "", quantity: 2, note: "Kept for a customer" });
  const shipment = newId(), needBy = ago(-70);
  await post("plan/save", { id: shipment, name: "Example festival order", type: "made", needBy, sharedCents: 16_000, lines: [["gold-tone-jhumkas", "Gold-tone jhumkas", 40, 650, 2200], ["clutch", "", 12, 1400, 4500]].map(([slug, name, quantity, costCents, priceCents]) => (slug === "clutch" ? { slug: "", option: "", name: "Example clutch", quantity, costCents, priceCents } : { slug, option: "", name, quantity, costCents, priceCents })) });
  await post("plan/ordered", { id: shipment, ordered: true });
  await post("plan/pay", { shipment, cents: 20_000, what: "deposit", paidBy: "" });
  const buyer = { name: "Sample Customer", email: "sample@example.com", phone: "", street: "1 Sample St", suburb: "Parramatta", state: "NSW", postcode: "2150", note: "" };
  const buy = async (...lines) => (await customer.send("POST", "/api/orders", { requestId: newId(), lines: lines.map(([slug, quantity]) => ({ slug, option: slug === "pearl-drop-earrings" ? "Dark red" : null, quantity })), buyer })).order.reference;
  const sent = await buy(["pearl-drop-earrings", 1], ["gold-tone-jhumkas", 2]);
  await buy(["bead-bracelet", 1]);
  await owner.send("PUT", `/api/admin/orders/${sent}`, { status: "sent" });
  await customer.send("PUT", "/api/details", buyer);
  await customer.send("POST", "/api/reviews", { reference: sent, slug: "pearl-drop-earrings", stars: 5, name: "Sample Customer", text: "Example review: light, and comfortable all day." });
  const visitor = await person(computer);
  await visitor.send("POST", "/api/messages", { kind: "group", name: "Sample Group", email: "group@example.com", message: "Example message: could they all match?", event: "Community day", pieces: "12 T-shirts", date: "March 2027", budget: "$300" });

  // Each group has its own browser window, so they can run side by side.
  const { page } = visitor;
  const everyone = async () => {
    await picture(page, "home", { path: "/" });
    await picture(page, "collections", { scrollTo: ".home-collections h2" });
    if (festival) {
      await picture(page, "festival-home", { scrollTo: ".festival-band" });
      await picture(page, "festival", { path: `/festival/?name=${festival.slug}` });
    }
    await picture(page, "shop", { path: "/shop/" });
    await picture(page, "product", { path: "/product/pearl-drop-earrings/" });
    await picture(page, "about", { path: "/about/" });
  };

  const more = async () => {
    const { page } = await person(computer);
    await picture(page, "care", { path: "/care/" });
    await picture(page, "group-orders", { path: "/group-orders/", scrollTo: "main h2", gap: 130 });
    await picture(page, "gift-cards", { path: "/gift-cards/" });
    await picture(page, "help", { path: "/help/", act: () => page.locator("main form").waitFor(), scrollTo: "main form", gap: 160 });
    for (const slug of ["pearl-drop-earrings", "gold-tone-jhumkas"]) {
      await page.goto(`/product/${slug}/`);
      const colour = page.getByText("Dark red", { exact: true });
      if (await colour.count()) await colour.first().click();
      await page.getByRole("button", { name: "Add to cart" }).first().click();
    }
    await picture(page, "cart", { path: "/cart/" });
  };

  // The stylist needs the real AI model, so this one asks the live website.
  const stylist = async () => {
    try {
      const guest = await person(computer, LIVE);
      await picture(guest.page, "stylist", { path: "/shop/", act: async () => {
        await guest.page.locator(".stylist-button").click();
        await guest.page.locator(".stylist-ideas button").first().click();
        await guest.page.locator(".stylist-pieces").waitFor({ timeout: 40_000 });
      } });
    } catch (error) {
      console.log(`stylist.webp was not retaken: ${error.message.split("\n")[0]}`);
    }
  };

  // Someone with an account.
  const account = async () => {
    await picture(customer.page, "account", { path: "/account/" });
    await picture(customer.page, "invoice", { path: `/account/order/?number=${sent}`, scrollTo: ".invoice", gap: 150 });
  };

  // The people who run the shop.
  const running = async () => {
    const admin = owner.page;
    const open = async (tab) => {
      await admin.goto("/admin/", { waitUntil: "networkidle" });
      await admin.locator(".admin-nav").getByRole("button", { name: tab, exact: true }).click();
      await admin.waitForLoadState("networkidle");
  };

  await admin.setViewportSize({ width: 1280, height: 900 });
  const top = { scrollTo: ".admin-nav" };
  const reply = () => admin.getByLabel("Our public reply").fill("Thank you. Enjoy wearing them.");
  await picture(admin, "admin-products", { ...top, act: () => open("Products") });
  await picture(admin, "admin-product", { scrollTo: ".admin-form", gap: 210, act: () => admin.getByRole("button", { name: /Pearl-drop earrings/ }).first().click() });
  await picture(admin, "admin-orders", { ...top, act: async () => { await open("Orders"); await admin.locator(".admin-orders summary").last().click(); } });
  await picture(admin, "admin-messages", { ...top, act: () => open("Messages") });
  await picture(admin, "admin-festivals", { ...top, act: () => open("Festivals") });
  await picture(admin, "admin-reviews", { ...top, act: () => open("Reviews").then(reply) });
  await picture(admin, "admin-offers", { ...top, act: () => open("Offers") });
  await admin.setViewportSize({ width: 1280, height: 1300 }); // Charts and lists need more room.
  for (const tab of ["Overview", "Inventory", "Stocktake", "Shipments", "Sales", "Accounts", "Help"]) {
    await picture(admin, `admin-${tab.toLowerCase()}`, { ...top, act: () => open(tab).then(() => admin.locator(".money h2").first().waitFor()), ...(tab === "Sales" && { scrollTo: ".charts", gap: 260 }) });
  }
  await picture(admin, "admin-prices", { ...top, act: async () => {
    await open("Prices");
    await admin.getByLabel("Supplier’s price each, A$").fill("8");
    await admin.getByLabel("Freight and duty each, A$").fill("2");
  } });

  await admin.setViewportSize({ width: 1280, height: 1100 });
  for (const tab of ["Settings", "Text"]) {
    await picture(admin, `admin-${tab.toLowerCase()}`, { ...top, act: async () => {
      await open(tab);
      await admin.frameLocator(".site-preview iframe").locator("h1").waitFor();
      await admin.waitForTimeout(2500); // The preview's fonts and photos.
    } });
  }

  // The review shows on the product once it is approved.
  await open("Reviews");
  await admin.getByRole("button", { name: "Show it" }).click();
  await admin.getByText("Saved.").waitFor();
  await picture(page, "reviews", { path: "/product/pearl-drop-earrings/", scrollTo: ".reviews" });

  };
  const onPhone = async () => {
    const mobile = await person(phone);
    await picture(mobile.page, "phone", { path: "/" });
    await picture(mobile.page, "phone-shop", { path: "/shop/" });
    await picture(mobile.page, "phone-product", { path: "/product/pearl-drop-earrings/" });
    await mobile.context.addCookies(await owner.context.cookies());
    await picture(mobile.page, "phone-admin", { path: "/admin/", scrollTo: ".money h2", gap: 130, act: () => mobile.page.locator(".flow").waitFor() });
  };

  await Promise.all([everyone().then(more), account().then(stylist), running(), onPhone()]);
} finally {
  await browser.close();
  try { process.kill(-shop.pid); } catch { shop.kill(); }
  await wait(500);
  rmSync(store, { recursive: true, force: true });
}
