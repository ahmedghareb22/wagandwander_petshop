export type ProductCategoryKey = "food" | "toys" | "care" | "wear";

export type ProductArt =
  | "pouch"
  | "bone"
  | "rope"
  | "ball"
  | "bottle"
  | "brush"
  | "jar"
  | "bandana"
  | "sweater"
  | "bow";

export interface OfferSettings {
  enabled: boolean;
  badge: string;
  pill: string;
  eyebrow: string;
  heading: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
}

export interface ContactSettings {
  phone: string;
  email: string;
  address: string;
  hours: string;
}

export interface HeroSettings {
  tagline: string;
}

export interface SiteSettings {
  offer: OfferSettings;
  contact: ContactSettings;
  hero: HeroSettings;
}

export interface ServiceItem {
  id?: string;
  name: string;
  price: number;
  unit: string;
  items: string[];
  active: boolean;
  sortOrder: number;
}

export interface ProductVariant {
  label: string;
  hex: string;
}

export interface ProductItem {
  id?: string;
  name: string;
  slug: string;
  category: ProductCategoryKey;
  price: number;
  description: string;
  bullets: string[];
  variants: ProductVariant[];
  art?: ProductArt;
  imageUrl?: string;
  active: boolean;
  sortOrder: number;
}

export interface ProductCategoryMeta {
  key: ProductCategoryKey;
  name: string;
  title: string;
  subtitle: string;
  background: string;
}

export interface ShopCategoryGroup extends ProductCategoryMeta {
  items: ProductItem[];
}

export interface GalleryPhoto {
  id?: string;
  imageUrl: string;
  caption: string;
  alt: string;
  active: boolean;
  sortOrder: number;
}
