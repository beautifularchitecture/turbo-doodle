/**
 * The only file that knows about Stripe. To use another payment company, write the same functions for it
 * and change the last line. Card details are typed on the company's own page and never reach us.
 */
import type { Order } from "../lib/order.ts";
import type { ShopEnv } from "./env.ts";

export type PaymentNews = { kind: "paid"; reference: string; paymentId: string; cents: number } | { kind: "refunded"; paymentId: string } | { kind: "unfinished"; reference: string };
export type PaymentCompany = {
  /** Returns the address of the page where the customer pays. `key` is the same when the same order is tried again. */
  start: (env: ShopEnv, order: Order, key: string, origin: string) => Promise<string>;
  /** Gives back all the money for a payment. `key` stops a double refund. */
  refund: (env: ShopEnv, paymentId: string, key: string) => Promise<void>;
  /** Reads a message sent to /api/payment-news. Null means it is not really from the company. "ignore" means it does not matter to us. */
  readNews: (env: ShopEnv, request: Request) => Promise<PaymentNews | "ignore" | null>;
};

const STRIPE = "https://api.stripe.com";
const FIVE_MINUTES = 300;

/** Whether Stripe signed this message, and did so recently. See https://docs.stripe.com/webhooks#verify-manually */
export async function signedByStripe(raw: string, header: string, secret: string, now = Date.now() / 1000) {
  const parts = header.split(",").map((part) => part.trim().split("=", 2));
  const time = parts.find(([name]) => name === "t")?.[1] ?? "";
  if (!/^\d+$/.test(time) || Math.abs(now - Number(time)) > FIVE_MINUTES) return false;
  const text = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", text.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["verify"]);
  for (const [name, value = ""] of parts) {
    if (name !== "v1" || !/^[\da-f]{64}$/.test(value)) continue;
    const signature = Uint8Array.from(value.match(/../g)!, (pair) => parseInt(pair, 16));
    if (await crypto.subtle.verify("HMAC", key, signature, text.encode(`${time}.${raw}`))) return true;
  }
  return false;
}

async function ask(env: ShopEnv, path: string, form: URLSearchParams, key: string) {
  const base = env.ALLOW_EXAMPLES === "yes" && env.STRIPE_TEST_ADDRESS ? env.STRIPE_TEST_ADDRESS : STRIPE;
  const response = await fetch(`${base}/v1/${path}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env.STRIPE_SECRET_KEY}`, "Content-Type": "application/x-www-form-urlencoded", "Idempotency-Key": key },
    body: form.toString(),
    signal: AbortSignal.timeout(15_000),
  });
  const result = (await response.json()) as { url?: string; status?: string; error?: { type?: string; code?: string } };
  if (!response.ok) throw new Error(`Stripe refused ${path}: ${response.status} ${result.error?.type ?? ""} ${result.error?.code ?? ""}`);
  return result;
}

const stripe: PaymentCompany = {
  async start(env, order, key, origin) {
    const form = new URLSearchParams({
      mode: "payment",
      client_reference_id: order.reference,
      customer_email: order.buyer.email,
      "payment_intent_data[description]": `Order ${order.reference}`,
      success_url: `${origin}/order-paid/?number=${order.reference}`,
      cancel_url: `${origin}/cart/`,
      // An hour to pay, then the pieces go back on sale. Counted from the order, because a repeat with the same key must be identical.
      expires_at: String(Math.floor(new Date(order.date).getTime() / 1000) + 3600),
    });
    const items = [
      ...order.lines.map((l) => ({ name: l.option ? `${l.name}, ${l.option}` : l.name, cents: l.priceCents, quantity: l.quantity })),
      ...(order.deliveryCents ? [{ name: "Delivery", cents: order.deliveryCents, quantity: 1 }] : []),
    ];
    items.forEach((item, i) => {
      form.set(`line_items[${i}][quantity]`, String(item.quantity));
      form.set(`line_items[${i}][price_data][currency]`, "aud");
      form.set(`line_items[${i}][price_data][unit_amount]`, String(item.cents));
      form.set(`line_items[${i}][price_data][product_data][name]`, item.name);
    });
    const { url } = await ask(env, "checkout/sessions", form, key);
    if (!url) throw new Error(`Stripe gave no payment page for order ${order.reference}`);
    return url;
  },

  async refund(env, paymentId, key) {
    const { status } = await ask(env, "refunds", new URLSearchParams({ payment_intent: paymentId }), key);
    if (status === "failed" || status === "canceled") throw new Error(`Stripe could not refund ${paymentId}`);
  },

  async readNews(env, request) {
    const raw = await request.text();
    if (!(await signedByStripe(raw, request.headers.get("Stripe-Signature") ?? "", env.STRIPE_WEBHOOK_SECRET!))) return null;
    const { type, data } = JSON.parse(raw) as { type: string; data: { object: Record<string, unknown> } };
    const about = data.object;
    if (type === "checkout.session.completed" || type === "checkout.session.async_payment_succeeded") {
      if (about.payment_status !== "paid" || about.currency !== "aud") return "ignore";
      return { kind: "paid", reference: String(about.client_reference_id), paymentId: String(about.payment_intent), cents: Number(about.amount_total) };
    }
    if (type === "checkout.session.expired") return { kind: "unfinished", reference: String(about.client_reference_id) };
    // `refunded` is true only when all of the money has gone back.
    if (type === "charge.refunded" && about.refunded === true) return { kind: "refunded", paymentId: String(about.payment_intent) };
    return "ignore";
  },
};

export const payments: PaymentCompany = stripe;
