import { site } from "../lib/site.ts";
import { feelings } from "../lib/feelings.ts";
import { type Message, type Model, runAgent, type Tool } from "./agent.ts";
import { describe, type Piece, searchPieces } from "./search.ts";

/** One line of the chat, as the web page sends it. */
export type Line = { from: "visitor" | "stylist"; text: string };
/** `pieces` are product codes. `ai` is false when the words did not come from the model. */
export type Reply = { text: string; pieces: string[]; ai: boolean };

export const MAX_LENGTH = 500;
const MAX_LINES = 8;
const MAX_PIECES = 3;
const MAX_BODY = 20_000;
const PATIENCE = 25_000;

/** Reads what the page sent, or returns null if it is not a chat. */
export function readChat(body: unknown): Line[] | null {
  const lines = (body as { messages?: unknown } | null)?.messages;
  if (!Array.isArray(lines) || !lines.length) return null;
  const chat = lines.slice(-MAX_LINES).map((l): Line | null => {
    if ((l?.from !== "visitor" && l?.from !== "stylist") || typeof l.text !== "string" || !l.text.trim()) return null;
    if (l.from === "visitor" && l.text.length > MAX_LENGTH) return null;
    return { from: l.from, text: l.text.trim().slice(0, 1000) };
  });
  if (chat.some((l) => !l) || chat.at(-1)?.from !== "visitor") return null;
  return chat as Line[];
}

