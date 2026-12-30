/** Answers /api/ requests about accounts and orders. */
import { eq, lt } from "drizzle-orm";
import { readMessage } from "../lib/message.ts";
import { checkBuyer, checkDetails, dueCents, isEmail, type Order, readBuyer } from "../lib/order.ts";
import type { Piece } from "../stylist/search.ts";
import { handleAdmin, handleBuild, isAdmin, sendPhoto } from "./admin.ts";
import { AUTH_PATHS, makeAuth } from "./auth.ts";
import { customerEmail, giftCardEmail, messageEmail, reviewEmail, shopEmail } from "./email.ts";
import { openDatabase, type ShopEnv, whatIsOpen } from "./env.ts";
import { showing } from "./festivals.ts";
import { giftCardPaid, giftCardRefunded, giftCardUnfinished, readCodes, startGiftCard } from "./offers.ts";
import { markPaid, markRefunded, markUnfinished, myOrder, myOrders, priceLines, saveOrder } from "./orders.ts";
import { payments, type Sale } from "./payment.ts";
import { addReview, reviewedIn, reviewsOf } from "./reviews.ts";
import { messages, photos, savedDetails } from "./schema.ts";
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
      if (news.kind === "refunded") {
        await markRefunded(db, news.paymentId);
        await giftCardRefunded(db, news.paymentId);
      } else if (news.reference.startsWith("GIFT-")) {
        if (news.kind === "unfinished") await giftCardUnfinished(db, news.reference);
        else {
          const bought = await giftCardPaid(db, news);
          // If this fails, the admin page can make a new code for the card.
          if (bought) later(env.EMAIL!.send(giftCardEmail(env, bought.card, bought.code)).catch((error) => console.error(`Email for ${bought.card.id} failed`, error)));
        }
      } else if (news.kind === "unfinished") await markUnfinished(db, news.reference);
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
  const forEveryone = (answer: Response) => {
    answer.headers.set("Cache-Control", "public, max-age=30");
    return answer;
  };
  if (path === "stock" && method === "GET") return forEveryone(json(env.DB ? await soldOut(openDatabase(env)) : []));
  if (path === "reviews" && method === "GET") return json(env.DB ? await reviewsOf(openDatabase(env), url.searchParams.get("piece") ?? "") : []);
  if (path === "festivals" && method === "GET") return json((env.DB ? await showing(openDatabase(env)) : []).map(({ slug, name, intro, photo, photoAlt, pieces, endsOn, orderBy }) => ({ slug, name, intro, photo, photoAlt, pieces, endsOn, orderBy })));
  if (path.startsWith("festivals/") && method === "GET" && env.DB) {
    const db = openDatabase(env);
    const festival = (await showing(db)).find((f) => f.slug === path.slice(10));
    const [photo] = festival?.photo ? await db.select().from(photos).where(eq(photos.name, festival.photo)) : [];
    return photo ? forEveryone(sendPhoto(photo)) : refuse(404, "Not found.");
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

  // What codes are worth, before ordering. The order works it out again.
  if (path === "codes" && method === "POST") {
    if (!open.orders) return refuse(503, "Orders are not open yet.");
    if (!(await within(env.SHOP_LIMIT, `code ${from}`))) return refuse(429, SLOW_DOWN);
    const lines = priceLines(body.lines, catalogue, open.examples);
    if (typeof lines === "string") return refuse(400, lines);
    const offer = await readCodes(db, body.codes, lines, open.deliveryCents, person?.email);
    return typeof offer === "string" ? refuse(400, offer) : reply({ discountCents: offer.discountCents, giftCents: offer.giftCents });
  }

  if (path === "gift-cards" && method === "POST") {
    if (!open.payment) return refuse(503, "Gift cards are not on sale yet.");
    if (!(await within(env.EMAIL_LIMIT, `gift ${from}`))) return refuse(429, SLOW_DOWN);
    const card = await startGiftCard(db, person ? { ...body, email: person.email } : body);
    if (typeof card === "string") return refuse(400, card);
    try {
      return reply({ payUrl: await payments.start(env, { reference: card.id, date: card.createdAt.toISOString(), email: card.email, items: [{ name: "Gift card", cents: card.startCents, quantity: 1 }], donePage: "/gift-cards/?paid=yes", backPage: "/gift-cards/" }, card.requestId, url.origin) });
    } catch (error) {
      console.error(error);
      await giftCardUnfinished(db, card.id);
      return refuse(409, "We could not open the payment page. Nothing was charged. Please try again.");
    }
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
    const saved = await saveOrder(db, body.requestId, lines, buyer, person, pay, body.codes);
    if (typeof saved === "string") return refuse(400, saved);
    const { reference } = saved.order;
    if (saved.order.status === "cancelled") return refuse(409, "That payment page has closed. Please try again.");
    // Emails for paid orders go out when the payment company confirms the money.
    if (saved.order.status === "unpaid") {
      try {
        return reply({ order: saved.order, payUrl: await payments.start(env, saleOf(saved.order), body.requestId, url.origin) });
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
    return order ? reply({ ...order, reviewed: await reviewedIn(db, person, order.reference) }) : refuse(404, "We could not find this order.");
  }
  if (path === "reviews" && method === "POST") {
    if (!(await within(env.SHOP_LIMIT, `review ${from}`))) return refuse(429, SLOW_DOWN);
    const problem = await addReview(db, person, body);
    if (problem) return refuse(400, problem);
    const piece = catalogue.find((p) => p.slug === body.slug)?.name ?? "a piece";
    if (open.email && env.SHOP_EMAIL) later(env.EMAIL!.send(reviewEmail(env, piece)).catch((error) => console.error("Email about a review failed", error)));
    return reply({ saved: true });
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

/** What the payment page lists. It has no minus lines, so an order with a discount or gift card is one line with what is left to pay. */
function saleOf(order: Order): Sale {
  const items = order.discountCents || order.giftCents
    ? [{ name: `Order ${order.reference}, after your ${[order.discountCents && "discount", order.giftCents && "gift card"].filter(Boolean).join(" and ")}`, cents: dueCents(order), quantity: 1 }]
    : [...order.lines.map((l) => ({ name: l.option ? `${l.name}, ${l.option}` : l.name, cents: l.priceCents, quantity: l.quantity })), ...(order.deliveryCents ? [{ name: "Delivery", cents: order.deliveryCents, quantity: 1 }] : [])];
  return { reference: order.reference, date: order.date, email: order.buyer.email, items, donePage: `/order-paid/?number=${order.reference}`, backPage: "/cart/" };
}
