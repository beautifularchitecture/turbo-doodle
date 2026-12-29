// Square brackets mark details that still need a decision. Fill them in here.
export const site = {
  name: "Akriti", // Working name: not yet checked or registered.
  abn: "[number]",
  contact: "[email or phone]",
  // From web3forms.com. It is made to be public. Orders stay closed while this is empty.
  orderFormKey: "",
  // Set to false to hide the stylist chat.
  stylistOpen: true,
};

/** Shows the order form without sending anything. For the owner's preview, never the live site. */
export const orderPreview = process.env.NEXT_PUBLIC_ORDER_PREVIEW === "1";
export const ordersOpen = orderPreview || site.orderFormKey !== "";
