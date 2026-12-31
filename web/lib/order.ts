/** Rules shared by the checkout page and the server. No imports, so it can be tested on its own. */
export const STATES = ["ACT", "NSW", "NT", "QLD", "SA", "TAS", "VIC", "WA"] as const;

export type Details = { name: string; phone: string; street: string; suburb: string; state: string; postcode: string };
export type Buyer = Details & { email: string; note: string };
export type Problems = Partial<Record<keyof Buyer, string>>;
/** "unpaid" means the customer went to the payment page and has not paid. */
export const ORDER_STATUSES = ["unpaid", "new", "confirmed", "paid", "sent", "refunded", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
export type OrderLine = { slug: string; name: string; option: string | null; quantity: number; priceCents: number; preOrder: boolean };
/** `totalCents` is the items, before any discount and delivery. `giftCents` is what a gift card pays. `deliveryCents` is null when we confirm delivery by email. */
export type Order = { reference: string; date: string; status: OrderStatus; totalCents: number; deliveryCents: number | null; lines: OrderLine[]; buyer: Buyer; tracking: string | null; discountCode: string | null; discountCents: number; giftCents: number };

const LIMITS: Record<keyof Buyer, number> = { name: 80, email: 120, phone: 30, street: 120, suburb: 80, state: 3, postcode: 4, note: 500 };

/** Reads text fields from a form or a request, trimmed and cut to length. */
export function readBuyer(from: unknown): Buyer {
  const given = (from ?? {}) as Record<string, unknown>;
  const text = (key: keyof Buyer) => {
    const value = typeof given[key] === "string" ? given[key].trim().slice(0, LIMITS[key]) : "";
    return key === "note" ? value : value.replace(/\s+/g, " ");
  };
  return {
    name: text("name"), email: text("email").toLowerCase(), phone: text("phone"), street: text("street"),
    suburb: text("suburb"), state: text("state").toUpperCase(), postcode: text("postcode"), note: text("note"),
  };
}

export const isEmail = (email: string) => /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]+$/.test(email);

/** Names go into emails, so links and code are not allowed in them. */
export const isName = (name: string) => name.length > 0 && !/[<>{}[\]/\\@:]|www\./i.test(name);

export function checkDetails({ name, phone, street, suburb, state, postcode }: Details): Problems {
  const problems: Problems = {};
  if (!isName(name)) problems.name = "Enter your name.";
  if (!street) problems.street = "Enter your street address.";
  if (!suburb) problems.suburb = "Enter your suburb.";
  if (!(STATES as readonly string[]).includes(state)) problems.state = "Choose your state.";
  if (!/^\d{4}$/.test(postcode)) problems.postcode = "Enter a 4-digit postcode.";
  if (phone && (!/^[+()\d\s-]+$/.test(phone) || phone.replace(/\D/g, "").length < 8)) problems.phone = "Enter a phone number with its area code, or leave this empty.";
  return problems;
}

export function checkBuyer(buyer: Buyer): Problems {
  const problems = checkDetails(buyer);
  if (!isEmail(buyer.email)) problems.email = "Enter an email like name@example.com.";
  return problems;
}

/** Leaves out letters and numbers that are easy to mix up when read aloud. */
export function newReference(random: (max: number) => number, length = 8) {
  const letters = "ACDEFGHJKMNPQRTUVWXY34679";
  return Array.from({ length }, () => letters[random(letters.length)]).join("");
}

const aud = new Intl.NumberFormat("en-AU", { style: "currency", currency: "AUD" });
export const money = (cents: number) => aud.format(cents / 100);
export const niceDate = (date: string) =>
  new Intl.DateTimeFormat("en-AU", { day: "numeric", month: "long", year: "numeric", timeZone: "Australia/Sydney" }).format(new Date(date));
/** A day such as 2027-04-08, written out. Noon, so it is the same day in every season. */
export const niceDay = (day: string) => niceDate(`${day}T02:00:00Z`);
export const wasPaid = (order: Order) => order.status === "paid" || order.status === "sent";
type Sums = Pick<Order, "totalCents" | "discountCents" | "deliveryCents" | "giftCents">;
/** What the order costs, after any discount and with delivery if we know it. */
export const fullCents = (o: Sums) => o.totalCents - o.discountCents + (o.deliveryCents ?? 0);
/** What is left to pay after a gift card. */
export const dueCents = (o: Sums) => fullCents(o) - o.giftCents;
/** The day in Sydney, such as 2027-04-08. */
export const today = (now = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Australia/Sydney" }).format(now);
export const countItems = (lines: OrderLine[]) => lines.reduce((sum, line) => sum + line.quantity, 0);
