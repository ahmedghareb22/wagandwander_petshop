import type {
  GalleryPhoto,
  OfferSettings,
  ProductCategoryMeta,
  ProductItem,
  ServiceItem,
  ShopCategoryGroup,
  SiteSettings,
} from "./types";
import { ALT, GAL, IMG } from "./media";

export const PRODUCT_CATEGORIES: readonly ProductCategoryMeta[] = [
  {
    key: "food",
    name: "Food",
    title: "Treats & Food",
    subtitle: "Real ingredients, baked in small batches.",
    background: "#ffd98a",
  },
  {
    key: "toys",
    name: "Toys",
    title: "Toys & Play",
    subtitle: "Tug it, chase it, cuddle it.",
    background: "#b8c4ff",
  },
  {
    key: "care",
    name: "Care",
    title: "Care & Grooming",
    subtitle: "The same care we use at the salon.",
    background: "#b5e0d0",
  },
  {
    key: "wear",
    name: "Wear",
    title: "Wear & Style",
    subtitle: "Bandanas, sweaters and bow ties.",
    background: "#f7b8a0",
  },
] as const;

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  offer: {
    enabled: true,
    badge: "FREE",
    pill: "First day free",
    eyebrow: "New here?",
    heading: "Your dog's first day is on us.",
    body: "Come in for a free day of daycare with a short trial assessment, so we can make sure your pup feels comfortable, safe and ready to play.",
    ctaLabel: "Claim the free day",
    ctaHref: "/booking",
  },
  contact: {
    phone: "(512) 555-0147",
    email: "hello@wagandwander.com",
    address: "1234 South Congress Ave, Austin, TX 78704",
    hours: "Mon–Sat · 7 AM–7 PM · Sunday closed",
  },
  hero: {
    tagline: "Where every tail gets a happy day.",
  },
};

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    name: "Daycare",
    price: 35,
    unit: "day",
    items: [
      "First day free, with a trial assessment",
      "Supervised group play",
      "Rest time & cuddles",
    ],
    active: true,
    sortOrder: 0,
  },
  {
    name: "Overnight Boarding",
    price: 55,
    unit: "night",
    items: ["Cozy, safe sleepover", "Evening play", "Morning walk"],
    active: true,
    sortOrder: 1,
  },
  {
    name: "Grooming",
    price: 65,
    unit: "from",
    items: ["Bath & haircut", "Nail trim", "Ear cleaning"],
    active: true,
    sortOrder: 2,
  },
  {
    name: "Boutique",
    price: 0,
    unit: "Treats · Toys · Essentials",
    items: ["Healthy treats", "Toys", "Everyday essentials"],
    active: true,
    sortOrder: 3,
  },
];

export const DEFAULT_PRODUCTS: ProductItem[] = [
  {
    name: "Crunchy Biscuits",
    slug: "crunchy-biscuits",
    category: "food",
    price: 12,
    description: "Oven-baked biscuits for training and treat time.",
    bullets: [
      "Baked in small batches",
      "No artificial colors",
      "Crunchy and easy to share",
    ],
    variants: [
      { label: "Peanut Butter", hex: "#f2c14e" },
      { label: "Banana", hex: "#f7e08a" },
      { label: "Pumpkin", hex: "#f0821f" },
    ],
    art: "pouch",
    active: true,
    sortOrder: 0,
  },
  {
    name: "Salmon Bites",
    slug: "salmon-bites",
    category: "food",
    price: 14,
    description: "Soft, savory bites that fit any pocket.",
    bullets: ["Soft chew", "Small bites for any size", "Great for training"],
    variants: [
      { label: "Salmon", hex: "#f4a58a" },
      { label: "Beef", hex: "#c8707a" },
      { label: "Chicken", hex: "#f0c7a0" },
    ],
    art: "pouch",
    active: true,
    sortOrder: 1,
  },
  {
    name: "Dental Chew",
    slug: "dental-chew",
    category: "food",
    price: 10,
    description: "A long-lasting chew for calm afternoons.",
    bullets: ["Long-lasting", "Easy to hold", "Two fresh flavors"],
    variants: [
      { label: "Mint", hex: "#a8d8c0" },
      { label: "Parsley", hex: "#8ec79a" },
    ],
    art: "bone",
    active: true,
    sortOrder: 2,
  },
  {
    name: "Rope Tug",
    slug: "rope-tug",
    category: "toys",
    price: 9,
    description: "A tough braided rope for tug-of-war.",
    bullets: ["Sturdy braid", "Great for two players", "Washable"],
    variants: [
      { label: "Orange", hex: "#f0821f" },
      { label: "Teal", hex: "#034d54" },
      { label: "Pink", hex: "#e07a8c" },
    ],
    art: "rope",
    active: true,
    sortOrder: 3,
  },
  {
    name: "Squeaky Ball",
    slug: "squeaky-ball",
    category: "toys",
    price: 7,
    description: "A bouncy ball with a happy squeak.",
    bullets: [
      "Bounces high",
      "Squeaks on every grab",
      "Fits any mouth size",
    ],
    variants: [
      { label: "Sunny", hex: "#f2c14e" },
      { label: "Coral", hex: "#f4a58a" },
      { label: "Sky", hex: "#7fb5e8" },
    ],
    art: "ball",
    active: true,
    sortOrder: 4,
  },
  {
    name: "Plush Bone",
    slug: "plush-bone",
    category: "toys",
    price: 11,
    description: "A soft bone for cuddles and gentle play.",
    bullets: ["Super soft", "Light to carry", "Machine washable"],
    variants: [
      { label: "Cream", hex: "#f3dcc4" },
      { label: "Peach", hex: "#ffb98a" },
      { label: "Mint", hex: "#a8d8c0" },
    ],
    art: "bone",
    active: true,
    sortOrder: 5,
  },
  {
    name: "Oatmeal Shampoo",
    slug: "oatmeal-shampoo",
    category: "care",
    price: 13,
    description: "A gentle bath for everyday fluff.",
    bullets: ["Gentle formula", "Easy lather", "Salon favorite"],
    variants: [
      { label: "Oatmeal", hex: "#f3dcc4" },
      { label: "Lavender", hex: "#c9b8ee" },
    ],
    art: "bottle",
    active: true,
    sortOrder: 6,
  },
  {
    name: "Soft Brush",
    slug: "soft-brush",
    category: "care",
    price: 12,
    description: "A soft brush for daily tangles.",
    bullets: ["Soft bristles", "Comfortable grip", "Good for most coats"],
    variants: [
      { label: "Teal", hex: "#4aa3a2" },
      { label: "Orange", hex: "#f0821f" },
    ],
    art: "brush",
    active: true,
    sortOrder: 7,
  },
  {
    name: "Paw Balm",
    slug: "paw-balm",
    category: "care",
    price: 10,
    description: "A little jar of comfort for tired paws.",
    bullets: ["Easy to apply", "Pocket-sized", "Unscented"],
    variants: [
      { label: "Classic", hex: "#f0c7a0" },
      { label: "Shea", hex: "#e8d6b8" },
    ],
    art: "jar",
    active: true,
    sortOrder: 8,
  },
  {
    name: "Teal Bandana",
    slug: "teal-bandana",
    category: "wear",
    price: 9,
    description: "Our signature bandana, ready for the park.",
    bullets: ["Soft cotton", "Snap closure", "Three sizes"],
    variants: [
      { label: "Small", hex: "#034d54" },
      { label: "Medium", hex: "#034d54" },
      { label: "Large", hex: "#034d54" },
    ],
    art: "bandana",
    active: true,
    sortOrder: 9,
  },
  {
    name: "Cozy Sweater",
    slug: "cozy-sweater",
    category: "wear",
    price: 24,
    description: "A warm knit for chilly walks.",
    bullets: ["Warm knit", "Easy on and off", "Stretchy fit"],
    variants: [
      { label: "Small", hex: "#f0821f" },
      { label: "Medium", hex: "#f0821f" },
      { label: "Large", hex: "#f0821f" },
    ],
    art: "sweater",
    active: true,
    sortOrder: 10,
  },
  {
    name: "Bow Tie",
    slug: "bow-tie",
    category: "wear",
    price: 8,
    description: "A dapper bow for special days.",
    bullets: ["Collar clip-on", "Lightweight", "Party ready"],
    variants: [
      { label: "Teal", hex: "#034d54" },
      { label: "Orange", hex: "#f0821f" },
    ],
    art: "bow",
    active: true,
    sortOrder: 11,
  },
];

