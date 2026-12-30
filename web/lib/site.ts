// Square brackets mark details that still need a decision. Fill them in here.
export const site = {
  name: "Akriti", // Working name: not yet checked or registered.
  abn: "[number]",
  contact: "[email or phone]",
  // One delivery price for every order, in cents. Online payment stays closed while this is null.
  deliveryCents: null as number | null, // [delivery price]
  // Amounts a gift card can be bought for, in cents.
  giftCardCents: [2500, 5000, 10000],
  // Set to false to hide the stylist chat.
  stylistOpen: true,
};
