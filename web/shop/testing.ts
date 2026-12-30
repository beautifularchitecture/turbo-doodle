/** A stand-in for Cloudflare in tests: a database in memory, and a list of the emails sent. */
import { readdirSync, readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import type { Piece } from "../stylist/search.ts";
import type { Message, ShopEnv } from "./env.ts";
import { handleShop } from "./handle.ts";

function database() {
  const db = new DatabaseSync(":memory:");
  db.exec("PRAGMA foreign_keys = ON");
  const folder = new URL("../migrations/", import.meta.url);
  for (const file of readdirSync(folder).filter((f) => f.endsWith(".sql")).sort()) db.exec(readFileSync(new URL(file, folder), "utf8"));
  const prepare = (sql: string, values: unknown[] = []) => {
    const rows = () => db.prepare(sql).all(...(values as never[])) as Record<string, unknown>[];
    return {
      bind: (...given: unknown[]) => prepare(sql, given),
      all: async () => ({ results: rows(), success: true, meta: {} }),
      run: async () => ({ results: rows(), success: true, meta: {} }),
      raw: async () => {
        const statement = db.prepare(sql);
        statement.setReturnArrays(true);
        return statement.all(...(values as never[]));
      },
      rows,
    };
  };
  return {
    prepare,
    async batch(statements: { rows: () => unknown[] }[]) {
      db.exec("BEGIN");
      try {
        const done = statements.map((s) => ({ results: s.rows(), success: true, meta: {} }));
        db.exec("COMMIT");
        return done;
      } catch (error) {
        db.exec("ROLLBACK");
        throw error;
      }
    },
    query: (sql: string) => db.prepare(sql).all() as Record<string, unknown>[],
  };
}

export const SITE = "https://shop.example";
const piece = (slug: string, more: Partial<Piece> = {}): Piece =>
  ({ slug, name: slug, path: "bags", colour: [], style: [], occasion: [], feeling: [], priceCents: 3500, stock: "ready", detail: "", description: "", ...more });
export const catalogue = [
  piece("clutch"), piece("kurti", { choices: ["Size S", "Size M"], priceCents: 4900, stock: "pre-order" }),
  piece("gone", { stock: "sold-out" }), piece("sample", { example: true }), piece("unpriced", { priceCents: null }),
];
export const buyer = { name: "Test Person", email: "guest@example.com", phone: "", street: "1 Sample St", suburb: "Parramatta", state: "NSW", postcode: "2150", note: "Private note" };

export function makeShop(settings: Partial<ShopEnv> = {}) {
  const db = database();
  const sent: Message[] = [];
  const env = {
    DB: db as unknown as ShopEnv["DB"], EMAIL: { send: async (message: Message) => void sent.push(message) },
    AUTH_SECRET: "a-secret-used-only-in-tests-0123456789", EMAIL_FROM: "shop@example.com", SHOP_EMAIL: "orders@example.com",
    ORDERS_OPEN: "yes", ALLOW_EXAMPLES: "yes", ...settings,
  } satisfies ShopEnv;

  /** One person's browser: it remembers cookies. */
  function browser() {
    const cookies = new Map<string, string>();
    async function go(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
      const response = await handleShop(new Request(SITE + path, {
        method, body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
        headers: { ...(method !== "GET" && { Origin: SITE, "Content-Type": "application/json" }), Cookie: [...cookies].map(([k, v]) => `${k}=${v}`).join("; "), ...headers },
      }), env, catalogue, () => {});
      for (const cookie of response.headers.getSetCookie()) {
        const [pair] = cookie.split(";");
        const at = pair.indexOf("=");
        if (/max-age=0/i.test(cookie)) cookies.delete(pair.slice(0, at));
        else cookies.set(pair.slice(0, at), pair.slice(at + 1));
      }
      const text = await response.text();
      return { status: response.status, headers: response.headers, body: text.startsWith("{") || text.startsWith("[") ? JSON.parse(text) : null };
    }
    const lastToken = () => sent.at(-1)!.text.match(/#token=(\w+)/)![1];
    async function signIn(email: string, name?: string) {
      await go("POST", "/api/auth/sign-in/magic-link", { email, name });
      return go("GET", `/api/auth/magic-link/verify?token=${lastToken()}`);
    }
    return { go, signIn, lastToken };
  }
  return { db, sent, env, browser };
}

export const order = (requestId: string, lines: unknown = [{ slug: "clutch", option: null, quantity: 2 }], who: object = buyer) => ({ requestId, lines, buyer: who });
export const newId = () => crypto.randomUUID();
