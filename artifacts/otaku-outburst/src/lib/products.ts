const base = import.meta.env.BASE_URL;

export type Product = {
  id: number;
  slug: string;
  name: string;
  price: number;
  badge?: string;
  badgeColor?: string;
  powerLevel: number;
  powerGradient: string;
  img: string;
  category: "tee" | "hoodie";
  sizes: string[];
  description: string;
  details: string[];
};

export const products: Product[] = [
  {
    id: 1,
    slug: "kamehame-wave-tee",
    name: "Kamehame-Wave Tee",
    price: 34.99,
    badge: "Best Seller",
    badgeColor: "bg-yellow-400 text-black",
    powerLevel: 9800,
    powerGradient: "from-yellow-400 to-primary",
    img: `${base}images/hero-shirt.png`,
    category: "tee",
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    description:
      "Unleash your inner saiyan. This heavyweight tee features a full-back energy wave print that glows under UV light. 100% ringspun cotton. Designed for those who take their power levels seriously.",
    details: [
      "100% ringspun cotton, 200gsm",
      "UV-reactive ink on back print",
      "Pre-shrunk — true to size",
      "Unisex fit",
      "Machine wash cold, tumble dry low",
    ],
  },
  {
    id: 2,
    slug: "chibi-chaos-crew",
    name: "Chibi Chaos Crew",
    price: 32.99,
    badge: "Fan Fave",
    badgeColor: "bg-accent text-white",
    powerLevel: 7800,
    powerGradient: "from-accent to-secondary",
    img: `${base}images/chibi-crew.png`,
    category: "tee",
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    description:
      "Cute but dangerously strong. This crew tee brings all your favourite chibi characters together in one chaotic, kawaii lineup. Softest tee in the game — fan voted, community approved.",
    details: [
      "100% combed cotton, 180gsm",
      "Front and back print",
      "Slim fit — size up if unsure",
      "Unisex fit",
      "Machine wash cold",
    ],
  },
  {
    id: 3,
    slug: "villain-arc-hoodie",
    name: "Villain Arc Hoodie",
    price: 49.99,
    badge: "New Drop",
    badgeColor: "bg-secondary text-white",
    powerLevel: 9999,
    powerGradient: "from-secondary to-accent",
    img: `${base}images/villain-hoodie.png`,
    category: "hoodie",
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    description:
      "Every hero has a breaking point. This premium heavyweight hoodie marks your villain arc in style — crescent moon back print, kangaroo pocket, and a brushed fleece interior that's disturbingly comfortable.",
    details: [
      "80% cotton / 20% polyester, 320gsm",
      "Brushed fleece interior",
      "Embroidered moon logo on chest",
      "Adjustable drawstring hood",
      "Machine wash cold",
    ],
  },
  {
    id: 4,
    slug: "sakura-strike-tee",
    name: "Sakura Strike Tee",
    price: 29.99,
    powerLevel: 6500,
    powerGradient: "from-pink-400 to-accent",
    img: `${base}images/sakura-strike.png`,
    category: "tee",
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    description:
      "Where beauty meets devastation. Cherry blossom petals fall like shuriken in this delicate-yet-deadly print. A fan favourite for those who prefer aesthetic power over brute force.",
    details: [
      "100% ringspun cotton, 190gsm",
      "Full-front floral print",
      "Pre-shrunk — true to size",
      "Unisex fit",
      "Machine wash cold",
    ],
  },
  {
    id: 5,
    slug: "dragon-dreams-tee",
    name: "Dragon Dreams Tee",
    price: 32.99,
    powerLevel: 8900,
    powerGradient: "from-yellow-400 to-primary",
    img: `${base}images/dragon-dreams.png`,
    category: "tee",
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    description:
      "Seven wishes, one tee. The dragon wraps around the torso in an all-over print that hits different in the right lighting. For collectors of rare drops and rare power.",
    details: [
      "100% combed cotton, 200gsm",
      "All-over sublimation print",
      "True to size — unisex",
      "Gold foil accent on dragon eyes",
      "Machine wash cold, inside out",
    ],
  },
  {
    id: 6,
    slug: "neon-ninja-hoodie",
    name: "Neon Ninja Hoodie",
    price: 54.99,
    powerLevel: 9200,
    powerGradient: "from-primary to-secondary",
    img: `${base}images/neon-ninja.png`,
    category: "hoodie",
    sizes: ["XS", "S", "M", "L", "XL", "2XL"],
    description:
      "Silent but neon. This heavyweight cyberpunk ninja hoodie runs on stealth and aesthetic. UV-reactive katana print on the back ignites under black light. Wear it to disappear — or be seen.",
    details: [
      "85% cotton / 15% polyester, 340gsm",
      "UV-reactive back print",
      "Zip pocket on sleeve",
      "Oversized silhouette — size down for regular fit",
      "Machine wash cold",
    ],
  },
];

export function getProductBySlug(slug: string): Product | undefined {
  return products.find((p) => p.slug === slug);
}

export function getProductById(id: number): Product | undefined {
  return products.find((p) => p.id === id);
}