const NOT_CONFIRMED = /hypoallergenic|water ?-?proof|tarnish[- ]?(proof|free)|lead[- ]?free|nickel[- ]?free|(real|pure|solid|genuine) (gold|silver|kundan)|\bluxur|\bauthentic|hand-?made|one of a kind/i;
/** Where goods come from must match their labels, so the model may never state it. */
const ORIGIN = /\bmade in\b|\bimported\b|\blocally (made|sourced)|\bdesigners?\b|\bartisans?\b|\binternational (label|brand)|\baustralian[- ](made|owned|label|brand)|\b(come|comes|sourced|sourcing) from\b/i;
const ASKS_ORIGIN = /\bwhere\b.*\b(made|from|come|produced|sourced?|manufactured)\b|\bmade in\b|\bcountry\b|\bimported\b|\bsuppliers?\b|\bmanufacturers?\b|\bwho (makes|made)\b|\b(is|are|was|were) (it|this|that|these|those|they|your|the)\b.*\b(indian?|australian?|chinese|china|locally|local)\b/i;
const ORIGIN_ANSWER = "I do not have that detail here. The label on each item states where it was made, and you can ask us before you buy.";
/** Replies are in English only, until fluent readers have checked the others. Finds writing such as Hindi, Chinese or Arabic. */
const OTHER_SCRIPT = /(?!\p{Script=Latin})\p{L}{2}/u;
const SAYS_NO = /\b(not|no|cannot|never|unable|without)\b|n[’']t\b/i;

/** Puts the names from lib/site.ts into the instructions. */
export const withNames = (text: string) => text.replaceAll("{STYLIST}", site.stylistName).replaceAll("{SHOP}", site.name);

/** Takes out sentences that break the shop's wording rules, in case the model forgets its instructions. */
export const checkWords = (text: string) =>
  text
    .split(/(?<=[.!?])\s+|\n+/)
    .filter((s) => !/\bindian?s?\b/i.test(s) && (!(NOT_CONFIRMED.test(s) || ORIGIN.test(s)) || SAYS_NO.test(s)))
    .join(" ")
    .trim();

/** Splits a reply into words to show and codes of real pieces. Codes that do not exist are dropped. */
export function readReply(raw: string, pieces: Piece[]) {
  const real = (code: string) => pieces.find((p) => p.slug === code.trim().toLowerCase());
  const named = [...raw.matchAll(/\[\[?([^[\]]+)\]\]?/g)].flatMap((m) => real(m[1])?.slug ?? []);
  const text = checkWords(raw.replace(/\[\[[^[\]]*\]\]/g, "").replace(/\[([^[\]]+)\]/g, (all, code) => (real(code) ? "" : all)).replace(/[*#`]+/g, ""))
    .replace(/\s+([.,;:!?])/g, "$1").replace(/\(\s*\)/g, "").replace(/ {2,}/g, " ");
  // A model can forget the codes, so also look for the names it used.
  const spoken = pieces.filter((p) => text.toLowerCase().includes(p.name.toLowerCase())).map((p) => p.slug);
  return { text, pieces: [...new Set(named.length ? named : spoken)].slice(0, MAX_PIECES) };
}

export const searchTool = (catalogue: Piece[]): Tool => ({
  name: "search_catalogue",
  description: "Finds pieces in the shop. Use it before suggesting anything.",
  input: {
    type: "object",
    properties: {
      words: { type: "string", description: "In English: the type of piece, colour, occasion or material, such as 'red earrings for a wedding'. Leave out anything the customer does not want." },
      feelings: { type: "array", items: { type: "string", enum: feelings.map((f) => f.name) }, description: "One to three tags closest to how the customer wants to look or feel." },
      max_price: { type: "number", description: "The most they want to spend, in Australian dollars. Only if they said so." },
    },
  },
  run: ({ words, feelings: asked, max_price }) => {
    const found = searchPieces(catalogue, {
      words: typeof words === "string" ? words : "",
      feelings: Array.isArray(asked) ? asked.filter((f) => typeof f === "string") : typeof asked === "string" ? [asked] : [],
      maxPrice: Number(max_price) || undefined,
    });
    return found.length ? found.map(describe).join("\n\n") : "Nothing matches. Try other words or feelings, or no price limit.";
  },
});

/** A plain answer from our own search, for when the AI is unavailable. */
export function plainReply(chat: Line[], catalogue: Piece[]): Reply {
  const pieces = searchPieces(catalogue, { words: chat.at(-1)!.text }, MAX_PIECES).map((p) => p.slug);
  return {
    text: pieces.length
      ? "I cannot chat fully right now, but these pieces match what you described."
      : "I cannot chat fully right now. Try a feeling, such as “calm” or “festive”, or a type of piece, such as “earrings”.",
    pieces,
    ai: false,
  };
}

export async function answer(chat: Line[], { model, instructions, catalogue, patience = PATIENCE }: { model: Model; instructions: string; catalogue: Piece[]; patience?: number }): Promise<Reply> {
  // Answered by us, not the model, because a wrong answer would mislead a customer.
  if (ASKS_ORIGIN.test(chat.at(-1)!.text)) return { text: ORIGIN_ANSWER, pieces: [], ai: false };
  const messages: Message[] = [
    { role: "system", text: instructions },
    ...chat.map((l): Message => ({ role: l.from === "visitor" ? "user" : "assistant", text: l.text })),
  ];
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const tooLong = new Promise<never>((_, stop) => { timer = setTimeout(() => stop(new Error("The model took too long.")), patience); });
    const raw = await Promise.race([runAgent({ model, tools: [searchTool(catalogue)], messages }), tooLong]);
    const reply = readReply(raw, catalogue);
    if (OTHER_SCRIPT.test(reply.text)) {
      const text = "I can only reply in English for now." + (reply.pieces.length ? " These pieces may suit what you described." : " Please try asking in English.");
      return { text, pieces: reply.pieces, ai: false };
    }
    if (reply.text) return { ...reply, ai: true };
    console.error("Stylist: the model gave no usable reply.");
  } catch (error) {
    // The reason only, never what the visitor wrote.
    console.error("Stylist: the model failed.", error instanceof Error ? error.message : "");
  } finally {
    clearTimeout(timer);
  }
  return plainReply(chat, catalogue);
}

const send = (data: unknown, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });

/** Answers POST /api/stylist. `allowed` counts messages from one connection. */
export async function handleChat(request: Request, setup: { model: Model; instructions: string; catalogue: Piece[]; allowed: (key: string) => Promise<boolean> }) {
  if (request.method !== "POST") return send({ error: "Send a chat with POST." }, 405);
  // Only our own pages may use the free allowance from a browser.
  if (request.headers.get("origin") !== new URL(request.url).origin) return send({ error: "Not allowed." }, 403);
  if (!(await setup.allowed(request.headers.get("cf-connecting-ip") ?? "unknown"))) {
    return send({ error: "That is a lot of messages at once. Please wait a minute, then try again." }, 429);
  }
  let chat: Line[] | null = null;
  try {
    const body = await request.text();
    if (body.length <= MAX_BODY) chat = readChat(JSON.parse(body));
  } catch {
    // Not JSON: answered below.
  }
  if (!chat) return send({ error: `Please write a message of up to ${MAX_LENGTH} characters.` }, 400);
  return send(await answer(chat, setup));
}
