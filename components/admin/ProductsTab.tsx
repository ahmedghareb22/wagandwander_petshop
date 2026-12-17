"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { PRODUCT_CATEGORIES, safeImageUrl } from "@/lib/defaults";
import { uploadResizedWebPToStorage } from "@/lib/imageUpload";
import { ART } from "@/lib/products";
import type {
  ProductArt,
  ProductCategoryKey,
  ProductVariant,
} from "@/lib/types";

const ART_OPTIONS: ProductArt[] = [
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
];

interface AdminProductRow {
  id: string;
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

interface ProductFormState {
  id: string | null;
  name: string;
  slug: string;
  slugTouched: boolean;
  category: ProductCategoryKey;
  price: string;
  description: string;
  bullets: string[];
  variants: ProductVariant[];
  mediaMode: "art" | "image";
  art: ProductArt;
  imageUrl: string;
  active: boolean;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function emptyForm(): ProductFormState {
  return {
    id: null,
    name: "",
    slug: "",
    slugTouched: false,
    category: "food",
    price: "12",
    description: "",
    bullets: [""],
    variants: [{ label: "Classic", hex: "#f2c14e" }],
    mediaMode: "art",
    art: "pouch",
    imageUrl: "",
    active: true,
  };
}

function formFromRow(row: AdminProductRow): ProductFormState {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    slugTouched: true,
    category: row.category,
    price: String(row.price),
    description: row.description,
    bullets: row.bullets.length > 0 ? row.bullets.slice(0, 4) : [""],
    variants:
      row.variants.length > 0
        ? row.variants
        : [{ label: "Classic", hex: "#f2c14e" }],
    mediaMode: row.imageUrl ? "image" : "art",
    art: row.art || "pouch",
    imageUrl: row.imageUrl || "",
    active: row.active,
  };
}

function normalizeVariantsForAdmin(raw: unknown): ProductVariant[] {
  if (!Array.isArray(raw)) return [];
  const out: ProductVariant[] = [];
  for (const item of raw) {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      const obj = item as Record<string, unknown>;
      const label = typeof obj.label === "string" ? obj.label : "";
      const hex = typeof obj.hex === "string" ? obj.hex : "#f2c14e";
      if (label.trim()) {
        out.push({
          label: label.trim(),
          hex: /^#[0-9a-fA-F]{6}$/.test(hex) ? hex : "#f2c14e",
        });
      }
    }
  }
  return out;
}

