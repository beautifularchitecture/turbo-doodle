import { dueCents, fullCents, money, niceDate, type Order, wasPaid } from "../lib/order.ts";
import { site } from "../lib/site.ts";
import type { Message, ShopEnv } from "./env.ts";

const safe = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** One simple look for every email. Each paragraph is plain text; the link becomes a button. */
function build(env: ShopEnv, to: string, subject: string, paragraphs: string[], link?: { label: string; url: string }): Message {
  const html = paragraphs.map((p) => `<p style="margin:0 0 18px">${safe(p).replace(/\n/g, "<br>")}</p>`).join("");
  const button = link ? `<p style="margin:28px 0"><a href="${safe(link.url)}" style="display:inline-block;padding:15px 32px;border-radius:26px;background:#d8b66a;color:#430a17;text-decoration:none;font-weight:500">${safe(link.label)}</a></p>` : "";
  return {
    to, subject, from: { email: env.EMAIL_FROM!, name: site.name },
    text: [...paragraphs, ...(link ? [`${link.label}: ${link.url}`] : [])].join("\n\n"),
    html: `<!doctype html><html lang="en-AU"><body style="margin:0;background:#fbf1ea;color:#23211c;font:16px/1.6 Arial,sans-serif"><div style="max-width:560px;margin:0 auto;padding:36px 24px"><p style="margin:0 0 24px;font:600 32px Georgia,serif;color:#8a5f18">${safe(site.name)}</p>${html}${button}</div></body></html>`,
  };
}

export const signInEmail = (env: ShopEnv, to: string, url: string, minutes: number) =>
  build(env, to, `Your ${site.name} sign-in link`, [`Use this link to sign in. It works once, for ${minutes} minutes.`, "If you did not ask for it, you can ignore this email."], { label: "Sign in", url });

export const adminSignInEmail = (env: ShopEnv, to: string, url: string) =>
  build(env, to, `Sign in to ${site.name} with Google`, ["This address can open the shop's admin page, so it can only sign in with Google.", "If you did not ask to sign in, you can ignore this email."], { label: "Go to sign in", url });

export const messageEmail = (env: ShopEnv, message: { kind: string; name: string; email: string; message: string }): Message => ({
  ...build(env, env.SHOP_EMAIL!, message.kind === "group" ? "New group order request" : "New question from the website", [`${message.name}\n${message.email}`, message.message, "Reply to this email to answer. It is also on the admin page."]),
  replyTo: message.email,
});

const itemList = (order: Order) =>
  order.lines.map((l) => `${l.quantity} x ${l.name}${l.option ? `, ${l.option}` : ""}${l.preOrder ? " (pre-order)" : ""}: ${money(l.priceCents * l.quantity)}`).join("\n");

const totals = (order: Order) => [
  `Items: ${money(order.totalCents)}`,
  ...(order.discountCents ? [`Discount ${order.discountCode}: -${money(order.discountCents)}`] : []),
  ...(order.deliveryCents === null ? ["Delivery: we will confirm the cost"] : [`Delivery: ${money(order.deliveryCents)}`, `Total: ${money(fullCents(order))}`]),
  ...(order.giftCents ? [`Gift card: -${money(order.giftCents)}`, `Left to pay${order.deliveryCents === null ? " before delivery" : ""}: ${money(dueCents(order))}`] : []),
].join("\n");

/** Never repeats what the customer typed: someone could enter a stranger's email address and use the form to send them messages. */
export const customerEmail = (env: ShopEnv, order: Order): Message => ({
  ...build(env, order.buyer.email, `Your ${site.name} order ${order.reference}`, [
    "Thank you. We have your order.",
    `Invoice ${order.reference}\n${niceDate(order.date)}\n${site.name}, ABN ${site.abn}`,
    itemList(order),
    `${totals(order)}\nNo GST has been charged.`,
    wasPaid(order) ? "Paid. We will email you when your order is on its way." : `${order.giftCents ? "Your gift card has been used. Nothing else" : "Nothing"} has been charged yet. We will email you to confirm stock, the delivery cost and how to pay.`,
    "If you did not place this order, reply and tell us.",
  ]),
  replyTo: env.SHOP_EMAIL,
});

export const shopEmail = (env: ShopEnv, order: Order): Message => {
  const b = order.buyer;
  return {
    ...build(env, env.SHOP_EMAIL!, `New order ${order.reference}`, [
      itemList(order),
      totals(order),
      `${b.name}\n${b.email}\n${b.phone || "No phone number"}\n${b.street}\n${b.suburb} ${b.state} ${b.postcode}`,
      `Note: ${b.note || "None"}`,
      wasPaid(order) ? "Paid. Check stock, then pack and send it." : "Not paid. Check stock, then reply with the delivery cost and how to pay.",
    ]),
    replyTo: b.email,
  };
};

export const sentEmail = (env: ShopEnv, order: Order): Message => ({
  ...build(env, order.buyer.email, `Your ${site.name} order ${order.reference} is on its way`, [
    "Good news: your order is on its way.",
    order.lines.map((l) => `${l.quantity} x ${l.name}${l.option ? `, ${l.option}` : ""}`).join("\n"),
    ...(order.tracking ? [`Tracking: ${order.tracking}`] : []),
    "If anything is not right when it arrives, reply to this email with your order number.",
  ]),
  replyTo: env.SHOP_EMAIL,
});

/** To the buyer only, who passes it on. A form that emails strangers would be misused. */
export const giftCardEmail = (env: ShopEnv, card: { id: string; email: string; startCents: number }, code: string): Message => ({
  ...build(env, card.email, `Your ${site.name} gift card`, [
    `Thank you. Here is your gift card for ${money(card.startCents)}.`,
    `Code: ${code}`,
    "Give the code to anyone you like. They type it in at checkout, and anything left over stays on the card.",
    "This gift card does not expire, and has no fees. Look after the code, because anyone who has it can use it.",
    `Receipt ${card.id}\n${site.name}, ABN ${site.abn}\nPaid: ${money(card.startCents)}. No GST has been charged.`,
  ]),
  replyTo: env.SHOP_EMAIL,
});

export const reviewEmail = (env: ShopEnv, piece: string): Message =>
  build(env, env.SHOP_EMAIL!, "A new review to read", [`Someone reviewed: ${piece}.`, "Customers see it after you choose “Show it” on the admin page, under Reviews."]);
