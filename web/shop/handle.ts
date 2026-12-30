/** Answers /api/ requests about accounts and orders. */
import { eq, lt } from "drizzle-orm";
import { readMessage } from "../lib/message.ts";
import { checkBuyer, checkDetails, isEmail, type Order, readBuyer } from "../lib/order.ts";
import type { Piece } from "../stylist/search.ts";
import { handleAdmin, handleBuild, isAdmin } from "./admin.ts";
import { AUTH_PATHS, makeAuth } from "./auth.ts";
import { customerEmail, messageEmail, shopEmail } from "./email.ts";
import { openDatabase, type ShopEnv, whatIsOpen } from "./env.ts";
import { markPaid, markRefunded, markUnfinished, myOrder, myOrders, priceLines, saveOrder } from "./orders.ts";
import { payments } from "./payment.ts";
import { messages, savedDetails } from "./schema.ts";
import { soldOut } from "./stock.ts";

const MAX_BODY = 20_000;
const YEAR = 365 * 24 * 60 * 60 * 1000;
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
const refuse = (status: number, message: string) => json({ message }, status);
const SLOW_DOWN = "Too many tries. Please wait a minute, then try again.";

export async function handleShop(request: Request, env: ShopEnv, catalogue: Piece[], later: (work: Promise<unknown>) => void): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/|\/$/g, "");
  const { method } = request;
  const open = whatIsOpen(env);
  const status = { google: open.google, email: open.email, orders: open.orders, payment: open.payment, deliveryCents: open.deliveryCents, examples: open.examples, messages: open.messages };

  // The order is already safe. A failed email must not make the customer order again.
  const sendEmails = (order: Order) => {
    for (const message of [customerEmail(env, order), shopEmail(env, order)]) {
      later(env.EMAIL!.send(message).catch((error) => console.error(`Email for order ${order.reference} failed`, error)));
    }
  };

  // From the payment company, not a visitor. Its signature is checked instead of the sender's address.
  if (path === "payment-news") {
    if (method !== "POST" || !env.DB || !env.STRIPE_WEBHOOK_SECRET) return refuse(404, "Not found.");
    const news = await payments.readNews(env, request);
    if (!news) return refuse(400, "Not signed by the payment company.");
    if (news !== "ignore") {
      const db = openDatabase(env);
      if (news.kind === "refunded") await markRefunded(db, news.paymentId);
      else if (news.kind === "unfinished") await markUnfinished(db, news.reference);
      else {
        const order = await markPaid(db, news);
        if (order && open.email) sendEmails(order);
      }
    }
    return json({ received: true });
  }

  // From our own website build, which has its own key.
  if (path.startsWith("build/")) return handleBuild(request, env, path.slice(6));

  // For every visitor, so it does not wait for accounts to open.
  if (path === "stock" && method === "GET") {
    const answer = json(env.DB ? await soldOut(openDatabase(env)) : []);
    answer.headers.set("Cache-Control", "public, max-age=30");
    return answer;
  }

  // Only our own pages may change anything.
  if (method !== "GET" && request.headers.get("Origin") !== url.origin) return refuse(403, "This request did not come from our website.");
  if (!open.accounts) return path === "shop" ? json({ ...status, user: null, admin: false, details: null }) : refuse(503, "Accounts and orders are not open yet.");

  const from = request.headers.get("CF-Connecting-IP") ?? "local";
  const within = async (limit: ShopEnv["SHOP_LIMIT"], key: string) => !limit || (await limit.limit({ key })).success;
  const db = openDatabase(env);
  const auth = makeAuth(env, db, url.origin);

  let body: Record<string, unknown> = {};
  let raw = "";
  // Photos and whole sheets are larger, so admin.ts reads them after checking who is asking.
  if (method !== "GET" && !path.startsWith("admin/")) {
    raw = await request.text();
    if (raw.length > MAX_BODY) return refuse(413, "That is too long.");
    try {
      const read: unknown = raw ? JSON.parse(raw) : {};
      if (typeof read !== "object" || read === null || Array.isArray(read)) throw new Error();
      body = read as Record<string, unknown>;
    } catch {
      return refuse(400, "We could not read that.");
    }
  }

  if (path.startsWith("auth/")) {
    const step = path.slice(5);
    if (!AUTH_PATHS.has(step)) return refuse(404, "Not found.");
    if (step !== "sign-out" && !(await within(env.SHOP_LIMIT, `sign-in ${from}`))) return refuse(429, SLOW_DOWN);
    if (step === "sign-in/magic-link") {
      const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
      if (!isEmail(email)) return refuse(400, "Enter an email like name@example.com.");
      if (!(await within(env.EMAIL_LIMIT, `sign-in ${email}`))) return refuse(429, SLOW_DOWN);
    }
    return auth.handler(new Request(request.url, { method, headers: request.headers, body: method === "GET" ? undefined : raw || "{}" }));
  }

  // Reading the session can renew its cookie, so the cookie is passed on with the answer.
  const { response: session, headers } = await auth.api.getSession({ headers: request.headers, returnHeaders: true });
  const person = session?.user.emailVerified ? { id: session.user.id, email: session.user.email.toLowerCase() } : null;
  const reply = (body: unknown, code = 200) => {
    const answer = json(body, code);
    for (const cookie of headers.getSetCookie()) answer.headers.append("Set-Cookie", cookie);
    return answer;
  };

  if (path === "shop" && method === "GET") {
    const [found] = person ? await db.select().from(savedDetails).where(eq(savedDetails.userId, person.id)) : [];
    const details = found && { name: found.name, phone: found.phone, street: found.street, suburb: found.suburb, state: found.state, postcode: found.postcode };
    return reply({ ...status, user: person && { name: session!.user.name, email: person.email }, admin: isAdmin(env, person), details: details ?? null });
  }

  if (path === "orders" && method === "POST") {
    if (!open.orders) return refuse(503, "Orders are not open yet.");
    if (!(await within(env.SHOP_LIMIT, `order ${from}`))) return refuse(429, SLOW_DOWN);
    const buyer = readBuyer(body.buyer);
    if (person) buyer.email = person.email;
    const [problem] = Object.values(checkBuyer(buyer));
    if (problem) return refuse(400, problem);
    if (typeof body.requestId !== "string" || !/^[\da-f-]{36}$/.test(body.requestId)) return refuse(400, "We could not read that.");
    const lines = priceLines(body.lines, catalogue, open.examples);
    if (typeof lines === "string") return refuse(400, lines);
    if (!(await within(env.EMAIL_LIMIT, `order ${buyer.email}`))) return refuse(429, SLOW_DOWN);
    const pay = open.deliveryCents === null ? null : { deliveryCents: open.deliveryCents };
    const saved = await saveOrder(db, body.requestId, lines, buyer, person, pay);
    if (typeof saved === "string") return refuse(400, saved);
    const { reference } = saved.order;
    if (saved.order.status === "cancelled") return refuse(409, "That payment page has closed. Please try again.");
    // Emails for paid orders go out when the payment company confirms the money.
    if (saved.order.status === "unpaid") {
      try {
        return reply({ order: saved.order, payUrl: await payments.start(env, saved.order, body.requestId, url.origin) });
      } catch (error) {
        console.error(error);
        await markUnfinished(db, reference);
        return refuse(409, "We could not open the payment page. Nothing was charged. Please try again.");
      }
    }
    if (saved.isNew) sendEmails(saved.order);
    return reply({ order: saved.order, payUrl: null });
  }

  if (path === "messages" && method === "POST") {
    if (!open.messages) return refuse(503, "This form is not open yet.");
    const { problems, value } = readMessage(body);
    const [problem] = Object.values(problems);
    if (problem) return refuse(400, problem);
    // People cannot see this box. Programs that fill in every form do.
    if (body.website) return reply({ sent: true });
    if (!(await within(env.EMAIL_LIMIT, `message ${from}`))) return refuse(429, SLOW_DOWN);
    await db.batch([
      db.insert(messages).values({ ...value, createdAt: new Date() }),
      db.delete(messages).where(lt(messages.createdAt, new Date(Date.now() - YEAR))),
    ]);
    if (open.email && env.SHOP_EMAIL) later(env.EMAIL!.send(messageEmail(env, value)).catch((error) => console.error("Email about a message failed", error)));
    return reply({ sent: true });
  }

  if (!person) return refuse(401, "Please sign in.");
  if (path.startsWith("admin/")) return handleAdmin(request, env, db, { ...person, since: session!.session.createdAt }, path.slice(6), reply);
  if (path === "orders" && method === "GET") return reply(await myOrders(db, person));
  if (path.startsWith("orders/") && method === "GET") {
    const order = await myOrder(db, person, path.slice(7));
    return order ? reply(order) : refuse(404, "We could not find this order.");
  }
  if (path === "details" && method === "PUT") {
    const { name, phone, street, suburb, state, postcode } = readBuyer(body);
    const details = { name, phone, street, suburb, state, postcode };
    const [problem] = Object.values(checkDetails(details));
    if (problem) return refuse(400, problem);
    await db.insert(savedDetails).values({ userId: person.id, ...details }).onConflictDoUpdate({ target: savedDetails.userId, set: details });
    return reply({ saved: true });
  }
  if (path === "details" && method === "DELETE") {
    await db.delete(savedDetails).where(eq(savedDetails.userId, person.id));
    return reply({ saved: false });
  }
  return refuse(404, "Not found.");
}
