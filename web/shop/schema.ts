/** The shop's tables. After a change here, make a migration: see ../../.github/skills/change-shop/SKILL.md */
import type { CostKind, SaleLine } from "../lib/money.ts";
import type { PlanLine, Rules, ShipmentStatus, ShipmentType } from "../lib/plan.ts";
import { sql } from "drizzle-orm";
import { REVIEW_STATUSES } from "../lib/review.ts";
import { MESSAGE_KINDS } from "../lib/message.ts";
import { ORDER_STATUSES } from "../lib/order.ts";
import { check, index, integer, primaryKey, sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";

const time = (name: string) => integer(name, { mode: "timestamp_ms" });
const now = sql`(unixepoch() * 1000)`;

// The next four tables belong to the sign-in library, Better Auth. It decides their columns.
export const user = sqliteTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  emailVerified: integer("email_verified", { mode: "boolean" }).notNull().default(false),
  image: text("image"),
  createdAt: time("created_at").notNull().default(now),
  updatedAt: time("updated_at").notNull().default(now),
});

export const session = sqliteTable("session", {
  id: text("id").primaryKey(),
  token: text("token").notNull().unique(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  expiresAt: time("expires_at").notNull(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: time("created_at").notNull().default(now),
  updatedAt: time("updated_at").notNull().default(now),
}, (t) => [index("session_user").on(t.userId)]);

export const account = sqliteTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  // Always empty: auth.ts removes these before saving. The library needs the columns to exist.
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: time("access_token_expires_at"),
  refreshTokenExpiresAt: time("refresh_token_expires_at"),
  scope: text("scope"),
  password: text("password"),
  createdAt: time("created_at").notNull().default(now),
  updatedAt: time("updated_at").notNull().default(now),
}, (t) => [index("account_user").on(t.userId)]);

export const verification = sqliteTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: time("expires_at").notNull(),
  createdAt: time("created_at").notNull().default(now),
  updatedAt: time("updated_at").notNull().default(now),
}, (t) => [index("verification_identifier").on(t.identifier)]);

/** Where to deliver, saved by a signed-in customer. */
export const savedDetails = sqliteTable("saved_details", {
  userId: text("user_id").primaryKey().references(() => user.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  street: text("street").notNull(),
  suburb: text("suburb").notNull(),
  state: text("state").notNull(),
  postcode: text("postcode").notNull(),
});

/** Kept when an account is deleted, because tax records must be kept. */
export const orders = sqliteTable("orders", {
  id: text("id").primaryKey(),
  /** The number the customer sees. */
  reference: text("reference").notNull().unique(),
  /** Made by the checkout page, so that sending twice saves one order. */
  requestId: text("request_id").notNull().unique(),
  /** Empty for a guest. */
  userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
  status: text("status", { enum: ORDER_STATUSES }).notNull().default("new"),
  email: text("email").notNull(),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  street: text("street").notNull(),
  suburb: text("suburb").notNull(),
  state: text("state").notNull(),
  postcode: text("postcode").notNull(),
  note: text("note").notNull(),
  /** Australian cents, before delivery. */
  totalCents: integer("total_cents").notNull(),
  /** Empty when we confirm the delivery cost by email. */
  deliveryCents: integer("delivery_cents"),
  /** The payment company's own number for the payment, for refunds. */
  paymentId: text("payment_id"),
  /** The delivery company and its number, once sent. */
  tracking: text("tracking"),
  discountCode: text("discount_code"),
  discountCents: integer("discount_cents").notNull().default(0),
  giftCardId: text("gift_card_id"),
  /** How much the gift card paid. */
  giftCents: integer("gift_cents").notNull().default(0),
  /** Whether its pieces are taken out of the stock counts, and its codes are used. */
  stockHeld: integer("stock_held", { mode: "boolean" }).notNull().default(false),
  createdAt: time("created_at").notNull(),
}, (t) => [index("orders_payment").on(t.paymentId), index("orders_email").on(t.email), index("orders_user").on(t.userId)]);

/** A copy of each item as it was sold, so later price changes do not alter old orders. */
export const orderLines = sqliteTable("order_lines", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  slug: text("slug").notNull(),
  name: text("name").notNull(),
  option: text("option"),
  quantity: integer("quantity").notNull(),
  priceCents: integer("price_cents").notNull(),
  preOrder: integer("pre_order", { mode: "boolean" }).notNull(),
}, (t) => [index("order_lines_order").on(t.orderId)]);

