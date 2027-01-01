/** Words and small sums for stock, sales and accounts, shared by the admin page and the server. */

/** `pieces` is money paid for things we sell. It is counted in profit when each piece sells, not when it is bought. */
export const COST_KINDS = {
  pieces: "Pieces for the shop, and getting them here",
  packing: "Boxes, tags and packing",
  delivery: "Posting orders",
  stall: "Stalls and events",
  fees: "Card and bank fees",
  website: "Website and software",
  marketing: "Photos and advertising",
  setup: "Registration, insurance and advice",
  other: "Something else",
} as const;
export type CostKind = keyof typeof COST_KINDS;
export const PAYMENTS = ["Cash", "Card", "Bank transfer"] as const;
/** Why a count is different from the number we expected. */
export const COUNT_REASONS = ["Counted", "Damaged", "Given away", "Lost"] as const;

export type SaleLine = { slug: string; name: string; option: string; quantity: number; priceCents: number; /** Whether it came out of the stock numbers. */ counted: boolean };
export type Piece = { /** Out of the shop, but kept. */ archived: boolean; slug: string; name: string; options: string[]; priceCents: number | null };
export type StockRow = { slug: string; name: string; option: string; left: number; costCents: number | null };
export type Report = {
  onlineCents: number; stallCents: number; deliveryCents: number; pieceCostCents: number; missingCents: number; /** Paid for shipments that were cancelled. */ lostCents: number; costs: Partial<Record<CostKind, number>>;
  profitCents: number; sold: number; /** Pieces sold that have no cost yet, so the profit looks too high. */ noCost: number;
};
export type Money = {
  report: Report; pieces: Piece[]; stock: StockRow[]; stockCents: number; giftCents: number; yearCents: number;
  owed: { name: string; cents: number }[]; boughtCents: number;
  sales: { id: string; day: string; place: string; payment: string; lines: SaleLine[]; totalCents: number; online: boolean; /** The discount code used. */ code: string; discountCents: number }[];
  expenses: { id: string; day: string; kind: CostKind; what: string; cents: number; paidBy: string; repaid: boolean; receipt: boolean }[];
  moves: { id: string; day: string; name: string; option: string; change: number; kind: "bought" | "counted" | "held"; costCents: number | null; note: string; shipment: boolean }[];
};

/** "12.50" as 1250, or NaN. */
export const centsFrom = (text: string) => (/^\d{1,6}(\.\d{1,2})?$/.test(text.trim().replace(/^\$/, "")) ? Math.round(Number(text.trim().replace(/^\$/, "")) * 100) : NaN);
export const isDay = (day: unknown): day is string => typeof day === "string" && /^20\d\d-\d\d-\d\d$/.test(day) && !Number.isNaN(Date.parse(day)) && new Date(day).toISOString().startsWith(day);
