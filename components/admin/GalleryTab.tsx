"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { SupabaseClient } from "@supabase/supabase-js";
import { safeImageUrl } from "@/lib/defaults";
import {
  tryDeleteStorageImageByUrl,
  uploadResizedWebPToStorage,
} from "@/lib/imageUpload";

interface GalleryRow {
  id: string;
  imageUrl: string;
  caption: string;
  alt: string;
  active: boolean;
  sortOrder: number;
}

function captionFromFileName(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .replace(/\s+/g, " ")
      .trim() || "Gallery photo"
  );
}

export function GalleryTab({
  supabase,
  reloadKey,
}: {
  supabase: SupabaseClient;
  reloadKey: number;
}) {
  const [photos, setPhotos] = useState<GalleryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [listError, setListError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState("");
  const [uploadError, setUploadError] = useState("");

  const [urlInput, setUrlInput] = useState("");
  const [urlCaption, setUrlCaption] = useState("");
  const [urlAlt, setUrlAlt] = useState("");
  const [addingUrl, setAddingUrl] = useState(false);

  const [rowStatus, setRowStatus] = useState<
    Record<string, "idle" | "saving" | "saved" | "error">
  >({});
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [reordering, setReordering] = useState(false);

  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchGallery = useCallback(async () => {
    setLoading(true);
    setListError("");
    const { data, error } = await supabase
      .from("gallery")
      .select("id, image_url, caption, alt, active, sort_order")
      .order("sort_order", { ascending: true });

    if (error) {
      setListError(error.message);
      setLoading(false);
      return;
    }

    setPhotos(
      (data || []).map((row, idx) => ({
        id: String(row.id),
        imageUrl: typeof row.image_url === "string" ? row.image_url : "",
        caption: typeof row.caption === "string" ? row.caption : "",
        alt: typeof row.alt === "string" ? row.alt : "",
        active: Boolean(row.active),
        sortOrder: typeof row.sort_order === "number" ? row.sort_order : idx,
      }))
    );
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    void fetchGallery();
  }, [fetchGallery, reloadKey]);

  const handleUploadFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const list = Array.from(files);
    setUploading(true);
    setUploadStatus("");
    setUploadError("");

    let nextSort = photos.reduce((m, p) => Math.max(m, p.sortOrder), -1) + 1;
    let uploadedCount = 0;

    try {
      for (let i = 0; i < list.length; i++) {
        const file = list[i];
        setUploadStatus(
          `Resizing & uploading photo ${i + 1} of ${list.length}…`
        );
        const { publicUrl } = await uploadResizedWebPToStorage(
          supabase,
          file,
          "gallery"
        );
        const label = captionFromFileName(file.name);
        const { error } = await supabase.from("gallery").insert({
          image_url: publicUrl,
          caption: label,
          alt: label,
          active: true,
          sort_order: nextSort++,
        });
        if (error) {
          throw new Error(error.message);
        }
        uploadedCount++;
      }

      await fetchGallery();
      setUploadStatus(
        `Uploaded ${uploadedCount} photo${uploadedCount === 1 ? "" : "s"} (resized to WebP).`
      );
    } catch (err) {
      setUploadError(
        err instanceof Error
          ? err.message
          : "Photo upload failed. Use the Image URL option below instead."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAddByUrl = async (e: FormEvent) => {
    e.preventDefault();
    const safeUrl = safeImageUrl(urlInput);
    if (!safeUrl) {
      setUploadError("Please enter a valid image URL (https://, http://, or /).");
      return;
    }

    setAddingUrl(true);
    setUploadError("");
    setUploadStatus("");
    const nextSort = photos.reduce((m, p) => Math.max(m, p.sortOrder), -1) + 1;
    const cleanCaption = urlCaption.trim() || "Gallery photo";
    const cleanAlt = urlAlt.trim() || cleanCaption;

    const { error } = await supabase.from("gallery").insert({
      image_url: safeUrl,
      caption: cleanCaption,
      alt: cleanAlt,
      active: true,
      sort_order: nextSort,
    });

    if (error) {
      setUploadError(error.message);
      setAddingUrl(false);
      return;
    }

    setUrlInput("");
    setUrlCaption("");
    setUrlAlt("");
    await fetchGallery();
    setUploadStatus("Photo added by URL.");
    setAddingUrl(false);
  };

  const updateLocal = (id: string, patch: Partial<GalleryRow>) => {
    setPhotos((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...patch } : p))
    );
    setRowStatus((p) => ({ ...p, [id]: "idle" }));
    setRowErrors((p) => ({ ...p, [id]: "" }));
  };

  const handleSaveRow = async (photo: GalleryRow) => {
    setRowStatus((p) => ({ ...p, [photo.id]: "saving" }));
    setRowErrors((p) => ({ ...p, [photo.id]: "" }));

    const { data: savedRows, error } = await supabase
      .from("gallery")
      .update({
        caption: photo.caption.trim(),
        alt: photo.alt.trim() || photo.caption.trim() || "Wag & Wander photo",
        active: photo.active,
      })
      .eq("id", photo.id)
      .select("id");

    if (error || !savedRows || savedRows.length === 0) {
      setRowStatus((p) => ({ ...p, [photo.id]: "error" }));
      setRowErrors((p) => ({
        ...p,
        [photo.id]: error?.message || "Save failed or permission denied.",
      }));
      return;
    }

    setRowStatus((p) => ({ ...p, [photo.id]: "saved" }));
  };

  const handleToggleActive = async (photo: GalleryRow, next: boolean) => {
    setRowStatus((p) => ({ ...p, [photo.id]: "saving" }));
    setRowErrors((p) => ({ ...p, [photo.id]: "" }));

    const { data: toggledRows, error } = await supabase
      .from("gallery")
      .update({ active: next })
      .eq("id", photo.id)
      .select("id");

    if (error || !toggledRows || toggledRows.length === 0) {
      setRowStatus((p) => ({ ...p, [photo.id]: "error" }));
      setRowErrors((p) => ({
        ...p,
        [photo.id]: error?.message || "Update failed or permission denied.",
      }));
      return;
    }

    setPhotos((prev) =>
      prev.map((p) => (p.id === photo.id ? { ...p, active: next } : p))
    );
    setRowStatus((p) => ({ ...p, [photo.id]: "saved" }));
  };

  const handleReorder = async (index: number, dir: -1 | 1) => {
    const targetIndex = index + dir;
    if (targetIndex < 0 || targetIndex >= photos.length || reordering) return;
    const current = photos[index];
    const neighbor = photos[targetIndex];
    if (!current || !neighbor) return;

    setReordering(true);
    setListError("");

    const orderA = current.sortOrder;
    const orderB = neighbor.sortOrder;
    const nextOrderA = orderA === orderB ? orderB + dir : orderB;
    const nextOrderB = orderA === orderB ? orderA : orderA;

    const [res1, res2] = await Promise.all([
      supabase
        .from("gallery")
        .update({ sort_order: nextOrderA })
        .eq("id", current.id),
      supabase
        .from("gallery")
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

    await fetchGallery();
    setReordering(false);
  };

  const handleDelete = async (photo: GalleryRow) => {
    setDeletingId(photo.id);
    setListError("");
    const { data: deletedRows, error } = await supabase
      .from("gallery")
      .delete()
      .eq("id", photo.id)
      .select("id");
    if (error || !deletedRows || deletedRows.length === 0) {
      setListError(error?.message || "Delete failed or permission denied.");
      setDeletingId(null);
      return;
    }

    try {
      await tryDeleteStorageImageByUrl(supabase, photo.imageUrl);
    } catch {
      // Non-fatal if image came from static assets or external URL
    }

    setConfirmDeleteId(null);
    setDeletingId(null);
    setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
  };

  if (loading) {
    return (
      <div className="adm-card">
        <p>Loading gallery…</p>
      </div>
    );
  }

  return (
    <div className="adm-card">
      <div className="adm-head">
        <div>
          <h2>Gallery</h2>
          <p className="adm-note">
            Upload multiple photos (auto-resized to 1600px WebP), edit captions
            and alt text, toggle visibility, or reorder.
          </p>
        </div>
      </div>

      <div className="adm-drop">
        <label className="fld" style={{ marginBottom: 0 }}>
          <span>Upload photos (select one or multiple images)</span>
          <input
            type="file"
            accept="image/*"
            multiple
            disabled={uploading}
            onChange={(e) => {
              const files = e.target.files;
              void handleUploadFiles(files);
              e.target.value = "";
            }}
          />
        </label>

        {uploadStatus ? <p className="adm-status ok">{uploadStatus}</p> : null}
        {uploadError ? <p className="adm-status err">{uploadError}</p> : null}

        <form onSubmit={handleAddByUrl} className="adm-sub" style={{ paddingTop: "12px" }}>
          <span className="adm-note">
            Or add a photo directly by URL (fallback if Storage is unavailable):
          </span>
          <div className="adm-grid2">
            <label className="fld" style={{ marginBottom: "10px" }}>
              <span>Image URL</span>
              <input
                type="text"
                placeholder="https://... or /assets/img/..."
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
              />
            </label>
            <label className="fld" style={{ marginBottom: "10px" }}>
              <span>Caption</span>
              <input
                type="text"
                placeholder="Sunny yard play"
                value={urlCaption}
                onChange={(e) => setUrlCaption(e.target.value)}
              />
            </label>
          </div>
          <div className="adm-head">
            <label
              className="fld"
              style={{ marginBottom: 0, flex: "1 1 240px" }}
            >
              <span>Alt text</span>
              <input
                type="text"
                placeholder="Two golden retrievers playing in the yard"
                value={urlAlt}
                onChange={(e) => setUrlAlt(e.target.value)}
              />
            </label>
            <button
              type="submit"
              className="btn sm"
              disabled={addingUrl}
              style={{ alignSelf: "flex-end" }}
            >
              {addingUrl ? "Adding…" : "Add by URL"}
            </button>
          </div>
        </form>
      </div>

      {listError ? <p className="adm-status err">{listError}</p> : null}

      {photos.length === 0 ? (
        <p className="adm-note">
          No gallery photos in Supabase yet. Upload photos above or click{" "}
          <b>Load defaults</b>.
        </p>
      ) : (
        <div className="adm-list">
          {photos.map((photo, idx) => {
            const st = rowStatus[photo.id] || "idle";
            const err = rowErrors[photo.id] || "";
            const isConfirming = confirmDeleteId === photo.id;

            return (
              <div key={photo.id} style={{ display: "grid", gap: "8px" }}>
                <div className="adm-gal">
                  <div className="adm-thumb">
                    <img
                      src={safeImageUrl(photo.imageUrl) || "/assets/img/logo.png"}
                      alt={photo.alt || photo.caption || "Gallery thumbnail"}
                    />
                  </div>

                  <div style={{ display: "grid", gap: "10px", minWidth: 0 }}>
                    <div className="adm-gal-fields">
                      <label className="fld" style={{ marginBottom: 0 }}>
                        <span>Caption</span>
                        <input
                          type="text"
                          value={photo.caption}
                          onChange={(e) =>
                            updateLocal(photo.id, { caption: e.target.value })
                          }
                        />
                      </label>
                      <label className="fld" style={{ marginBottom: 0 }}>
                        <span>Alt text</span>
                        <input
                          type="text"
                          value={photo.alt}
                          onChange={(e) =>
                            updateLocal(photo.id, { alt: e.target.value })
                          }
                        />
                      </label>
                    </div>
                    <div className="adm-row-btns">
                      <button
                        type="button"
                        className="adm-mini primary"
                        disabled={st === "saving"}
                        onClick={() => void handleSaveRow(photo)}
                      >
                        {st === "saving" ? "Saving…" : "Save"}
                      </button>
                      <label className="adm-toggle">
                        <input
                          type="checkbox"
                          checked={photo.active}
                          disabled={st === "saving"}
                          onChange={(e) =>
                            void handleToggleActive(photo, e.target.checked)
                          }
                        />
                        <span>Active</span>
                      </label>
                      {st === "saved" ? (
                        <span className="adm-status ok">Saved</span>
                      ) : st === "error" ? (
                        <span className="adm-status err">{err}</span>
                      ) : null}
                    </div>
                  </div>

                  <div className="adm-row-btns">
                    <button
                      type="button"
                      className="adm-mini"
                      disabled={idx === 0 || reordering}
                      onClick={() => void handleReorder(idx, -1)}
                      aria-label={`Move photo ${idx + 1} up`}
                    >
                      Up
                    </button>
                    <button
                      type="button"
                      className="adm-mini"
                      disabled={idx === photos.length - 1 || reordering}
                      onClick={() => void handleReorder(idx, 1)}
                      aria-label={`Move photo ${idx + 1} down`}
                    >
                      Down
                    </button>
                    <button
                      type="button"
                      className="adm-mini danger"
                      onClick={() => setConfirmDeleteId(photo.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {isConfirming ? (
                  <div className="adm-confirm" role="alert">
                    <span>
                      Delete <b>{photo.caption || "this gallery photo"}</b>?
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
                        disabled={deletingId === photo.id}
                        onClick={() => void handleDelete(photo)}
                      >
                        {deletingId === photo.id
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