/** Products as they are being edited on the admin page. Customers see them after "Publish". */
export const products = sqliteTable("products", {
  code: text("code").primaryKey(),
  /** The same columns as the product sheet, so scripts/sheet.ts checks both. */
  cells: text("cells", { mode: "json" }).$type<Record<string, string>>().notNull(),
  /** The order in the shop. Smaller comes first. */
  position: integer("position").notNull(),
  /** Out of the shop, but kept with its history. Nothing here is ever deleted. */
  archived: integer("archived", { mode: "boolean" }).notNull().default(false),
  updatedAt: time("updated_at").notNull(),
  updatedBy: text("updated_by").notNull(),
});

/** Each "Publish", kept as a whole sheet. The website is built from the newest one. */
export const publishes = sqliteTable("publishes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  sheet: text("sheet").notNull(),
  publishedAt: time("published_at").notNull(),
  publishedBy: text("published_by").notNull(),
});

/** One row: the settings and wording being edited. Only what differs from lib/site.ts and lib/words.ts. */
export const website = sqliteTable("website", {
  id: integer("id").primaryKey(),
  edits: text("edits", { mode: "json" }).$type<Record<string, string>>().notNull(),
  updatedAt: time("updated_at").notNull(),
  updatedBy: text("updated_by").notNull(),
});
/** Each time they were published. The website is built from the newest one, and any can be brought back. */
export const websitePublishes = sqliteTable("website_publishes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  edits: text("edits", { mode: "json" }).$type<Record<string, string>>().notNull(),
  publishedAt: time("published_at").notNull(),
  publishedBy: text("published_by").notNull(),
});

/** Photos added on the admin page, already made smaller by the browser. */
export const photos = sqliteTable("photos", {
  name: text("name").primaryKey(),
  type: text("type").notNull(),
  /** The picture as base64 text. D1 hands back raw files one number at a time, which is far slower. */
  data: text("data").notNull(),
  addedAt: time("added_at").notNull(),
  addedBy: text("added_by").notNull(),
});

/** How many are left, changed by every order at once. Kept apart from products, which wait for "Publish". */
export const stock = sqliteTable("stock", {
  slug: text("slug").notNull(),
  /** The size or colour. Empty when there is nothing to choose. */
  option: text("option").notNull().default(""),
  left: integer("left").notNull(),
}, (t) => [primaryKey({ columns: [t.slug, t.option] }), check("stock_not_negative", sql`${t.left} >= 0`)]);

/** From the contact and group order forms. Deleted after a year. */
export const messages = sqliteTable("messages", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  kind: text("kind", { enum: MESSAGE_KINDS }).notNull(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  message: text("message").notNull(),
  done: integer("done", { mode: "boolean" }).notNull().default(false),
  createdAt: time("created_at").notNull(),
});

/** A page for one festival. Dates are days in Sydney, such as 2027-04-08. */
export const festivals = sqliteTable("festivals", {
  slug: text("slug").primaryKey(),
  name: text("name").notNull(),
  intro: text("intro").notNull(),
  /** The name of a picture in photos. Empty to use the first piece's photo. */
  photo: text("photo"),
  photoAlt: text("photo_alt").notNull(),
  /** Product codes, in the order they show. */
  pieces: text("pieces", { mode: "json" }).$type<string[]>().notNull(),
  startsOn: text("starts_on").notNull(),
  endsOn: text("ends_on").notNull(),
  orderBy: text("order_by"),
  on: integer("is_on", { mode: "boolean" }).notNull().default(false),
});

/** Deleted with the customer's account. */
export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull(),
  orderId: text("order_id").notNull().references(() => orders.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => user.id, { onDelete: "cascade" }),
  /** The name they chose to show. */
  name: text("name").notNull(),
  stars: integer("stars").notNull(),
  text: text("text").notNull(),
  status: text("status", { enum: REVIEW_STATUSES }).notNull().default("waiting"),
  /** Why it was hidden. */
  reason: text("reason").notNull().default(""),
  /** Our public answer. */
  reply: text("reply").notNull().default(""),
  createdAt: time("created_at").notNull(),
}, (t) => [uniqueIndex("reviews_once").on(t.orderId, t.slug), index("reviews_slug").on(t.slug), index("reviews_user").on(t.userId)]);

export const discounts = sqliteTable("discounts", {
  code: text("code").primaryKey(),
  kind: text("kind", { enum: ["percent", "amount"] }).notNull(),
  /** A percentage, or Australian cents. */
  value: integer("value").notNull(),
  /** The smallest order, before delivery. */
  minCents: integer("min_cents").notNull().default(0),
  startsOn: text("starts_on"),
  endsOn: text("ends_on"),
  /** Empty for no limit. */
  maxUses: integer("max_uses"),
  used: integer("used").notNull().default(0),
  /** One use for each email address. */
  once: integer("once", { mode: "boolean" }).notNull().default(false),
  on: integer("is_on", { mode: "boolean" }).notNull().default(false),
}, (t) => [check("discounts_not_overused", sql`${t.maxUses} is null or ${t.used} <= ${t.maxUses}`)]);

