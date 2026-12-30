/** Reviews by people who bought the piece here and were sent it. */
import { and, desc, eq } from "drizzle-orm";
import { HIDE_REASONS, readReview, type Review } from "../lib/review.ts";
import type { Database } from "./env.ts";
import { type Person, orderIdFor } from "./orders.ts";
import { reviews } from "./schema.ts";

export async function reviewsOf(db: Database, slug: string): Promise<Review[]> {
  const rows = await db.select().from(reviews).where(and(eq(reviews.slug, slug), eq(reviews.status, "shown"))).orderBy(desc(reviews.id)).limit(100);
  return rows.map(({ id, name, stars, text, reply, createdAt }) => ({ id, name, stars, text, reply, date: createdAt.toISOString() }));
}

/** The pieces in an order that already have a review. */
export async function reviewedIn(db: Database, person: Person, reference: string) {
  const orderId = await orderIdFor(db, person, reference);
  return orderId ? (await db.select({ slug: reviews.slug }).from(reviews).where(eq(reviews.orderId, orderId))).map((r) => r.slug) : [];
}

/** Returns a message if it cannot be saved. */
export async function addReview(db: Database, person: Person, body: Record<string, unknown>): Promise<string | null> {
  const { problem, value } = readReview(body);
  if (problem) return problem;
  const { reference, slug } = body;
  const orderId = typeof reference === "string" && typeof slug === "string" ? await orderIdFor(db, person, reference, slug) : null;
  if (!orderId) return "You can review a piece after we have sent it to you.";
  const saved = await db.insert(reviews).values({ slug: slug as string, orderId, userId: person.id, ...value, createdAt: new Date() }).onConflictDoNothing().returning({ id: reviews.id });
  return saved.length ? null : "You have already reviewed this piece.";
}

export const allReviews = (db: Database) => db.select({ id: reviews.id, slug: reviews.slug, name: reviews.name, stars: reviews.stars, text: reviews.text, reply: reviews.reply, status: reviews.status, reason: reviews.reason, date: reviews.createdAt })
  .from(reviews).orderBy(desc(reviews.id)).limit(300);

/** Returns a message if something is wrong. */
export async function decideReview(db: Database, id: number, given: { status?: unknown; reason?: unknown; reply?: unknown }): Promise<string | null> {
  const { status, reason = "", reply = "" } = given;
  if (status !== "shown" && status !== "hidden") return "Choose to show or hide it.";
  if (status === "hidden" && !(HIDE_REASONS as readonly unknown[]).includes(reason)) return "Choose a reason. A review cannot be hidden for being unhappy.";
  if (typeof reply !== "string" || reply.length > 600) return "The reply can hold up to 600 letters.";
  await db.update(reviews).set({ status, reason: status === "hidden" ? (reason as string) : "", reply: reply.trim() }).where(eq(reviews.id, id));
  return null;
}
