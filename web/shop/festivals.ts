/** A page for one festival, shown between two dates. It changes at once, without "Publish". */
import { eq } from "drizzle-orm";
import { today } from "../lib/order.ts";
import type { Database } from "./env.ts";
import { isDayOrEmpty } from "./offers.ts";
import { festivals } from "./schema.ts";

export const allFestivals = (db: Database) => db.select().from(festivals).orderBy(festivals.startsOn);

/** Switched on, and today is between its dates in Sydney. */
export const showing = async (db: Database) => (await allFestivals(db)).filter((f) => f.on && f.startsOn <= today() && f.endsOn >= today());

/** Returns a message if something is wrong. */
export async function saveFestival(db: Database, slug: string, given: Record<string, unknown>): Promise<string | null> {
  const { name, intro, photo, photoAlt, pieces, startsOn, endsOn, orderBy, on } = given;
  const isText = (text: unknown, max: number): text is string => typeof text === "string" && text.length <= max;
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug) || slug.length > 60) return "The name needs some letters or numbers.";
  if (!isText(name, 60) || !name.trim()) return "Enter the festival's name.";
  if (!isText(intro, 400) || !intro.trim()) return "Write a short introduction, up to 400 letters.";
  if (!startsOn || !endsOn || !isDayOrEmpty(startsOn) || !isDayOrEmpty(endsOn) || startsOn > endsOn) return "Choose the first and last day to show it.";
  if (!isDayOrEmpty(orderBy)) return "Check the last day to order.";
  if (!Array.isArray(pieces) || !pieces.length || pieces.length > 60 || pieces.some((p) => !isText(p, 80))) return "Tick from 1 to 60 pieces.";
  if (photo !== null && (!isText(photo, 100) || !isText(photoAlt, 200) || !photoAlt.trim())) return "Say what the photo shows, for people who cannot see it.";
  const saved = { name: name.trim(), intro: intro.trim(), photo: photo as string | null, photoAlt: photo ? (photoAlt as string).trim() : "", pieces: pieces as string[], startsOn: startsOn as string, endsOn: endsOn as string, orderBy: orderBy as string | null, on: on === true };
  await db.insert(festivals).values({ slug, ...saved }).onConflictDoUpdate({ target: festivals.slug, set: saved });
  return null;
}
export const removeFestival = (db: Database, slug: string) => db.delete(festivals).where(eq(festivals.slug, slug));