/** Never expire. We keep a scrambled copy of the code, not the code. */
export const giftCards = sqliteTable("gift_cards", {
  id: text("id").primaryKey(),
  requestId: text("request_id").notNull().unique(),
  codeHash: text("code_hash").unique(),
  /** The last four letters, to tell cards apart. */
  ending: text("ending").notNull().default(""),
  status: text("status", { enum: ["unpaid", "active", "cancelled"] }).notNull(),
  startCents: integer("start_cents").notNull(),
  leftCents: integer("left_cents").notNull(),
  /** Who bought it, or a note about a card we gave. */
  name: text("name").notNull(),
  email: text("email").notNull(),
  paymentId: text("payment_id"),
  createdAt: time("created_at").notNull(),
}, (t) => [index("gift_cards_payment").on(t.paymentId), check("gift_cards_not_negative", sql`${t.leftCents} >= 0`)]);

/** Stock, sales and accounts. Nothing here is deleted: a mistake is marked as undone, because business records must be kept. */
const record = {
  /** Made by the page, so that sending twice saves once. */
  id: text("id").primaryKey(),
  /** The day it happened, such as 2027-04-08. */
  day: text("day").notNull(),
  undone: integer("undone", { mode: "boolean" }).notNull().default(false),
  addedBy: text("added_by").notNull(),
  addedAt: time("added_at").notNull(),
};

/** Pieces that came in, and counts that did not match. Orders and stall sales have their own tables. */
export const stockMoves = sqliteTable("stock_moves", {
  ...record,
  slug: text("slug").notNull(),
  option: text("option").notNull().default(""),
  /** "held" is set aside: still ours, but not for sale. */
  kind: text("kind", { enum: ["bought", "counted", "held"] }).notNull(),
  change: integer("change").notNull(),
  /** What each one cost us, with its share of freight. Only for "bought". */
  costCents: integer("cost_cents"),
  note: text("note").notNull().default(""),
  /** The shipment it came in with. */
  shipmentId: text("shipment_id"),
}, (t) => [index("stock_moves_day").on(t.day), index("stock_moves_shipment").on(t.shipmentId)]);

/** Sales away from the website, such as at a stall. */
export const stallSales = sqliteTable("stall_sales", {
  ...record,
  place: text("place").notNull(),
  payment: text("payment").notNull(),
  lines: text("lines", { mode: "json" }).$type<SaleLine[]>().notNull(),
  totalCents: integer("total_cents").notNull(),
}, (t) => [index("stall_sales_day").on(t.day)]);

export const expenses = sqliteTable("expenses", {
  ...record,
  kind: text("kind").$type<CostKind>().notNull(),
  what: text("what").notNull(),
  cents: integer("cents").notNull(),
  /** Someone who paid with their own money. Empty when the shop paid. */
  paidBy: text("paid_by").notNull().default(""),
  repaid: integer("repaid", { mode: "boolean" }).notNull().default(false),
  /** The shipment it paid for. */
  shipmentId: text("shipment_id"),
}, (t) => [index("expenses_day").on(t.day), index("expenses_shipment").on(t.shipmentId)]);

/** Stock we plan to buy, or that is on its way. What was paid is in expenses, and what arrived is in stock_moves. */
export const shipments = sqliteTable("shipments", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: text("type").$type<ShipmentType>().notNull(),
  needBy: text("need_by"),
  status: text("status").$type<ShipmentStatus>().notNull().default("planning"),
  lines: text("lines", { mode: "json" }).$type<PlanLine[]>().notNull(),
  sharedCents: integer("shared_cents").notNull(),
  finalCents: integer("final_cents"),
  arrivedDay: text("arrived_day"),
  addedBy: text("added_by").notNull(),
  addedAt: time("added_at").notNull(),
});
/** One row: how prices are worked out. */
export const priceRules = sqliteTable("price_rules", { id: integer("id").primaryKey(), rules: text("rules", { mode: "json" }).$type<Rules>().notNull() });

/** Kept apart from expenses, so that a list does not load every photo. */
export const receipts = sqliteTable("receipts", {
  expenseId: text("expense_id").primaryKey().references(() => expenses.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  data: text("data").notNull(),
});
