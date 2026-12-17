import type { SupabaseClient } from "@supabase/supabase-js";

export interface UploadImageResult {
  publicUrl: string;
  storagePath: string;
}

function loadHtmlImage(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error(`Could not decode image "${file.name}".`));
    };
    img.src = objectUrl;
  });
}

export async function resizeImageToWebP(
  file: File,
  maxWidth = 1600,
  quality = 0.82
): Promise<Blob> {
  if (!file.type.startsWith("image/")) {
    throw new Error(`"${file.name}" is not a supported image file.`);
  }

  let source: {
    width: number;
    height: number;
    draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
    cleanup: () => void;
  };

  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      source = {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      source = await loadHtmlImage(file);
    }
  } else {
    source = await loadHtmlImage(file);
  }

  try {
    const srcW = Math.max(1, source.width);
    const srcH = Math.max(1, source.height);
    const scale = srcW > maxWidth ? maxWidth / srcW : 1;
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Browser canvas is unavailable for image resizing.");
    }

    source.draw(ctx, targetW, targetH);

    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/webp", quality);
    });

    if (!blob) {
      throw new Error("Failed to encode image as WebP.");
    }
    return blob;
  } finally {
    source.cleanup();
  }
}

function safeSlugPart(name: string): string {
  return (
    name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "photo"
  );
}

export async function uploadResizedWebPToStorage(
  supabase: SupabaseClient,
  file: File,
  folder: "gallery" | "products" = "gallery"
): Promise<UploadImageResult> {
  const webpBlob = await resizeImageToWebP(file, 1600, 0.82);
  const rand = Math.random().toString(36).slice(2, 8);
  const baseName = safeSlugPart(file.name);
  const storagePath = `${folder}/${Date.now()}-${rand}-${baseName}.webp`;

  const { error: uploadError } = await supabase.storage
    .from("gallery")
    .upload(storagePath, webpBlob, {
      contentType: "image/webp",
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(
      `Storage upload failed (${uploadError.message}). You can paste an image URL instead.`
    );
  }

  const { data } = supabase.storage.from("gallery").getPublicUrl(storagePath);
  if (!data?.publicUrl) {
    throw new Error(
      "Could not resolve a public Storage URL. You can paste an image URL instead."
    );
  }

  return {
    publicUrl: data.publicUrl,
    storagePath,
  };
}

export async function tryDeleteStorageImageByUrl(
  supabase: SupabaseClient,
  imageUrl: string
): Promise<void> {
  const marker = "/storage/v1/object/public/gallery/";
  const idx = imageUrl.indexOf(marker);
  if (idx === -1) return;
  const rawPath = imageUrl.slice(idx + marker.length).split("?")[0];
  const path = decodeURIComponent(rawPath);
  if (!path) return;
  await supabase.storage.from("gallery").remove([path]);
}
