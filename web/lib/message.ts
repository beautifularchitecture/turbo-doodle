/** Rules for the contact and group order forms, shared by the page and the server. */
import { isEmail, isName } from "./order.ts";

export const MESSAGE_KINDS = ["question", "group"] as const;
export type MessageKind = (typeof MESSAGE_KINDS)[number];
/** Extra boxes on the group order form. */
export const GROUP_FIELDS = [["event", "Your group and event"], ["pieces", "What you would like, and how many"], ["date", "The date you need it"], ["budget", "Your budget (optional)"]] as const;
export const MAX_TEXT = 2000;

/** Tidies a message. Returns what is wrong, by the name of its box, if it cannot be sent. */
export function readMessage(from: Record<string, unknown>) {
  const text = (key: string, max: number) => (typeof from[key] === "string" ? from[key].trim().slice(0, max) : "");
  const kind = MESSAGE_KINDS.find((k) => k === from.kind) ?? "question";
  const name = text("name", 80).replace(/\s+/g, " ");
  const email = text("email", 120).toLowerCase();
  const problems: Record<string, string> = {};
  if (!isName(name)) problems.name = "Enter your name.";
  if (!isEmail(email)) problems.email = "Enter an email like name@example.com.";
  let message = text("message", MAX_TEXT);
  if (kind === "question" && !message) problems.message = "Write your message.";
  if (kind === "group") {
    const extra = GROUP_FIELDS.map(([key, label]) => [key, label.replace(" (optional)", ""), text(key, 200)]);
    for (const [key, , value] of extra) if (!value && key !== "budget") problems[key] = "Fill this in.";
    message = [...extra.filter(([, , value]) => value).map(([, label, value]) => `${label}: ${value}`), ...(message ? [message] : [])].join("\n");
  }
  return { problems, value: { kind, name, email, message } };
}
