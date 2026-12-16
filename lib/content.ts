import { cache } from "react";
import { createSupabaseClient } from "./supabase";
import {
  DEFAULT_GALLERY,
  DEFAULT_PRODUCTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  groupProductsByCategory,
  safeHref,
  safeImageUrl,
} from "./defaults";
import type {
  GalleryPhoto,
  ProductArt,
  ProductCategoryKey,
  ProductItem,
  ProductVariant,
  ServiceItem,
  ShopCategoryGroup,
  SiteSettings,
} from "./types";

const VALID_CATEGORIES = new Set<ProductCategoryKey>([
  "food",
  "toys",
  "care",
  "wear",
]);

const VALID_ARTS = new Set<ProductArt>([
  "pouch",
  "bone",
  "rope",
  "ball",
  "bottle",
  "brush",
  "jar",
  "bandana",
  "sweater",
  "bow",
]);

function normalizeStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter(Boolean);
}

function normalizeVariants(val: unknown): ProductVariant[] {
  if (!Array.isArray(val)) return [];
  const out: ProductVariant[] = [];
  for (const entry of val) {
    if (entry && typeof entry === "object" && !Array.isArray(entry)) {
      const obj = entry as Record<string, unknown>;
      const label = typeof obj.label === "string" ? obj.label.trim() : "";
      const hex = typeof obj.hex === "string" ? obj.hex.trim() : "#f2c14e";
      if (label) {
        out.push({ label, hex: /^#[0-9a-fA-F]{3,8}$/.test(hex) ? hex : "#f2c14e" });
      }
    } else if (Array.isArray(entry) && entry.length >= 2) {
      const label = typeof entry[0] === "string" ? entry[0].trim() : "";
      const hex = typeof entry[1] === "string" ? entry[1].trim() : "#f2c14e";
      if (label) {
        out.push({ label, hex: /^#[0-9a-fA-F]{3,8}$/.test(hex) ? hex : "#f2c14e" });
      }
    }
  }
  return out;
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const supabase = createSupabaseClient();
  if (!supabase) return DEFAULT_SITE_SETTINGS;

  try {
    const { data, error } = await supabase
      .from("site_settings")
      .select("offer, contact, hero")
      .eq("id", 1)
      .maybeSingle();

    if (error || !data) return DEFAULT_SITE_SETTINGS;

    const offerRaw = (data.offer || {}) as Partial<SiteSettings["offer"]>;
    const contactRaw = (data.contact || {}) as Partial<SiteSettings["contact"]>;
    const heroRaw = (data.hero || {}) as Partial<SiteSettings["hero"]>;

    return {
      offer: {
        enabled:
          typeof offerRaw.enabled === "boolean"
            ? offerRaw.enabled
            : DEFAULT_SITE_SETTINGS.offer.enabled,
        badge:
          typeof offerRaw.badge === "string" && offerRaw.badge.trim()
            ? offerRaw.badge.trim()
            : DEFAULT_SITE_SETTINGS.offer.badge,
        pill:
          typeof offerRaw.pill === "string" && offerRaw.pill.trim()
            ? offerRaw.pill.trim()
            : DEFAULT_SITE_SETTINGS.offer.pill,
        eyebrow:
          typeof offerRaw.eyebrow === "string" && offerRaw.eyebrow.trim()
            ? offerRaw.eyebrow.trim()
            : DEFAULT_SITE_SETTINGS.offer.eyebrow,
        heading:
          typeof offerRaw.heading === "string" && offerRaw.heading.trim()
            ? offerRaw.heading.trim()
            : DEFAULT_SITE_SETTINGS.offer.heading,
        body:
          typeof offerRaw.body === "string" && offerRaw.body.trim()
            ? offerRaw.body.trim()
            : DEFAULT_SITE_SETTINGS.offer.body,
        ctaLabel:
          typeof offerRaw.ctaLabel === "string" && offerRaw.ctaLabel.trim()
            ? offerRaw.ctaLabel.trim()
            : DEFAULT_SITE_SETTINGS.offer.ctaLabel,
        ctaHref: safeHref(offerRaw.ctaHref, DEFAULT_SITE_SETTINGS.offer.ctaHref),
      },
      contact: {
        phone:
          typeof contactRaw.phone === "string" && contactRaw.phone.trim()
            ? contactRaw.phone.trim()
            : DEFAULT_SITE_SETTINGS.contact.phone,
        email:
          typeof contactRaw.email === "string" && contactRaw.email.trim()
            ? contactRaw.email.trim()
            : DEFAULT_SITE_SETTINGS.contact.email,
        address:
          typeof contactRaw.address === "string" && contactRaw.address.trim()
            ? contactRaw.address.trim()
            : DEFAULT_SITE_SETTINGS.contact.address,
        hours:
          typeof contactRaw.hours === "string" && contactRaw.hours.trim()
            ? contactRaw.hours.trim()
            : DEFAULT_SITE_SETTINGS.contact.hours,
      },
      hero: {
        tagline:
          typeof heroRaw.tagline === "string" && heroRaw.tagline.trim()
            ? heroRaw.tagline.trim()
            : DEFAULT_SITE_SETTINGS.hero.tagline,
      },
    };
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
});

export const getServices = cache(async (): Promise<ServiceItem[]> => {
  const supabase = createSupabaseClient();
  if (!supabase) return DEFAULT_SERVICES;

  try {
    const { data, error } = await supabase
      .from("services")
      .select("id, name, price, unit, items, active, sort_order")
      .eq("active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) return DEFAULT_SERVICES;

    return data.map((row, idx) => ({
      id: typeof row.id === "string" ? row.id : undefined,
      name: typeof row.name === "string" ? row.name : "Service",
      price: Number(row.price) || 0,
      unit: typeof row.unit === "string" ? row.unit : "",
      items: normalizeStringArray(row.items),
      active: Boolean(row.active),
      sortOrder: typeof row.sort_order === "number" ? row.sort_order : idx,
    }));
  } catch {
    return DEFAULT_SERVICES;
  }
});

export const getProducts = cache(async (): Promise<ProductItem[]> => {
  const supabase = createSupabaseClient();
  if (!supabase) return DEFAULT_PRODUCTS;

  try {
    const { data, error } = await supabase
      .from("products")
      .select(
        "id, name, slug, category, price, description, bullets, variants, art, image_url, active, sort_order"
      )
      .eq("active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) return DEFAULT_PRODUCTS;

    const mapped: ProductItem[] = [];
    for (let idx = 0; idx < data.length; idx++) {
      const row = data[idx];
      const cat = String(row.category || "") as ProductCategoryKey;
      if (!VALID_CATEGORIES.has(cat)) continue;

      const artCandidate =
        typeof row.art === "string" ? (row.art as ProductArt) : undefined;
      const art =
        artCandidate && VALID_ARTS.has(artCandidate) ? artCandidate : undefined;
      const variants = normalizeVariants(row.variants);

      mapped.push({
        id: typeof row.id === "string" ? row.id : undefined,
        name: typeof row.name === "string" ? row.name : "Product",
        slug:
          typeof row.slug === "string" && row.slug.trim()
            ? row.slug.trim()
            : `product-${idx}`,
        category: cat,
        price: Number(row.price) || 0,
        description:
          typeof row.description === "string" ? row.description : "",
        bullets: normalizeStringArray(row.bullets).slice(0, 4),
        variants:
          variants.length > 0
            ? variants
            : [{ label: "Classic", hex: "#f2c14e" }],
        art,
        imageUrl: safeImageUrl(row.image_url),
        active: Boolean(row.active),
        sortOrder: typeof row.sort_order === "number" ? row.sort_order : idx,
      });
    }

    return mapped.length > 0 ? mapped : DEFAULT_PRODUCTS;
  } catch {
    return DEFAULT_PRODUCTS;
  }
});

export const getCatalogGroups = cache(
  async (): Promise<ShopCategoryGroup[]> => {
    const products = await getProducts();
    const groups = groupProductsByCategory(products);
    if (groups.length > 0) return groups;
    return groupProductsByCategory(DEFAULT_PRODUCTS);
  }
);

export const getGallery = cache(async (): Promise<GalleryPhoto[]> => {
  const supabase = createSupabaseClient();
  if (!supabase) return DEFAULT_GALLERY;

  try {
    const { data, error } = await supabase
      .from("gallery")
      .select("id, image_url, caption, alt, active, sort_order")
      .eq("active", true)
      .order("sort_order", { ascending: true });

    if (error || !data || data.length === 0) return DEFAULT_GALLERY;

    const mapped: GalleryPhoto[] = [];
    for (let idx = 0; idx < data.length; idx++) {
      const row = data[idx];
      const url = safeImageUrl(row.image_url);
      if (!url) continue;
      mapped.push({
        id: typeof row.id === "string" ? row.id : undefined,
        imageUrl: url,
        caption: typeof row.caption === "string" ? row.caption : "",
        alt:
          typeof row.alt === "string" && row.alt.trim()
            ? row.alt.trim()
            : typeof row.caption === "string"
              ? row.caption
              : "Wag & Wander gallery photo",
        active: Boolean(row.active),
        sortOrder: typeof row.sort_order === "number" ? row.sort_order : idx,
      });
    }

    return mapped.length > 0 ? mapped : DEFAULT_GALLERY;
  } catch {
    return DEFAULT_GALLERY;
  }
});
