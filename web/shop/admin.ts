/** Answers the admin page, and the website build that reads what it published. */
import { desc, eq, max } from "drizzle-orm";
import { sheet as startingSheet } from "../generated/sheet.ts";
import { ORDER_STATUSES, type OrderStatus } from "../lib/order.ts";
import { type Cells, readCells, readSheet, SHEET, toCsv } from "../scripts/sheet.ts";
import { type Database, openDatabase, type ShopEnv, whatIsOpen } from "./env.ts";
import { allOrders, markRefunded, paymentOf, type Person, setStatus } from "./orders.ts";
import { payments } from "./payment.ts";
import { photos, products, publishes } from "./schema.ts";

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

  if (area === "products" && !name && method === "GET") {
    const [rows, last] = [await everything(db), await newest(db)];
    const sheet = toCsv(rows.map((r) => r.cells));
    return reply({
      products: rows, changed: rows.length > 0 && sheet !== last?.sheet, live: Boolean(env.DEPLOY_HOOK && env.BUILD_KEY),
      published: last ? { at: last.publishedAt, by: last.publishedBy } : null, photos: (await db.select({ name: photos.name }).from(photos)).map((p) => p.name),
    });
  }

  if (area === "products" && name && method === "PUT") {
    if (!CODE.test(name)) return refuse(400, 'The code needs small letters, numbers and hyphens only, such as "red-jhumkas".');
    const body = (await request.json().catch(() => null)) as { cells?: unknown; seen?: string | null } | null;
    const cells = tidy(body?.cells, name);
    if (typeof cells === "string") return refuse(400, cells);
    const [now] = await db.select().from(products).where(eq(products.code, name));
    // Two people editing the same piece must not wipe out each other's work.
    if ((now?.updatedAt.toISOString() ?? null) !== (body?.seen ?? null)) {
      return refuse(409, now ? `${now.updatedBy} changed this piece after you opened it. Reload the page, then make your change again.` : "This piece was deleted after you opened it.");
    }
    await db.insert(products).values({ code: name, cells, position: now?.position ?? (await nextPosition(db)), ...by }).onConflictDoUpdate({ target: products.code, set: { cells, ...by } });
    return reply({ code: name, cells, ...by });
  }

  if (area === "products" && name && method === "DELETE") {
    await db.delete(products).where(eq(products.code, name));
    return reply({ deleted: name });
  }

  // Adds the pieces in a sheet, and replaces the ones with the same code. An empty body copies in the sheet the website was built from.
  if (area === "import" && method === "POST") {
    const text = (await request.text()) || startingSheet;
    const { problems } = readSheet(text);
    if (problems.length) return refuse(400, "Nothing was added, because the spreadsheet has something to fix.", { problems });
    const rows = readCells(text);
    const first = await nextPosition(db);
    const saves = rows.map((cells, i) => db.insert(products).values({ code: cells.Code, cells, position: first + i, ...by }).onConflictDoUpdate({ target: products.code, set: { cells, ...by } }));
    if (saves.length) await db.batch(saves as [(typeof saves)[0], ...typeof saves]);
    return reply({ added: rows.length });
  }

  if (area === "export" && method === "GET") {
    return new Response(`\ufeff${toCsv((await everything(db)).map((r) => r.cells))}`, {
      headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": 'attachment; filename="products.csv"', "Cache-Control": "no-store" },
    });
  }

  if (area === "publish" && method === "POST") {
    const sheet = toCsv((await everything(db)).map((r) => r.cells));
    const { problems } = readSheet(sheet);
    if (problems.length) return refuse(400, "Nothing was published, because something needs fixing.", { problems: problems.map((p) => p.replace(/^Row \d+ \((.+?)\)/, "$1")) });
    if (new TextEncoder().encode(sheet).length > MAX_ROW) return refuse(400, "The shop has outgrown this way of publishing. Ask for it to be changed.");
    await db.insert(publishes).values({ sheet, publishedAt: new Date(), publishedBy: person.email });
    if (!env.DEPLOY_HOOK) return reply({ published: true, building: false });
    const started = await fetch(env.DEPLOY_HOOK, { method: "POST", signal: AbortSignal.timeout(15_000) }).then((r) => r.ok, () => false);
    return started ? reply({ published: true, building: true }) : refuse(502, "Your changes are saved, but the website did not start updating. Press Publish again.");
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
    const { status } = (await request.json().catch(() => ({}))) as { status?: OrderStatus };
    if (!status || !ORDER_STATUSES.includes(status)) return refuse(400, "Choose a status.");
    const problem = await setStatus(db, name, status);
    return problem ? refuse(400, problem) : reply({ status });
  }
  return refuse(404, "Not found.");
}

async function onePhoto(db: Database, name: string) {
  const [photo] = await db.select().from(photos).where(eq(photos.name, name));
  if (!photo) return refuse(404, "Not found.");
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
  if (path === "photos") return json((await db.select({ name: photos.name }).from(photos)).map((p) => p.name));
  if (path.startsWith("photos/")) return onePhoto(db, decodeURIComponent(path.slice(7)));
  return refuse(404, "Not found.");
}
