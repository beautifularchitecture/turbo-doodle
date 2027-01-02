/** Answers the admin page, and the website build that reads what it published. */
import { and, desc, eq, max } from "drizzle-orm";
import { sheet as startingSheet } from "../generated/sheet.ts";
import { isDay } from "../lib/money.ts";
import { ORDER_STATUSES, type OrderStatus } from "../lib/order.ts";
import { type Cells, readCells, readQuantity, readSheet, SHEET, toCsv } from "../scripts/sheet.ts";
import { type Database, openDatabase, type ShopEnv, whatIsOpen } from "./env.ts";
import { allOrders, markRefunded, paymentOf, type Person, setStatus } from "./orders.ts";
import { payments } from "./payment.ts";
import { sentEmail } from "./email.ts";
import { allFestivals, removeFestival, saveFestival } from "./festivals.ts";
import { allOffers, cancelGiftCard, giftCardById, giveGiftCard, holdUnusedCard, releaseCard, removeDiscount, replaceCode, saveDiscount } from "./offers.ts";
import { setCount, addBought, addCount, addExpense, addSale, setAside, moneySheet, readMoney, receiptOf, saveReceipt, setRepaid, undo } from "./money.ts";
import { publishedWebsite, publishWebsite, readWebsite, restoreWebsite, saveWebsite } from "./website.ts";
import { arrive, cancel, pay, readPlan, savePlan, saveRules, setOrdered, undoArrival } from "./plan.ts";
import { allReviews, decideReview } from "./reviews.ts";
import { messages, photos, products, publishes, stock } from "./schema.ts";

/** D1 holds at most 2 MB in one row. */
const MAX_ROW = 1_900_000;
const MAX_PHOTO = 1_400_000; // Base64 text is a third longer.
const WEEK = 7 * 24 * 60 * 60 * 1000;
const CODE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const PHOTO_NAME = /^[a-z0-9]+(-[a-z0-9]+)*\.(webp|jpg|png)$/;
const PHOTO_TYPES: Record<string, string> = { webp: "image/webp", jpg: "image/jpeg", png: "image/png" };

export const isAdmin = (env: ShopEnv, person: Pick<Person, "email"> | null) =>
  Boolean(person && (env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase()).filter(Boolean).includes(person.email));

const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const refuse = (status: number, message: string, more: object = {}) => json({ message, ...more }, status);

const everything = (db: Database) => db.select().from(products).orderBy(products.position, products.code);
/** What can be published. Archived pieces stay out. */
const current = async (db: Database) => (await everything(db)).filter((p) => !p.archived);
/** New pieces go to the end. */
const nextPosition = async (db: Database) => (((await db.select({ last: max(products.position) }).from(products))[0]?.last ?? 0) as number) + 1;
const newest = async (db: Database) => (await db.select().from(publishes).orderBy(desc(publishes.id)).limit(1))[0];

/** Keeps known columns with text in them. Returns a message if something is wrong. */
function tidy(given: unknown, code: string): Cells | string {
  if (typeof given !== "object" || given === null || Array.isArray(given)) return "We could not read that.";
  const cells: Cells = {};
  for (const [name, value] of Object.entries(given)) {
    if (!SHEET.columns.includes(name) && !(name.startsWith(SHEET.detail) && name.length > SHEET.detail.length && name.length < 60)) return `"${name}" is not used by the website.`;
    if (typeof value !== "string" || value.length > 5000) return `${name} is too long.`;
    if (value.trim()) cells[name] = value.trim();
  }
  return { ...cells, Code: code };
}

