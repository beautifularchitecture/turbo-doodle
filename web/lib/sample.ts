/** Codes to try in the cart until orders open. They only work in the visitor's own browser, and never on a real order. */
export const SAMPLE_CODES = { discount: "SAMPLE10", gift: "SAMPLE-GIFT" };
const GIFT_CENTS = 1000;

/** What sample codes take off, or a message if one cannot be used. */
export function sampleOffer(given: string[], totalCents: number) {
  const codes = given.map((code) => code.toUpperCase());
  const known: string[] = Object.values(SAMPLE_CODES);
  if (codes.some((code) => !known.includes(code))) return `Real codes work once orders open. For now, try ${SAMPLE_CODES.discount} or ${SAMPLE_CODES.gift}.`;
  if (new Set(codes).size < codes.length) return "That code is already on your cart.";
  const discountCents = codes.includes(SAMPLE_CODES.discount) ? Math.round(totalCents / 10) : 0;
  return { codes, discountCents, giftCents: codes.includes(SAMPLE_CODES.gift) ? Math.min(GIFT_CENTS, totalCents - discountCents) : 0 };
}
