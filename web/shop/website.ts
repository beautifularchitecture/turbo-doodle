/** The "Settings" and "Text" parts of the admin page: what the owner changed, and every version that was published. */
import { desc, eq } from "drizzle-orm";
import { problemWith, type Values } from "../lib/settings.ts";
import { FIELDS, STARTS } from "../lib/website.ts";
import type { Database } from "./env.ts";
import { photos, website, websitePublishes } from "./schema.ts";

const draft = async (db: Database) => (await db.select().from(website))[0];
const newest = async (db: Database) => (await db.select().from(websitePublishes).orderBy(desc(websitePublishes.id)).limit(1))[0];
const same = (a: Values, b: Values) => JSON.stringify(Object.entries(a).sort()) === JSON.stringify(Object.entries(b).sort());
export const publishedWebsite = async (db: Database) => (await newest(db))?.edits ?? null;

export async function readWebsite(db: Database, live: boolean) {
  const [now, last] = [await draft(db), await newest(db)];
  const versions = await db.select().from(websitePublishes).orderBy(desc(websitePublishes.id)).limit(20);
  return {
    edits: now?.edits ?? {}, seen: now?.updatedAt.toISOString() ?? null, changed: !same(now?.edits ?? {}, last?.edits ?? {}), live,
    versions: versions.map((v) => ({ id: v.id, at: v.publishedAt, by: v.publishedBy, changes: Object.keys(v.edits).length })),
  };
}

/** Keeps only what differs from the starting values, so a later change to those still reaches the website. */
export async function saveWebsite(db: Database, given: Record<string, unknown>, by: string): Promise<{ status: number; message: string; problems?: string[] } | null> {
  if (typeof given.values !== "object" || given.values === null) return { status: 400, message: "We could not read that. Reload the page and try again." };
  const now = await draft(db);
  if ((now?.updatedAt.toISOString() ?? null) !== (given.seen ?? null)) return { status: 409, message: `${now?.updatedBy ?? "Someone"} changed this after you opened it. Reload the page, then make your change again.` };
  const edits: Values = {}, problems: string[] = [];
  for (const [key, value] of Object.entries(given.values)) {
    const field = FIELDS.find((f) => f.key === key);
    if (!field || typeof value !== "string" || value.length > 5000) return { status: 400, message: "We could not read that. Reload the page and try again." };
    const tidy = value.replace(/\r/g, "").split("\n").map((l) => l.trim()).join("\n").replace(/\n{3,}/g, "\n\n").trim();
    const clean = field.kind === "list" || field.kind === "steps" ? tidy.replace(/\n+/g, "\n") : tidy;
    const problem = problemWith(field, clean);
    if (problem) problems.push(`${field.label}: ${problem}`);
    else if (clean !== STARTS[key]) edits[key] = clean;
  }
  if (problems.length) return { status: 400, message: "Nothing was saved, because something needs fixing.", problems };
  for (const key of ["logo.small", "logo.round"]) if (edits[key] && !(await db.select({ name: photos.name }).from(photos).where(eq(photos.name, edits[key]))).length) return { status: 400, message: "Choose the logo again." };
  await keep(db, edits, by);
  return null;
}
async function keep(db: Database, edits: Values, by: string) {
  const row = { edits, updatedAt: new Date(), updatedBy: by };
  await db.insert(website).values({ id: 1, ...row }).onConflictDoUpdate({ target: website.id, set: row });
}

export async function publishWebsite(db: Database, by: string) {
  await db.insert(websitePublishes).values({ edits: (await draft(db))?.edits ?? {}, publishedAt: new Date(), publishedBy: by });
}
/** Puts an older version back in the form. Customers see it only after "Publish". */
export async function restoreWebsite(db: Database, id: unknown, by: string): Promise<string | null> {
  if (!Number.isInteger(id)) return "We could not find that version.";
  const [old] = await db.select().from(websitePublishes).where(eq(websitePublishes.id, id as number));
  if (!old) return "We could not find that version.";
  await keep(db, old.edits, by);
  return null;
}
