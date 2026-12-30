import { drizzle } from "drizzle-orm/d1";
import { site } from "../lib/site.ts";
import * as schema from "./schema.ts";

type Limit = { limit: (options: { key: string }) => Promise<{ success: boolean }> };
export type Message = { to: string; from: { email: string; name: string }; replyTo?: string; subject: string; text: string; html: string };

/** Settings from wrangler.jsonc and Cloudflare. Any of them can be missing: that part of the shop then stays closed. */
export type ShopEnv = {
  DB?: Parameters<typeof drizzle>[0];
  EMAIL?: { send: (message: Message) => Promise<unknown> };
  AUTH_SECRET?: string;
  GOOGLE_CLIENT_ID?: string;
  GOOGLE_CLIENT_SECRET?: string;
  EMAIL_FROM?: string;
  SHOP_EMAIL?: string;
  ORDERS_OPEN?: string;
  STRIPE_SECRET_KEY?: string;
  STRIPE_WEBHOOK_SECRET?: string;
  /** A stand-in for Stripe. Works only with ALLOW_EXAMPLES. */
  STRIPE_TEST_ADDRESS?: string;
  /** A pretend delivery price in cents. Works only with ALLOW_EXAMPLES. */
  TEST_DELIVERY_CENTS?: string;
  /** For testing on your own computer only. Lets example products be ordered, and skips the ABN check. */
  ALLOW_EXAMPLES?: string;
  /** Who can open the admin page: email addresses with commas between them. A Cloudflare secret, never in this repository. */
  ADMIN_EMAILS?: string;
  /** Lets the website build read the published products. Also set as a build variable. */
  BUILD_KEY?: string;
  /** The Cloudflare address that rebuilds the website after "Publish". */
  DEPLOY_HOOK?: string;
  SHOP_LIMIT?: Limit;
  EMAIL_LIMIT?: Limit;
};

export const openDatabase = (env: ShopEnv) => drizzle(env.DB!, { schema });
export type Database = ReturnType<typeof openDatabase>;

/** What is switched on. */
export function whatIsOpen(env: ShopEnv, abn = site.abn) {
  const accounts = Boolean(env.DB && env.AUTH_SECRET && env.AUTH_SECRET.length >= 32);
  const canEmail = Boolean(env.EMAIL && env.EMAIL_FROM);
  const examples = env.ALLOW_EXAMPLES === "yes";
  const orders = accounts && canEmail && Boolean(env.SHOP_EMAIL) && env.ORDERS_OPEN === "yes" && (examples || !abn.includes("["));
  const deliveryCents = examples && env.TEST_DELIVERY_CENTS ? Number(env.TEST_DELIVERY_CENTS) : site.deliveryCents;
  const payment = orders && deliveryCents !== null && Boolean(env.STRIPE_SECRET_KEY && env.STRIPE_WEBHOOK_SECRET);
  const google = accounts && Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
  return {
    accounts,
    google,
    // Only when someone can open the admin page and read them.
    messages: Boolean(env.ADMIN_EMAILS) && (google || examples) && accounts,
    email: accounts && canEmail,
    orders,
    payment,
    deliveryCents: payment ? deliveryCents : null,
    examples,
  };
}
