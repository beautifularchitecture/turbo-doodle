/** Rules for reviews, shared by the pages and the server. */
import { isName } from "./order.ts";

export const REVIEW_STATUSES = ["waiting", "shown", "hidden"] as const;
/** The only reasons to hide a review. Being unhappy is not one: the ACCC says not to remove genuine negative reviews. */
export const HIDE_REASONS = ["Rude or unlawful words", "Someone's private details", "Not about this piece"] as const;
export type Review = { id: number; name: string; stars: number; text: string; reply: string; date: string };

export function readReview(from: Record<string, unknown>) {
  const name = typeof from.name === "string" ? from.name.trim().replace(/\s+/g, " ").slice(0, 40) : "";
  const text = typeof from.text === "string" ? from.text.trim().slice(0, 1000) : "";
  const stars = Number(from.stars);
  const problem = !Number.isInteger(stars) || stars < 1 || stars > 5 ? "Choose 1 to 5 stars."
    : !isName(name) ? "Enter a name to show, such as your first name."
    : !text ? "Write a few words about the piece." : null;
  return { problem, value: { name, text, stars } };
}