export async function handleAdmin(request: Request, env: ShopEnv, db: Database, person: Person & { since: Date }, path: string, reply: (body: unknown) => Response): Promise<Response> {
  if (!isAdmin(env, person)) return refuse(403, "This page is only for the people who run the shop.");
  if (Date.now() - new Date(person.since).getTime() > WEEK) return refuse(403, "It has been a week since you signed in. Sign out, then sign in again.");
  const { method } = request;
  const [area, encoded = "", action] = path.split("/");
  const name = decodeURIComponent(encoded);
  const by = { updatedAt: new Date(), updatedBy: person.email };
  if (Number(request.headers.get("Content-Length") ?? 0) > 5_000_000) return refuse(413, "That file is too large.");

  const rebuild = async () => {
    if (!env.DEPLOY_HOOK || !env.BUILD_KEY) return reply({ published: true, building: false });
    const started = await fetch(env.DEPLOY_HOOK, { method: "POST", signal: AbortSignal.timeout(15_000) }).then((r) => r.ok, () => false);
    return started ? reply({ published: true, building: true }) : refuse(502, "Your changes are saved, but the website did not start updating. Press Publish again.");
  };

  if (area === "products" && !name && method === "GET") {
    const [rows, last] = [await everything(db), await newest(db)];
    const sheet = toCsv(rows.filter((r) => !r.archived).map((r) => r.cells));
    return reply({
      stock: await db.select().from(stock), products: rows, changed: rows.length > 0 && sheet !== last?.sheet, live: Boolean(env.DEPLOY_HOOK && env.BUILD_KEY),
      published: last ? { at: last.publishedAt, by: last.publishedBy } : null, photos: (await db.select({ name: photos.name }).from(photos)).map((p) => p.name).filter((p) => !p.startsWith("logo-")),
    });
  }

  if (area === "products" && name && method === "PUT") {
    if (!CODE.test(name)) return refuse(400, 'The code needs small letters, numbers and hyphens only, such as "red-jhumkas".');
    const body = (await request.json().catch(() => null)) as { cells?: unknown; seen?: string | null; counts?: unknown } | null;
    const cells = tidy(body?.cells, name);
    if (typeof cells === "string") return refuse(400, cells);
    const [now] = await db.select().from(products).where(eq(products.code, name));
    // Two people editing the same piece must not wipe out each other's work.
    if ((now?.updatedAt.toISOString() ?? null) !== (body?.seen ?? null)) {
      return refuse(409, now ? `${now.updatedBy} changed this piece after you opened it. Reload the page, then make your change again.` : "We could not find this piece. Reload the page.");
    }
    const counts = Array.isArray(body?.counts) ? (body.counts as { option?: unknown; was?: unknown; now?: unknown }[]) : [];
    const before = counts.length ? await db.select().from(stock).where(eq(stock.slug, name)) : [];
    const isCount = (n: unknown) => n === null || (Number.isInteger(n) && (n as number) >= 0 && (n as number) < 100_000);
    for (const { option, was, now: next } of counts) {
      if (typeof option !== "string" || option.length > 100 || !isCount(was) || !isCount(next)) return refuse(400, "The number you have must be a whole number, or empty.");
      // An order can arrive while the form is open.
      if ((before.find((r) => r.option === option)?.left ?? null) !== was) return refuse(409, "Someone bought this piece while you were editing, so the number changed. Reload the page, then try again.");
    }
    for (const { option, now: next } of counts as { option: string; now: number | null }[]) {
      if (next === null) await db.delete(stock).where(and(eq(stock.slug, name), eq(stock.option, option)));
      else await setCount(db, name, option, before.find((r) => r.option === option)?.left ?? null, next, "Changed under Products", person.email);
    }
    await db.insert(products).values({ code: name, cells, position: now?.position ?? (await nextPosition(db)), ...by }).onConflictDoUpdate({ target: products.code, set: { cells, ...by } });
    return reply({ code: name, cells, ...by });
  }

  if (area === "products" && name && method === "DELETE") {
    await db.update(products).set({ archived: true, ...by }).where(eq(products.code, name));
    return reply({ archived: name });
  }
  if (area === "products" && name && action === "restore" && method === "POST") {
    await db.update(products).set({ archived: false, ...by }).where(eq(products.code, name));
    return reply({ restored: name });
  }

  // Adds the pieces in a sheet, and replaces the ones with the same code. An empty body copies in the sheet the website was built from.
  if (area === "import" && method === "POST") {
    const text = (await request.text()) || startingSheet;
    const { problems } = readSheet(text);
    if (problems.length) return refuse(400, "Nothing was added, because the spreadsheet has something to fix.", { problems });
    const rows = readCells(text);
    // The number we have changes with every order, so it is kept apart. An empty cell leaves it alone.
    const counts = rows.flatMap((row) => {
      const found = readQuantity(row.Quantity, row.Choices);
      return typeof found === "string" ? [] : found.map(([option, left]) => ({ slug: row.Code, option, left }));
    });
    for (const row of rows) delete row.Quantity;
    const first = await nextPosition(db);
    const saves = rows.map((cells, i) => db.insert(products).values({ code: cells.Code, cells, position: first + i, ...by }).onConflictDoUpdate({ target: products.code, set: { cells, archived: false, ...by } }));
    if (saves.length) await db.batch(saves as [(typeof saves)[0], ...typeof saves]);
    const had = counts.length ? await db.select().from(stock) : [];
    for (const c of counts) {
      const was = had.find((r) => r.slug === c.slug && r.option === c.option)?.left ?? null;
      if (was !== c.left) await setCount(db, c.slug, c.option, was, c.left, "Changed by a spreadsheet", person.email);
    }
    return reply({ added: rows.length });
  }

  if (area === "export" && method === "GET") {
    return new Response(`\ufeff${toCsv((await current(db)).map((r) => r.cells))}`, {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="products.csv"', "Cache-Control": "no-store" },
    });
  }

  if (area === "publish" && method === "POST") {
    const sheet = toCsv((await current(db)).map((r) => r.cells));
    const { problems } = readSheet(sheet);
    if (problems.length) return refuse(400, "Nothing was published, because something needs fixing.", { problems: problems.map((p) => p.replace(/^Row \d+ \((.+?)\)/, "$1")) });
    if (new TextEncoder().encode(sheet).length > MAX_ROW) return refuse(400, "The shop has outgrown this way of publishing. Ask for it to be changed.");
    await db.insert(publishes).values({ sheet, publishedAt: new Date(), publishedBy: person.email });
    return rebuild();
  }

  if (area === "photos" && name && method === "PUT") {
    if (!PHOTO_NAME.test(name)) return refuse(400, "That photo name cannot be used.");
    const file = Buffer.from(await request.arrayBuffer());
    if (!file.length || file.length > MAX_PHOTO) return refuse(413, "That photo is too large.");
    const photo = { type: PHOTO_TYPES[name.split(".")[1]], data: file.toString("base64"), addedAt: new Date(), addedBy: person.email };
    await db.insert(photos).values({ name, ...photo }).onConflictDoUpdate({ target: photos.name, set: photo });
    return reply({ name });
  }
  if (area === "photos" && name && method === "GET") return onePhoto(db, name);

  if (area === "orders" && !name && method === "GET") return reply(await allOrders(db));
  if (area === "orders" && name && action === "refund" && method === "POST") {
    if (!whatIsOpen(env).payment) return refuse(503, "Online payment is not set up.");
    const paymentId = await paymentOf(db, name);
    if (!paymentId) return refuse(400, "There is no online payment to refund.");
    await payments.refund(env, paymentId, `refund-${name}`);
    await markRefunded(db, paymentId);
    return reply({ status: "refunded" });
  }
  if (area === "orders" && name && method === "PUT") {
    const { status, tracking = "" } = (await request.json().catch(() => ({}))) as { status?: OrderStatus; tracking?: string };
    if (!status || !ORDER_STATUSES.includes(status)) return refuse(400, "Choose a status.");
    if (typeof tracking !== "string" || !/^[\w .,:/&?=#+-]{0,120}$/.test(tracking)) return refuse(400, "The tracking number can hold up to 120 letters and numbers.");
    const done = await setStatus(db, name, status, tracking.trim() || null);
    if (typeof done === "string") return refuse(400, done);
    if (!done.sent) return reply({ status });
    const emailed = whatIsOpen(env).email && (await env.EMAIL!.send(sentEmail(env, done.sent)).then(() => true, (error) => (console.error(error), false)));
    return reply({ status, emailed, tracking: done.sent.tracking });
  }
  if (area === "messages" && !name && method === "GET") return reply(await db.select().from(messages).orderBy(messages.done, desc(messages.id)).limit(200));
  if (area === "messages" && /^\d+$/.test(name) && method === "PUT") {
    const { done } = (await request.json().catch(() => ({}))) as { done?: unknown };
    await db.update(messages).set({ done: done === true }).where(eq(messages.id, Number(name)));
    return reply({ done: done === true });
  }
  if (area === "messages" && /^\d+$/.test(name) && method === "DELETE") {
    await db.delete(messages).where(eq(messages.id, Number(name)));
    return reply({ deleted: true });
  }
  if (area === "receipts" && name && method === "PUT") {
    const file = Buffer.from(await request.arrayBuffer());
    if (!file.length || file.length > MAX_PHOTO || file[0] !== 0xff || file[1] !== 0xd8) return refuse(400, "That photo could not be used.");
    const problem = await saveReceipt(db, name, file.toString("base64"));
    return problem ? refuse(400, problem) : reply({ saved: true });
  }
  if (area === "receipts" && name && method === "GET") {
    const receipt = await receiptOf(db, name);
    return receipt ? sendPhoto(receipt) : refuse(404, "Not found.");
  }
  if (area === "money" && method === "GET") {
    const { searchParams } = new URL(request.url);
    const [from, to] = [searchParams.get("from"), searchParams.get("to")];
    if (!isDay(from) || !isDay(to) || from > to) return refuse(400, "Choose a first and last day.");
    if (!name) return reply(await readMoney(db, from, to));
    const sheet = await moneySheet(db, name, from, to);
    return sheet === null ? refuse(404, "Not found.") : new Response(sheet, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${name}-${from}-to-${to}.csv"`, "Cache-Control": "no-store" } });
  }
  // The rest take small JSON.
  const given = async () => {
    const read: unknown = await request.json().catch(() => null);
    return (typeof read === "object" && read !== null && !Array.isArray(read) ? read : {}) as Record<string, unknown>;
  };
  const answer = (problem: string | null) => (problem ? refuse(400, problem) : reply({ saved: true }));
  if (area === "money" && method === "POST") {
    if (name === "bought") return answer(await addBought(db, await given(), person.email));
    if (name === "count") return answer(await addCount(db, await given(), person.email));
    if (name === "aside") return answer(await setAside(db, await given(), person.email));
    if (name === "sale") return answer(await addSale(db, await given(), person.email));
    if (name === "expense") return answer(await addExpense(db, await given(), person.email));
    if (name === "repaid") return answer(await setRepaid(db, await given()));
    if (name === "undo") return answer(await undo(db, await given()));
  }
  if (area === "website" && !name && method === "GET") return reply(await readWebsite(db, Boolean(env.DEPLOY_HOOK && env.BUILD_KEY)));
  if (area === "website" && !name && method === "PUT") {
    const problem = await saveWebsite(db, await given(), person.email);
    return problem ? refuse(problem.status, problem.message, problem.problems && { problems: problem.problems }) : reply({ saved: true });
  }
  if (area === "website" && name === "publish" && method === "POST") {
    // The build reads the products from the same place, and stops if there are none.
    if (env.BUILD_KEY && !(await newest(db))) return refuse(400, "Publish your products once first, under “Products”. Then publish this.");
    await publishWebsite(db, person.email);
    return rebuild();
  }
  if (area === "website" && name === "restore" && method === "POST") return answer(await restoreWebsite(db, (await given()).id, person.email));
  if (area === "plan" && !name && method === "GET") return reply(await readPlan(db));
  if (area === "plan" && method === "POST") {
    if (name === "save") return answer(await savePlan(db, await given(), person.email));
    if (name === "ordered") return answer(await setOrdered(db, await given()));
    if (name === "pay") return answer(await pay(db, await given(), person.email));
    if (name === "arrive") return answer(await arrive(db, await given(), person.email));
    if (name === "undo-arrival") return answer(await undoArrival(db, await given()));
    if (name === "cancel") return answer(await cancel(db, await given()));
    if (name === "rules") return answer(await saveRules(db, await given()));
  }
  if (area === "festivals" && !name && method === "GET") return reply(await allFestivals(db));
  if (area === "festivals" && name && method === "PUT") return answer(await saveFestival(db, name, await given()));
  if (area === "festivals" && name && method === "DELETE") return removeFestival(db, name).then(() => reply({ deleted: true }));
  if (area === "reviews" && !name && method === "GET") return reply(await allReviews(db));
  if (area === "reviews" && /^\d+$/.test(name) && method === "PUT") return answer(await decideReview(db, Number(name), await given()));
  if (area === "offers" && !name && method === "GET") return reply(await allOffers(db));
  if (area === "discounts" && name && method === "PUT") return answer(await saveDiscount(db, name, await given()));
  if (area === "discounts" && name && method === "DELETE") return removeDiscount(db, name).then(() => reply({ deleted: true }));
  if (area === "gift-cards" && !name && method === "POST") {
    const made = await giveGiftCard(db, await given());
    return typeof made === "string" ? refuse(400, made) : reply(made);
  }
  if (area === "gift-cards" && name && method === "POST") {
    const card = await giftCardById(db, name);
    if (!card) return refuse(404, "This card is not in use.");
    if (action === "new-code") return reply(await replaceCode(db, name));
    if (action === "cancel") return cancelGiftCard(db, name).then(() => reply({ cancelled: true }));
    if (action === "refund") {
      if (!card.paymentId || !whatIsOpen(env).payment) return refuse(400, "This card was not paid for online.");
      const held = await holdUnusedCard(db, name);
      if (!held) return refuse(400, "Some of this card has been spent, so it cannot be refunded here.");
      try {
        await payments.refund(env, card.paymentId, `refund-${name}`);
      } catch (error) {
        await releaseCard(db, held);
        throw error;
      }
      await cancelGiftCard(db, name);
      return reply({ cancelled: true });
    }
  }
  return refuse(404, "Not found.");
}

async function onePhoto(db: Database, name: string) {
  const [photo] = await db.select().from(photos).where(eq(photos.name, name));
  return photo ? sendPhoto(photo) : refuse(404, "Not found.");
}
export function sendPhoto(photo: { type: string; data: string }) {
  return new Response(Buffer.from(photo.data, "base64"), { headers: { "Content-Type": photo.type, "X-Content-Type-Options": "nosniff", "Cache-Control": "private, max-age=60" } });
}

/** Compares without giving away, through timing, how much of the key was right. */
async function sameKey(given: string, key: string) {
  const digest = async (text: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  const [a, b] = [await digest(given), await digest(key)];
  return a.reduce((different, byte, i) => different | (byte ^ b[i]), 0) === 0;
}

export async function handleBuild(request: Request, env: ShopEnv, path: string): Promise<Response> {
  if (!env.DB || !env.BUILD_KEY || env.BUILD_KEY.length < 32 || request.method !== "GET") return refuse(404, "Not found.");
  if (!(await sameKey(request.headers.get("Authorization") ?? "", `Bearer ${env.BUILD_KEY}`))) return refuse(401, "Wrong key.");
  const db = openDatabase(env);
  if (path === "sheet") {
    const last = await newest(db);
    return last ? new Response(last.sheet, { headers: { "Content-Type": "text/csv; charset=utf-8", "Cache-Control": "no-store" } }) : refuse(404, "Nothing is published yet.");
  }
  if (path === "website") {
    const edits = await publishedWebsite(db);
    return edits ? json(edits) : refuse(404, "Nothing is published yet.");
  }
  if (path === "photos") return json((await db.select({ name: photos.name }).from(photos)).map((p) => p.name));
  if (path.startsWith("photos/")) return onePhoto(db, decodeURIComponent(path.slice(7)));
  return refuse(404, "Not found.");
}