export function ProductsTab({
  supabase,
  reloadKey,
}: {
  supabase: SupabaseClient;
  reloadKey: number;
}) {
  const [products, setProducts] = useState<AdminProductRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<
    "all" | ProductCategoryKey
  >("all");

  const [priceDrafts, setPriceDrafts] = useState<Record<string, string>>({});
  const [rowStatus, setRowStatus] = useState<
    Record<string, "idle" | "saving" | "saved" | "error">
  >({});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [reordering, setReordering] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState<ProductFormState>(emptyForm);
  const [formStatus, setFormStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [formError, setFormError] = useState("");
  const [uploadingImg, setUploadingImg] = useState(false);
  const [uploadNotice, setUploadNotice] = useState("");

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setListError("");
    const { data, error } = await supabase
      .from("products")
      .select(
        "id, name, slug, category, price, description, bullets, variants, art, image_url, active, sort_order"
      )
      .order("sort_order", { ascending: true });

    if (error) {
      setListError(error.message);
      setLoading(false);
      return;
    }

    const mapped: AdminProductRow[] = (data || []).map((row, idx) => ({
      id: String(row.id),
      name: typeof row.name === "string" ? row.name : "Product",
      slug: typeof row.slug === "string" ? row.slug : `product-${idx}`,
      category: (row.category || "food") as ProductCategoryKey,
      price: Number(row.price) || 0,
      description: typeof row.description === "string" ? row.description : "",
      bullets: Array.isArray(row.bullets)
        ? row.bullets.filter((b): b is string => typeof b === "string")
        : [],
      variants: normalizeVariantsForAdmin(row.variants),
      art: typeof row.art === "string" ? (row.art as ProductArt) : undefined,
      imageUrl: safeImageUrl(row.image_url),
      active: Boolean(row.active),
      sortOrder: typeof row.sort_order === "number" ? row.sort_order : idx,
    }));

    setProducts(mapped);
    const drafts: Record<string, string> = {};
    for (const p of mapped) drafts[p.id] = String(p.price);
    setPriceDrafts(drafts);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts, reloadKey]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter]);

  const handleSaveInlinePrice = async (item: AdminProductRow) => {
    const raw = priceDrafts[item.id] ?? String(item.price);
    const parsed = Number(raw);
    if (!Number.isFinite(parsed) || parsed < 0) {
      setRowStatus((p) => ({ ...p, [item.id]: "error" }));
      setRowErrors((p) => ({ ...p, [item.id]: "Invalid price" }));
      return;
    }

    setRowStatus((p) => ({ ...p, [item.id]: "saving" }));
    setRowErrors((p) => ({ ...p, [item.id]: "" }));

    const { data: updatedPriceRows, error } = await supabase
      .from("products")
      .update({ price: parsed })
      .eq("id", item.id)
      .select("id");

    if (error || !updatedPriceRows || updatedPriceRows.length === 0) {
      setRowStatus((p) => ({ ...p, [item.id]: "error" }));
      setRowErrors((p) => ({
        ...p,
        [item.id]: error?.message || "Save failed or permission denied.",
      }));
      return;
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, price: parsed } : p))
    );
    setRowStatus((p) => ({ ...p, [item.id]: "saved" }));
  };

  const handleToggleActive = async (item: AdminProductRow, next: boolean) => {
    setRowStatus((p) => ({ ...p, [item.id]: "saving" }));
    setRowErrors((p) => ({ ...p, [item.id]: "" }));

    const { data: toggledRows, error } = await supabase
      .from("products")
      .update({ active: next })
      .eq("id", item.id)
      .select("id");

    if (error || !toggledRows || toggledRows.length === 0) {
      setRowStatus((p) => ({ ...p, [item.id]: "error" }));
      setRowErrors((p) => ({
        ...p,
        [item.id]: error?.message || "Update failed or permission denied.",
      }));
      return;
    }

    setProducts((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, active: next } : p))
    );
    setRowStatus((p) => ({ ...p, [item.id]: "saved" }));
  };

  const handleReorder = async (indexInFiltered: number, dir: -1 | 1) => {
    const targetFilteredIndex = indexInFiltered + dir;
    if (targetFilteredIndex < 0 || targetFilteredIndex >= filtered.length) {
      return;
    }
    const current = filtered[indexInFiltered];
    const neighbor = filtered[targetFilteredIndex];
    if (!current || !neighbor || reordering) return;

    setReordering(true);
    setListError("");

    const orderA = current.sortOrder;
    const orderB = neighbor.sortOrder;
    const nextOrderA = orderA === orderB ? orderB + dir : orderB;
    const nextOrderB = orderA === orderB ? orderA : orderA;

    const [res1, res2] = await Promise.all([
      supabase
        .from("products")
        .update({ sort_order: nextOrderA })
        .eq("id", current.id),
      supabase
        .from("products")
        .update({ sort_order: nextOrderB })
        .eq("id", neighbor.id),
    ]);

    if (res1.error || res2.error) {
      setListError(
        res1.error?.message || res2.error?.message || "Reorder failed."
      );
      setReordering(false);
      return;
    }

    await fetchProducts();
    setReordering(false);
  };

  const handleDelete = async (id: string) => {
    setDeletingId(id);
    setListError("");
    const { data: deletedRows, error } = await supabase
      .from("products")
      .delete()
      .eq("id", id)
      .select("id");
    if (error || !deletedRows || deletedRows.length === 0) {
      setListError(error?.message || "Delete failed or permission denied.");
      setDeletingId(null);
      return;
    }
    setConfirmDeleteId(null);
    setDeletingId(null);
    setProducts((prev) => prev.filter((p) => p.id !== id));
    if (form.id === id) {
      setFormOpen(false);
    }
  };

  const openCreate = () => {
    setForm(emptyForm());
    setFormStatus("idle");
    setFormError("");
    setUploadNotice("");
    setFormOpen(true);
  };

  const openEdit = (item: AdminProductRow) => {
    setForm(formFromRow(item));
    setFormStatus("idle");
    setFormError("");
    setUploadNotice("");
    setFormOpen(true);
  };

  const handleProductImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingImg(true);
    setUploadNotice("");
    setFormError("");
    try {
      const { publicUrl } = await uploadResizedWebPToStorage(
        supabase,
        file,
        "products"
      );
      setForm((prev) => ({
        ...prev,
        mediaMode: "image",
        imageUrl: publicUrl,
      }));
      setUploadNotice("Resized to WebP and uploaded.");
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Upload failed. Paste an image URL below instead."
      );
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveForm = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = form.name.trim();
    const cleanSlug = slugify(form.slug || cleanName);
    const parsedPrice = Number(form.price);

    if (!cleanName) {
      setFormStatus("error");
      setFormError("Product name is required.");
      return;
    }
    if (!cleanSlug) {
      setFormStatus("error");
      setFormError("Product slug is required.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setFormStatus("error");
      setFormError("Price must be 0 or greater.");
      return;
    }

    const cleanBullets = form.bullets
      .map((b) => b.trim())
      .filter(Boolean)
      .slice(0, 4);

    const cleanVariants = form.variants
      .map((v) => ({
        label: v.label.trim(),
        hex: /^#[0-9a-fA-F]{6}$/.test(v.hex) ? v.hex : "#f2c14e",
      }))
      .filter((v) => Boolean(v.label));

    const safeImg =
      form.mediaMode === "image" ? safeImageUrl(form.imageUrl) : undefined;
    if (form.mediaMode === "image" && form.imageUrl.trim() && !safeImg) {
      setFormStatus("error");
      setFormError("Image URL must start with https://, http://, or /.");
      return;
    }

    setFormStatus("saving");
    setFormError("");

    const maxSort = products.reduce(
      (max, p) => Math.max(max, p.sortOrder),
      -1
    );

    const rowPayload = {
      name: cleanName,
      slug: cleanSlug,
      category: form.category,
      price: parsedPrice,
      description: form.description.trim(),
      bullets: cleanBullets,
      variants:
        cleanVariants.length > 0
          ? cleanVariants
          : [{ label: "Classic", hex: "#f2c14e" }],
      art: form.mediaMode === "art" ? form.art : null,
      image_url: form.mediaMode === "image" ? safeImg || null : null,
      active: form.active,
    };

    if (form.id) {
      const { data: savedRows, error } = await supabase
        .from("products")
        .update(rowPayload)
        .eq("id", form.id)
        .select("id");
      if (error || !savedRows || savedRows.length === 0) {
        setFormStatus("error");
        setFormError(error?.message || "Save failed or permission denied.");
        return;
      }
    } else {
      const { error } = await supabase
        .from("products")
        .insert({ ...rowPayload, sort_order: maxSort + 1 });
      if (error) {
        setFormStatus("error");
        setFormError(error.message);
        return;
      }
    }

    await fetchProducts();
    setFormStatus("saved");
    setFormOpen(false);
  };

  if (loading) {
    return (
      <div className="adm-card">
        <p>Loading products…</p>
      </div>
    );
  }

  return (
    <div className="adm-card">
      <div className="adm-head">
        <div>
          <h2>Products</h2>
          <p className="adm-note">
            Search, filter, update prices inline, toggle visibility, or reorder.
          </p>
        </div>
        <button type="button" className="btn sm" onClick={openCreate}>
          + Add product
        </button>
      </div>

      {formOpen ? (
        <form className="adm-srv" onSubmit={handleSaveForm}>
          <div className="adm-head">
            <h3>{form.id ? `Edit "${form.name}"` : "New product"}</h3>
            <button
              type="button"
              className="adm-mini"
              onClick={() => setFormOpen(false)}
            >
              Close
            </button>
          </div>

          <div className="adm-grid2">
            <label className="fld">
              <span>Name</span>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => {
                  const nextName = e.target.value;
                  setForm((p) => ({
                    ...p,
                    name: nextName,
                    slug: p.slugTouched ? p.slug : slugify(nextName),
                  }));
                }}
              />
            </label>

            <label className="fld">
              <span>Slug (unique URL ID)</span>
              <input
                type="text"
                required
                value={form.slug}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    slug: e.target.value,
                    slugTouched: true,
                  }))
                }
              />
            </label>

            <label className="fld">
              <span>Category</span>
              <select
                value={form.category}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    category: e.target.value as ProductCategoryKey,
                  }))
                }
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="fld">
              <span>Price ($)</span>
              <input
                type="number"
                min="0"
                step="0.01"
                required
                value={form.price}
                onChange={(e) =>
                  setForm((p) => ({ ...p, price: e.target.value }))
                }
              />
            </label>
          </div>

          <label className="fld">
            <span>Description</span>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) =>
                setForm((p) => ({ ...p, description: e.target.value }))
              }
            />
          </label>

          <div>
            <span className="lbl" style={{ fontWeight: 600, fontSize: ".92em" }}>
              Bullets (up to 4)
            </span>
            <div className="adm-bullets">
              {form.bullets.map((bullet, idx) => (
                <div key={idx} className="adm-bullet-row">
                  <input
                    type="text"
                    placeholder={`Bullet ${idx + 1}`}
                    value={bullet}
                    onChange={(e) => {
                      const next = [...form.bullets];
                      next[idx] = e.target.value;
                      setForm((p) => ({ ...p, bullets: next }));
                    }}
                  />
                  <button
                    type="button"
                    className="adm-mini danger"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        bullets: p.bullets.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label={`Remove bullet ${idx + 1}`}
                  >
                    ×
                  </button>
                </div>
              ))}
              {form.bullets.length < 4 ? (
                <div>
                  <button
                    type="button"
                    className="adm-mini"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        bullets: [...p.bullets, ""],
                      }))
                    }
                  >
                    + Add bullet
                  </button>
                </div>
              ) : null}
            </div>
          </div>

          <div>
            <span className="lbl" style={{ fontWeight: 600, fontSize: ".92em" }}>
              Variants (label + color)
            </span>
            <div className="adm-var-list">
              {form.variants.map((variant, idx) => (
                <div key={idx} className="adm-var-row">
                  <input
                    type="text"
                    placeholder="Variant label (e.g. Peanut Butter)"
                    value={variant.label}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx] = { ...variant, label: e.target.value };
                      setForm((p) => ({ ...p, variants: next }));
                    }}
                  />
                  <input
                    type="color"
                    aria-label={`Color for ${variant.label || `variant ${idx + 1}`}`}
                    value={variant.hex}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx] = { ...variant, hex: e.target.value };
                      setForm((p) => ({ ...p, variants: next }));
                    }}
                  />
                  <input
                    type="text"
                    className="adm-var-hex"
                    aria-label="Hex color"
                    value={variant.hex}
                    onChange={(e) => {
                      const next = [...form.variants];
                      next[idx] = { ...variant, hex: e.target.value };
                      setForm((p) => ({ ...p, variants: next }));
                    }}
                  />
                  <button
                    type="button"
                    className="adm-mini danger"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        variants: p.variants.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label={`Remove variant ${idx + 1}`}
                  >
                    ×
                  </button>
                </div>
              ))}
              <div>
                <button
                  type="button"
                  className="adm-mini"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      variants: [
                        ...p.variants,
                        { label: "", hex: "#f0821f" },
                      ],
                    }))
                  }
                >
                  + Add variant
                </button>
              </div>
            </div>
          </div>

          <div>
            <span className="lbl" style={{ fontWeight: 600, fontSize: ".92em" }}>
              Artwork or uploaded photo
            </span>
            <div className="adm-mode">
              <button
                type="button"
                className={`adm-mini${form.mediaMode === "art" ? " primary" : ""}`}
                onClick={() => setForm((p) => ({ ...p, mediaMode: "art" }))}
              >
                Use art illustration
              </button>
              <button
                type="button"
                className={`adm-mini${form.mediaMode === "image" ? " primary" : ""}`}
                onClick={() => setForm((p) => ({ ...p, mediaMode: "image" }))}
              >
                Upload photo / image URL
              </button>
            </div>

            {form.mediaMode === "art" ? (
              <label className="fld" style={{ marginBottom: 0 }}>
                <span>Art type</span>
                <select
                  value={form.art}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      art: e.target.value as ProductArt,
                    }))
                  }
                >
                  {ART_OPTIONS.map((artKey) => (
                    <option key={artKey} value={artKey}>
                      {artKey}
                    </option>
                  ))}
                </select>
              </label>
            ) : (
              <div className="adm-drop">
                <label className="fld" style={{ marginBottom: 0 }}>
                  <span>Upload image (auto-resized to 1600px WebP)</span>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={uploadingImg}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = "";
                      void handleProductImageUpload(f);
                    }}
                  />
                </label>
                {uploadingImg ? (
                  <p className="adm-note">Resizing and uploading image…</p>
                ) : null}
                {uploadNotice ? (
                  <p className="adm-status ok">{uploadNotice}</p>
                ) : null}
                <label className="fld" style={{ marginBottom: 0 }}>
                  <span>Image URL (auto-filled on upload, or paste URL)</span>
                  <input
                    type="text"
                    placeholder="https://..."
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, imageUrl: e.target.value }))
                    }
                  />
                </label>
              </div>
            )}
          </div>

          <label className="adm-toggle">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) =>
                setForm((p) => ({ ...p, active: e.target.checked }))
              }
            />
            <span>Active on shop</span>
          </label>

          <div className="adm-foot">
            <div>
              {formStatus === "error" ? (
                <span className="adm-status err">{formError}</span>
              ) : formError ? (
                <span className="adm-status err">{formError}</span>
              ) : null}
            </div>
            <div className="adm-actions">
              <button
                type="button"
                className="adm-mini"
                onClick={() => setFormOpen(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn sm"
                disabled={formStatus === "saving" || uploadingImg}
              >
                {formStatus === "saving"
                  ? "Saving…"
                  : form.id
                    ? "Save product"
                    : "Create product"}
              </button>
            </div>
          </div>
        </form>
      ) : null}

      <div className="adm-filters">
        <label className="fld">
          <span>Search products</span>
          <input
            type="search"
            placeholder="Name, slug, or description…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        <label className="fld">
          <span>Category</span>
          <select
            value={categoryFilter}
            onChange={(e) =>
              setCategoryFilter(e.target.value as "all" | ProductCategoryKey)
            }
          >
            <option value="all">All categories</option>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c.key} value={c.key}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <span className="adm-note">
          {filtered.length} of {products.length}
        </span>
      </div>

      {listError ? <p className="adm-status err">{listError}</p> : null}

      {products.length === 0 ? (
        <p className="adm-note">
          No products in Supabase yet. Click <b>Load defaults</b> above or{" "}
          <b>+ Add product</b>.
        </p>
      ) : filtered.length === 0 ? (
        <p className="adm-note">No products match your search/filter.</p>
      ) : (
        <div className="adm-list">
          {filtered.map((item, idx) => {
            const st = rowStatus[item.id] || "idle";
            const err = rowErrors[item.id] || "";
            const drawArt = item.art ? ART[item.art] : ART.pouch;
            const thumbColor = item.variants[0]?.hex || "#f2c14e";
            const isConfirming = confirmDeleteId === item.id;

            return (
              <div key={item.id} style={{ display: "grid", gap: "8px" }}>
                <div className="adm-row">
                  <div className="adm-thumb">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.name} />
                    ) : (
                      <svg
                        viewBox="0 0 200 240"
                        width="44"
                        height="52"
                        aria-hidden="true"
                      >
                        {drawArt(thumbColor)}
                      </svg>
                    )}
                  </div>

                  <div style={{ minWidth: 0 }}>
                    <b style={{ display: "block", wordBreak: "break-word" }}>
                      {item.name}
                    </b>
                    <span className="adm-note">
                      {item.category} · /{item.slug}
                    </span>
                    {st === "saved" ? (
                      <div className="adm-status ok">Saved</div>
                    ) : st === "error" ? (
                      <div className="adm-status err">{err}</div>
                    ) : null}
                  </div>

                  <div className="adm-inline-price">
                    <span>$</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      aria-label={`Price for ${item.name}`}
                      value={priceDrafts[item.id] ?? String(item.price)}
                      onChange={(e) => {
                        const v = e.target.value;
                        setPriceDrafts((p) => ({ ...p, [item.id]: v }));
                        setRowStatus((p) => ({ ...p, [item.id]: "idle" }));
                      }}
                    />
                    <button
                      type="button"
                      className="adm-mini primary"
                      disabled={st === "saving"}
                      onClick={() => void handleSaveInlinePrice(item)}
                    >
                      {st === "saving" ? "…" : "Save"}
                    </button>
                  </div>

                  <label className="adm-toggle">
                    <input
                      type="checkbox"
                      checked={item.active}
                      disabled={st === "saving"}
                      onChange={(e) =>
                        void handleToggleActive(item, e.target.checked)
                      }
                    />
                    <span>Active</span>
                  </label>

                  <div className="adm-row-btns">
                    <button
                      type="button"
                      className="adm-mini"
                      disabled={idx === 0 || reordering}
                      onClick={() => void handleReorder(idx, -1)}
                      aria-label={`Move ${item.name} up`}
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      className="adm-mini"
                      disabled={idx === filtered.length - 1 || reordering}
                      onClick={() => void handleReorder(idx, 1)}
                      aria-label={`Move ${item.name} down`}
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      className="adm-mini"
                      onClick={() => openEdit(item)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="adm-mini danger"
                      onClick={() => setConfirmDeleteId(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {isConfirming ? (
                  <div className="adm-confirm" role="alert">
                    <span>
                      Delete <b>{item.name}</b> permanently?
                    </span>
                    <div className="adm-confirm-btns">
                      <button
                        type="button"
                        className="adm-mini"
                        onClick={() => setConfirmDeleteId(null)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="adm-mini danger"
                        disabled={deletingId === item.id}
                        onClick={() => void handleDelete(item.id)}
                      >
                        {deletingId === item.id
                          ? "Deleting…"
                          : "Confirm delete"}
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
