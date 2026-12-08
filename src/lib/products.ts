export type Category = "Salwar" | "Kurtis" | "Dresses" | "Festive";

export type Product = {
  id: string;
  name: string;
  price: number;
  mrp?: number;
  category: Category;
  color: string;
  image: string;
  tag?: string;
  description: string;
  /** units in stock per size */
  stock?: Record<string, number>;
  active?: boolean;
};

export const SIZES = ["S", "M", "L", "XL", "XXL"] as const;
export const CATEGORIES: Category[] = ["Salwar", "Kurtis", "Dresses", "Festive"];
export const totalStock = (p: Pick<Product, "stock">) => Object.values(p.stock ?? {}).reduce((a, n) => a + n, 0);

const u = (id: string, w = 900) =>
  `https://images.unsplash.com/photo-${id}?w=${w}&q=80&auto=format&fit=crop`;

export const img = u;

/** Starting catalog: seeded into the database by scripts/setup-db.ts. The live site reads the database. */
export const seedProducts: Product[] = [
  { id: "peach-chanderi-salwar", name: "Peach Chanderi Salwar Set", price: 2499, mrp: 2999, category: "Salwar", color: "Peach", image: u("1743229995437-aec83fb0d4ce"), tag: "Bestseller", description: "Soft chanderi kurta with delicate gold buttis, straight pants and a sheer matching dupatta. Graceful for poojas, functions and family visits." },
  { id: "wine-brocade-anarkali", name: "Wine Brocade Anarkali", price: 3299, category: "Kurtis", color: "Wine", image: u("1743229995505-d6374996df1c"), tag: "New", description: "A flared anarkali in rich wine brocade with woven motifs and a contrast churidar. Festive glamour with a regal twirl." },
  { id: "mint-chikankari-suit", name: "Mint Chikankari Suit", price: 2799, category: "Salwar", color: "Mint", image: u("1773439878193-be7f99e3bd49"), description: "Hand-feel chikankari embroidery on breathable cotton, paired with straight pants and a white embroidered dupatta." },
  { id: "lilac-floral-suit", name: "Lilac Floral Suit", price: 2199, category: "Salwar", color: "Lilac", image: u("1743229995753-69be4b438204"), tag: "Trending", description: "A dreamy lilac floral print suit set with a soft mulmul dupatta — light, breezy and made for everyday elegance." },
  { id: "emerald-lehenga", name: "Emerald Lehenga Set", price: 6999, mrp: 8499, category: "Festive", color: "Emerald", image: u("1619715613791-89d35b51ff81"), tag: "Festive", description: "A flowing emerald lehenga with tonal embroidery and a matching blouse. Made for sangeets, receptions and grand celebrations." },
  { id: "marigold-kurti", name: "Marigold Embroidered Kurti", price: 1599, category: "Kurtis", color: "Marigold", image: u("1605763240000-7e93b172d754"), description: "Sunny marigold kurti with floral embroidery and a flattering long silhouette. Pair it with leggings for an easy festive look." },
  { id: "emerald-print-kurta", name: "Emerald Print Kurta & Dupatta", price: 1899, category: "Salwar", color: "Green", image: u("1597983073493-88cd35cf93b0"), description: "Vibrant printed kurta with a bright green dupatta — colourful, comfortable and so easy to style." },
  { id: "crimson-silk-drape", name: "Crimson Silk Festive Drape", price: 5499, category: "Festive", color: "Crimson", image: u("1617627143750-d86bc21e42bb"), tag: "Silk", description: "Lustrous crimson silk with a rich gold zari border. Classic South Indian festive elegance." },
  { id: "ruby-zari-lehenga", name: "Ruby Zari Lehenga", price: 5999, mrp: 6999, category: "Dresses", color: "Ruby Red", image: u("1645862755924-9f4e7f200b83"), tag: "New", description: "A ruby red lehenga with rich zari and sequin work, a matching blouse and a sheer gold-bordered dupatta. Made for weddings and family functions." },
  { id: "ivory-chikankari-kurta-set", name: "Ivory Chikankari Kurta Set", price: 1899, category: "Kurtis", color: "Ivory", image: u("1667665970124-2273c6ef3489"), description: "A straight ivory kurta covered in delicate chikankari, with matching pants and a soft dupatta. Cool, graceful and perfect for every day." },
  { id: "maroon-velvet-lehenga", name: "Maroon Velvet Lehenga", price: 6499, category: "Dresses", color: "Maroon", image: u("1762201698238-bf412e297016"), tag: "Trending", description: "A flared maroon lehenga with dense gold embroidery and a full can-can skirt. Regal, rich and made to twirl at receptions." },
  { id: "rani-pink-printed-saree", name: "Rani Pink Printed Saree", price: 2499, category: "Festive", color: "Rani Pink", image: u("1750008558675-e385436092bf"), description: "A soft rani pink saree with an all-over printed pattern — light to drape, easy to carry from poojas to festive evenings." },
  { id: "scarlet-gota-lehenga", name: "Scarlet Gota Lehenga", price: 5499, category: "Dresses", color: "Scarlet", image: u("1722952908681-944d47e45853"), description: "A scarlet lehenga with gota and zari detailing and a heavy embroidered dupatta. Bright, festive and full of celebration." },
  { id: "silver-tissue-drape", name: "Silver Tissue Bridal Drape", price: 7999, category: "Festive", color: "Silver", image: u("1743090834072-4f70339bc917"), tag: "Bridal", description: "Shimmering silver tissue with a woven border — a timeless bridal and reception favourite." },
  { id: "rani-pink-bridal-lehenga", name: "Rani Pink Bridal Lehenga", price: 9999, mrp: 11999, category: "Festive", color: "Rani Pink", image: u("1697347815876-924f6a358ee2"), tag: "Bridal", description: "A rani pink bridal lehenga with heavy zardozi work, a fully embroidered blouse and a double dupatta. For the bride and her big day." },
];

export const categories: { name: Category; title: string; blurb: string; image: string }[] = [
  { name: "Salwar", title: "Salwar Sets", blurb: "Grace in every drape", image: u("1743229995437-aec83fb0d4ce", 1200) },
  { name: "Kurtis", title: "Kurtis", blurb: "Everyday elegance", image: u("1743229995505-d6374996df1c", 1200) },
  { name: "Dresses", title: "Lehengas", blurb: "Twirl into every celebration", image: u("1762201698238-bf412e297016", 1200) },
  { name: "Festive", title: "Festive", blurb: "For the grand occasions", image: u("1619715613791-89d35b51ff81", 1200) },
];

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

/** Shop-facing name for a category (the "Dresses" category holds lehengas and ethnic sets). */
export const categoryLabel = (c: string) => (c === "Dresses" ? "Lehengas" : c);
