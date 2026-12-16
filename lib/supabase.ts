import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import {
  DEFAULT_GALLERY,
  DEFAULT_PRODUCTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
} from "./defaults";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || "";
const supabaseAnonKey =
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim() || "";

let browserClient: SupabaseClient | null = null;

export function isSupabaseConfigured(): boolean {
  return Boolean(supabaseUrl && supabaseAnonKey);
}

export function createSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function getSupabaseBrowserClient(): SupabaseClient | null {
  if (!isSupabaseConfigured()) return null;
  if (typeof window === "undefined") {
    return createSupabaseClient();
  }
  if (!browserClient) {
    browserClient = createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
  }
  return browserClient;
}

export function getAdminEmailAllowlist(): string[] {
  const raw = process.env.NEXT_PUBLIC_ADMIN_EMAILS || "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isAllowedAdminEmail(email: string | null | undefined): boolean {
  const normalized = (email || "").trim().toLowerCase();
  if (!normalized) return false;
  const allowlist = getAdminEmailAllowlist();
  if (allowlist.length === 0) return false;
  return allowlist.includes(normalized);
}

export interface SeedResult {
  siteSettingsSeeded: boolean;
  servicesSeeded: number;
  productsSeeded: number;
  gallerySeeded: number;
}

export async function seedIfEmpty(
  client?: SupabaseClient | null
): Promise<SeedResult> {
  const supabase = client || getSupabaseBrowserClient();
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY."
    );
  }

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (sessionError || !session) {
    throw new Error("Admin session required to seed data.");
  }

  const result: SeedResult = {
    siteSettingsSeeded: false,
    servicesSeeded: 0,
    productsSeeded: 0,
    gallerySeeded: 0,
  };

  // 1. site_settings (single row id = 1)
  const { data: existingSettings, error: settingsReadErr } = await supabase
    .from("site_settings")
    .select("id")
    .eq("id", 1)
    .maybeSingle();

  if (settingsReadErr) {
    throw new Error(`Failed reading site_settings: ${settingsReadErr.message}`);
  }

  if (!existingSettings) {
    const { error: settingsInsertErr } = await supabase
      .from("site_settings")
      .insert({
        id: 1,
        offer: DEFAULT_SITE_SETTINGS.offer,
        contact: DEFAULT_SITE_SETTINGS.contact,
        hero: DEFAULT_SITE_SETTINGS.hero,
      });

    if (settingsInsertErr) {
      throw new Error(
        `Failed seeding site_settings: ${settingsInsertErr.message}`
      );
    }
    result.siteSettingsSeeded = true;
  }

  // 2. services
  const { count: servicesCount, error: servicesCountErr } = await supabase
    .from("services")
    .select("id", { count: "exact", head: true });

  if (servicesCountErr) {
    throw new Error(`Failed checking services: ${servicesCountErr.message}`);
  }

  if (!servicesCount || servicesCount === 0) {
    const rows = DEFAULT_SERVICES.map((s) => ({
      name: s.name,
      price: s.price,
      unit: s.unit,
      items: s.items,
      active: s.active,
      sort_order: s.sortOrder,
    }));
    const { error: servicesInsertErr } = await supabase
      .from("services")
      .insert(rows);
    if (servicesInsertErr) {
      throw new Error(`Failed seeding services: ${servicesInsertErr.message}`);
    }
    result.servicesSeeded = rows.length;
  }

  // 3. products
  const { count: productsCount, error: productsCountErr } = await supabase
    .from("products")
    .select("id", { count: "exact", head: true });

  if (productsCountErr) {
    throw new Error(`Failed checking products: ${productsCountErr.message}`);
  }

  if (!productsCount || productsCount === 0) {
    const rows = DEFAULT_PRODUCTS.map((p) => ({
      name: p.name,
      slug: p.slug,
      category: p.category,
      price: p.price,
      description: p.description,
      bullets: p.bullets.slice(0, 4),
      variants: p.variants,
      art: p.art || null,
      image_url: p.imageUrl || null,
      active: p.active,
      sort_order: p.sortOrder,
    }));
    const { error: productsInsertErr } = await supabase
      .from("products")
      .insert(rows);
    if (productsInsertErr) {
      throw new Error(`Failed seeding products: ${productsInsertErr.message}`);
    }
    result.productsSeeded = rows.length;
  }

  // 4. gallery
  const { count: galleryCount, error: galleryCountErr } = await supabase
    .from("gallery")
    .select("id", { count: "exact", head: true });

  if (galleryCountErr) {
    throw new Error(`Failed checking gallery: ${galleryCountErr.message}`);
  }

  if (!galleryCount || galleryCount === 0) {
    const rows = DEFAULT_GALLERY.map((g) => ({
      image_url: g.imageUrl,
      caption: g.caption,
      alt: g.alt,
      active: g.active,
      sort_order: g.sortOrder,
    }));
    const { error: galleryInsertErr } = await supabase
      .from("gallery")
      .insert(rows);
    if (galleryInsertErr) {
      throw new Error(`Failed seeding gallery: ${galleryInsertErr.message}`);
    }
    result.gallerySeeded = rows.length;
  }

  return result;
}