export const DEFAULT_GALLERY: GalleryPhoto[] = GAL.map(
  ([key, , caption], idx) => ({
    imageUrl: IMG[key],
    caption,
    alt: ALT[key],
    active: true,
    sortOrder: idx,
  })
);

export function groupProductsByCategory(
  products: ProductItem[]
): ShopCategoryGroup[] {
  return PRODUCT_CATEGORIES.map((meta) => ({
    ...meta,
    items: products.filter((p) => p.active && p.category === meta.key),
  })).filter((group) => group.items.length > 0);
}

export function safeHref(
  raw: string | null | undefined,
  fallback = "/booking"
): string {
  const val = (raw || "").trim();
  if (!val) return fallback;
  if (val.startsWith("/") && !val.startsWith("//")) return val;
  if (
    val.startsWith("https://") ||
    val.startsWith("http://") ||
    val.startsWith("mailto:") ||
    val.startsWith("tel:")
  ) {
    return val;
  }
  return fallback;
}

export function safeImageUrl(
  raw: string | null | undefined
): string | undefined {
  const val = (raw || "").trim();
  if (!val) return undefined;
  if (val.startsWith("/") && !val.startsWith("//")) return val;
  if (val.startsWith("https://") || val.startsWith("http://")) return val;
  return undefined;
}

export function toTelHref(phone: string): string {
  const digits = phone.replace(/[^0-9+]/g, "");
  if (!digits) return "tel:+15125550147";
  if (digits.startsWith("+")) return `tel:${digits}`;
  if (digits.length === 10) return `tel:+1${digits}`;
  return `tel:${digits}`;
}

export function splitAddressLines(address: string): [string, string] {
  const idx = address.indexOf(",");
  if (idx === -1) return [address.trim(), ""];
  return [address.slice(0, idx).trim(), address.slice(idx + 1).trim()];
}

export function extractCityState(address: string): string {
  const [, rest] = splitAddressLines(address);
  if (!rest) return "Austin, TX";
  return rest.replace(/\s+\d{5}(?:-\d{4})?$/, "").trim() || "Austin, TX";
}

export function splitHoursLines(hours: string): string[] {
  const parts = hours
    .split(/\s*·\s*(?=sunday\b)/i)
    .map((p) => p.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [hours];
}

export function formatHoursSentence(hours: string): string {
  return hours
    .replace(/Mon–Sat/g, "Monday to Saturday")
    .replace(/(\d+)\s*AM\s*[–-]\s*(\d+)\s*PM/g, "$1 AM to $2 PM");
}

export function isFreeDayOffer(
  offer: Pick<OfferSettings, "pill" | "heading" | "badge" | "ctaLabel">
): boolean {
  const combined = `${offer.pill} ${offer.heading} ${offer.badge} ${offer.ctaLabel}`;
  return /\bfirst\s+day\b.*\bfree\b|\bfree\b.*\bfirst\s+day\b|\bfirst\s+day\s+is\s+on\s+us\b/i.test(
    combined
  );
}
