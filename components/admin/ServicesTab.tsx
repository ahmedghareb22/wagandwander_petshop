"use client";

import { useCallback, useEffect, useState } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";

interface ServiceRow {
  id: string;
  name: string;
  price: string;
  unit: string;
  itemsText: string;
  active: boolean;
  sortOrder: number;
}

type RowStatus = "idle" | "saving" | "saved" | "error";

export function ServicesTab({
  supabase,
  reloadKey,
}: {
  supabase: SupabaseClient;
  reloadKey: number;
}) {
  const [rows, setRows] = useState<ServiceRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [rowStatus, setRowStatus] = useState<Record<string, RowStatus>>({});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});

  const fetchServices = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    const { data, error } = await supabase
      .from("services")
      .select("id, name, price, unit, items, active, sort_order")
      .order("sort_order", { ascending: true });

    if (error) {
      setLoadError(error.message);
      setLoading(false);
      return;
    }

    setRows(
      (data || []).map((row, idx) => ({
        id: String(row.id),
        name: typeof row.name === "string" ? row.name : `Service ${idx + 1}`,
        price: String(row.price ?? 0),
        unit: typeof row.unit === "string" ? row.unit : "",
        itemsText: Array.isArray(row.items) ? row.items.join("\n") : "",
        active: Boolean(row.active),
        sortOrder: typeof row.sort_order === "number" ? row.sort_order : idx,
      }))
    );
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void fetchServices();
  }, [fetchServices, reloadKey]);

  const updateField = (
    id: string,
    patch: Partial<Omit<ServiceRow, "id">>
  ) => {
    setRows((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
    setRowStatus((prev) => ({ ...prev, [id]: "idle" }));
    setRowErrors((prev) => ({ ...prev, [id]: "" }));
  };

  const handleSaveRow = async (row: ServiceRow) => {
    const parsedPrice = Number(row.price);
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setRowStatus((p) => ({ ...p, [row.id]: "error" }));
      setRowErrors((p) => ({
        ...p,
        [row.id]: "Price must be 0 or greater.",
      }));
      return;
    }

    setRowStatus((p) => ({ ...p, [row.id]: "saving" }));
    setRowErrors((p) => ({ ...p, [row.id]: "" }));

    const cleanItems = row.itemsText
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);

    const { data: updatedRows, error } = await supabase
      .from("services")
      .update({
        price: parsedPrice,
        unit: row.unit.trim(),
        items: cleanItems,
        active: row.active,
      })
      .eq("id", row.id)
      .select("id");

    if (error || !updatedRows || updatedRows.length === 0) {
      setRowStatus((p) => ({ ...p, [row.id]: "error" }));
      setRowErrors((p) => ({
        ...p,
        [row.id]: error?.message || "Save failed or permission denied.",
      }));
      return;
    }

    setRowStatus((p) => ({ ...p, [row.id]: "saved" }));
  };

  if (loading) {
    return (
      <div className="adm-card">
        <p>Loading services…</p>
      </div>
    );
  }

  return (
    <div className="adm-card">
      <div className="adm-head">
        <div>
          <h2>Services &amp; prices</h2>
          <p className="adm-note">
            Edit prices, units, included bullets (one per line), and visibility.
          </p>
        </div>
      </div>

      {loadError ? <p className="adm-status err">{loadError}</p> : null}

      {rows.length === 0 ? (
        <p className="adm-note">
          No services found in Supabase yet. Click <b>Load defaults</b> above
          to populate the 4 default services.
        </p>
      ) : (
        <div className="adm-list">
          {rows.map((row) => {
            const st = rowStatus[row.id] || "idle";
            const err = rowErrors[row.id] || "";
            return (
              <div key={row.id} className="adm-srv">
                <div className="adm-srv-top">
                  <div>
                    <span className="adm-note">Service</span>
                    <h3>{row.name}</h3>
                  </div>

                  <label className="fld">
                    <span>Price ($)</span>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={row.price}
                      onChange={(e) =>
                        updateField(row.id, { price: e.target.value })
                      }
                    />
                  </label>

                  <label className="fld">
                    <span>Unit</span>
                    <input
                      type="text"
                      value={row.unit}
                      onChange={(e) =>
                        updateField(row.id, { unit: e.target.value })
                      }
                    />
                  </label>

                  <label className="adm-toggle">
                    <input
                      type="checkbox"
                      checked={row.active}
                      onChange={(e) =>
                        updateField(row.id, { active: e.target.checked })
                      }
                    />
                    <span>Active</span>
                  </label>
                </div>

                <label className="fld" style={{ marginBottom: 0 }}>
                  <span>Included items (one per line)</span>
                  <textarea
                    rows={3}
                    value={row.itemsText}
                    onChange={(e) =>
                      updateField(row.id, { itemsText: e.target.value })
                    }
                  />
                </label>

                <div className="adm-head">
                  <div>
                    {st === "saved" ? (
                      <span className="adm-status ok">Saved</span>
                    ) : st === "error" ? (
                      <span className="adm-status err">{err}</span>
                    ) : null}
                  </div>
                  <button
                    type="button"
                    className="btn sm"
                    disabled={st === "saving"}
                    onClick={() => void handleSaveRow(row)}
                  >
                    {st === "saving" ? "Saving…" : "Save"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
