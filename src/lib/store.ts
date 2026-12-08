export const STORE = {
  name: "NM Collections",
  tagline: "Elegance is our Tradition",
  phoneDisplay: "96007 14893",
  phoneTel: "+919600714893",
  whatsapp: "919600714893",
};

export const waLink = (text: string) =>
  `https://wa.me/${STORE.whatsapp}?text=${encodeURIComponent(text)}`;

/** Delivery: free above FREE_SHIPPING_ABOVE, otherwise a flat fee (rupees). */
export const FREE_SHIPPING_ABOVE = 999;
export const SHIPPING_FEE = 79;
export const shippingFor = (subtotal: number) => (subtotal >= FREE_SHIPPING_ABOVE || subtotal === 0 ? 0 : SHIPPING_FEE);

export const ORDER_STATUSES = ["placed", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof ORDER_STATUSES)[number];
