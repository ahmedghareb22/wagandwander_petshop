import * as THREE from "three";
import type { ArtKey } from "./products";

export const CARD_CANVAS_W = 800;
export const CARD_CANVAS_H = 960;

export function slugifyProduct(s: string): string {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getProductImageUrls(
  productName: string,
  variantName: string
): { front: string; back: string } {
  const slug = slugifyProduct(productName);
  const vSlug = slugifyProduct(variantName);
  return {
    front: `/assets/products/${slug}-${vSlug}-front.webp`,
    back: `/assets/products/${slug}-${vSlug}-back.webp`,
  };
}

export function isProduct3D(
  _productName: string,
  art?: ArtKey,
  imageUrl?: string
): boolean {
  if (imageUrl) return false;
  if (art === undefined) return true;
  return Boolean(art);
}

export function isPrototype3D(
  productName: string,
  art?: ArtKey,
  imageUrl?: string
): boolean {
  return isProduct3D(productName, art, imageUrl);
}

export interface WebGLProbeResult {
  supported: boolean;
  isSoftwareGl: boolean;
}

export function detectWebGLSupport(): WebGLProbeResult {
  if (typeof document === "undefined") {
    return { supported: false, isSoftwareGl: true };
  }
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl2") as WebGL2RenderingContext | null) ||
      (canvas.getContext("webgl") as WebGLRenderingContext | null);
    if (!gl) return { supported: false, isSoftwareGl: true };
    const ext = gl.getExtension("WEBGL_debug_renderer_info");
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || "");
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    const isSoftwareGl =
      /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return { supported: true, isSoftwareGl };
  } catch {
    return { supported: false, isSoftwareGl: true };
  }
}

export interface SilhouetteMask {
  width: number;
  height: number;
  // Normalized distance inside opaque silhouette [0..1]
  dist: Float32Array;
  // Per-row horizontal bounds [uMin, uMax] for cylindrical bottle shaping
  rowBounds: Float32Array;
  // Bounding box in normalized UV space [0..1]
  uMin: number;
  uMax: number;
  vMin: number;
  vMax: number;
  // Center & radius for sphere cutouts (in normalized UV space)
  cx: number;
  cy: number;
  radiusU: number;
  radiusV: number;
}

const MASK_W = 72;
const MASK_H = 86;

export function extractSilhouetteMask(
  image: HTMLImageElement | HTMLCanvasElement | ImageBitmap
): SilhouetteMask {
  const canvas = document.createElement("canvas");
  canvas.width = MASK_W;
  canvas.height = MASK_H;
  const ctx = canvas.getContext("2d");
  const dist = new Float32Array(MASK_W * MASK_H);
  const rowBounds = new Float32Array(MASK_H * 2);

  if (!ctx) {
    dist.fill(1);
    for (let y = 0; y < MASK_H; y++) {
      rowBounds[y * 2] = 0.2;
      rowBounds[y * 2 + 1] = 0.8;
    }
    return {
      width: MASK_W,
      height: MASK_H,
      dist,
      rowBounds,
      uMin: 0.2,
      uMax: 0.8,
      vMin: 0.1,
      vMax: 0.9,
      cx: 0.5,
      cy: 0.5,
      radiusU: 0.35,
      radiusV: 0.3,
    };
  }

  ctx.clearRect(0, 0, MASK_W, MASK_H);
  ctx.drawImage(image, 0, 0, MASK_W, MASK_H);
  const pixels = ctx.getImageData(0, 0, MASK_W, MASK_H).data;

  const inside = new Uint8Array(MASK_W * MASK_H);
  const dt = new Float32Array(MASK_W * MASK_H);
  let minX = MASK_W;
  let maxX = -1;
  let minY = MASK_H;
  let maxY = -1;

  for (let y = 0; y < MASK_H; y++) {
    let rMinX = MASK_W;
    let rMaxX = -1;
    for (let x = 0; x < MASK_W; x++) {
      const idx = y * MASK_W + x;
      const alpha = pixels[idx * 4 + 3];
      if (alpha >= 120) {
        inside[idx] = 1;
        dt[idx] = 1e6;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (x < rMinX) rMinX = x;
        if (x > rMaxX) rMaxX = x;
      }
    }
    // Store v-flipped row index (bottom=0, top=MASK_H-1) to match UV.y
    const vy = MASK_H - 1 - y;
    if (rMaxX >= rMinX) {
      rowBounds[vy * 2] = (rMinX + 0.5) / MASK_W;
      rowBounds[vy * 2 + 1] = (rMaxX + 0.5) / MASK_W;
    } else {
      rowBounds[vy * 2] = 0.5;
      rowBounds[vy * 2 + 1] = 0.5;
    }
  }

  // Two-pass Euclidean/Chamfer distance transform from outer transparent border
  const SQRT2 = 1.4142;
  for (let y = 0; y < MASK_H; y++) {
    for (let x = 0; x < MASK_W; x++) {
      const idx = y * MASK_W + x;
      if (!inside[idx]) continue;
      let d = dt[idx];
      if (x > 0) d = Math.min(d, dt[idx - 1] + 1);
      if (y > 0) d = Math.min(d, dt[idx - MASK_W] + 1);
      if (x > 0 && y > 0) d = Math.min(d, dt[idx - MASK_W - 1] + SQRT2);
      if (x < MASK_W - 1 && y > 0) d = Math.min(d, dt[idx - MASK_W + 1] + SQRT2);
      dt[idx] = d;
    }
  }
  let maxDist = 1;
  for (let y = MASK_H - 1; y >= 0; y--) {
    for (let x = MASK_W - 1; x >= 0; x--) {
      const idx = y * MASK_W + x;
      if (!inside[idx]) continue;
      let d = dt[idx];
      if (x < MASK_W - 1) d = Math.min(d, dt[idx + 1] + 1);
      if (y < MASK_H - 1) d = Math.min(d, dt[idx + MASK_W] + 1);
      if (x < MASK_W - 1 && y < MASK_H - 1)
        d = Math.min(d, dt[idx + MASK_W + 1] + SQRT2);
      if (x > 0 && y < MASK_H - 1)
        d = Math.min(d, dt[idx + MASK_W - 1] + SQRT2);
      dt[idx] = d;
      if (d > maxDist) maxDist = d;
    }
  }

  // Write UV-indexed (v bottom-to-top) normalized distance map
  for (let y = 0; y < MASK_H; y++) {
    const vy = MASK_H - 1 - y;
    for (let x = 0; x < MASK_W; x++) {
      dist[vy * MASK_W + x] = Math.min(1, dt[y * MASK_W + x] / maxDist);
    }
  }

  const uMin = maxX >= minX ? minX / MASK_W : 0.2;
  const uMax = maxX >= minX ? (maxX + 1) / MASK_W : 0.8;
  const vTop = maxY >= minY ? minY / MASK_H : 0.1;
  const vBot = maxY >= minY ? (maxY + 1) / MASK_H : 0.9;
  const vMin = 1 - vBot;
  const vMax = 1 - vTop;

  return {
    width: MASK_W,
    height: MASK_H,
    dist,
    rowBounds,
    uMin,
    uMax,
    vMin,
    vMax,
    cx: (uMin + uMax) * 0.5,
    cy: (vMin + vMax) * 0.5,
    radiusU: Math.max(0.08, (uMax - uMin) * 0.5),
    radiusV: Math.max(0.08, (vMax - vMin) * 0.5),
  };
}

function sampleDist(mask: SilhouetteMask, u: number, v: number): number {
  const fx = THREE.MathUtils.clamp(u, 0, 1) * (mask.width - 1);
  const fy = THREE.MathUtils.clamp(v, 0, 1) * (mask.height - 1);
  const x0 = Math.floor(fx);
  const y0 = Math.floor(fy);
  const x1 = Math.min(mask.width - 1, x0 + 1);
  const y1 = Math.min(mask.height - 1, y0 + 1);
  const tx = fx - x0;
  const ty = fy - y0;
  const d00 = mask.dist[y0 * mask.width + x0];
  const d10 = mask.dist[y0 * mask.width + x1];
  const d01 = mask.dist[y1 * mask.width + x0];
  const d11 = mask.dist[y1 * mask.width + x1];
  return (
    (d00 * (1 - tx) + d10 * tx) * (1 - ty) +
    (d01 * (1 - tx) + d11 * tx) * ty
  );
}

function sampleRowBounds(mask: SilhouetteMask, v: number): [number, number] {
  const fy = THREE.MathUtils.clamp(v, 0, 1) * (mask.height - 1);
  const y0 = Math.floor(fy);
  const y1 = Math.min(mask.height - 1, y0 + 1);
  const t = fy - y0;
  const l = mask.rowBounds[y0 * 2] * (1 - t) + mask.rowBounds[y1 * 2] * t;
  const r =
    mask.rowBounds[y0 * 2 + 1] * (1 - t) + mask.rowBounds[y1 * 2 + 1] * t;
  return [l, r];
}

const smoothstep = (e0: number, e1: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/**
 * Builds a shared double-sided BufferGeometry for a product cutout:
 * - Group 0: front surface (+Z bulge) with front UVs (u, v)
 * - Group 1: back surface (-Z bulge) with horizontally mirrored UVs (1 - u, v)
 * Front & back edges pinch tightly to z = 0 right along the product's alpha silhouette
 * so rotating 90 deg edge-on shows zero gap or floating split planes.
 */
export function buildDoubleSidedProductGeometry(
  art: ArtKey,
  mask: SilhouetteMask
): THREE.BufferGeometry {
  if (art === "ball") {
    return buildSphereBallGeometry(mask);
  }

  const segX = 32;
  const segY = 40;
  const cols = segX + 1;
  const rows = segY + 1;
  const vertsPerSide = cols * rows;

  const positions = new Float32Array(vertsPerSide * 2 * 3);
  const uvs = new Float32Array(vertsPerSide * 2 * 2);
  const frontIndices: number[] = [];
  const backIndices: number[] = [];

  const vSpan = Math.max(0.1, mask.vMax - mask.vMin);
  const uSpan = Math.max(0.1, mask.uMax - mask.uMin);

  // Depth amplitude in CARD_CANVAS coordinates (800 x 960)
  for (let iy = 0; iy < rows; iy++) {
    const v = iy / segY;
    const y = (v - 0.5) * CARD_CANVAS_H;
    const vRel = (v - mask.vMin) / vSpan;
    const [rowU0, rowU1] = sampleRowBounds(mask, v);
    const rowHalfW = Math.max(0.01, (rowU1 - rowU0) * 0.5);
    const rowCenterU = (rowU0 + rowU1) * 0.5;

    for (let ix = 0; ix < cols; ix++) {
      const u = ix / segX;
      const x = (u - 0.5) * CARD_CANVAS_W;

      let zDepth = 0;
      const d = sampleDist(mask, u, v);

      if (art === "pouch") {
        // Stand-up pouch: flat crimped seal band at top (vRel > 0.79), gusset belly toward lower body
        const sealPinch = 1 - smoothstep(0.79, 0.87, vRel) * 0.86;
        const gussetFill =
          0.62 +
          0.38 *
            smoothstep(0.0, 0.35, vRel) *
            (1 - smoothstep(0.35, 0.85, vRel));
        const profile = Math.pow(d, 0.62);
        zDepth = profile * sealPinch * gussetFill * 86;
      } else if (art === "bottle" || art === "jar") {
        // Cylindrical cross-section matched to horizontal row width (smoothly zero at silhouette edges)
        const dx = (u - rowCenterU) / rowHalfW;
        const cyl = Math.sqrt(Math.max(0, 1 - dx * dx));
        // Gentle cap shoulder rounding so cap & body meet seamlessly
        const edgeFade = smoothstep(0.0, 0.14, d);
        const capScale = art === "jar" ? 0.56 : 0.78;
        zDepth = cyl * edgeFade * (rowHalfW * CARD_CANVAS_W * capScale);
      } else if (art === "bandana") {
        // Folded soft cotton triangle: crisp subtle thickness
        const profile = Math.pow(d, 0.72);
        zDepth = profile * THREE.MathUtils.clamp(uSpan * CARD_CANVAS_W * 0.05, 16, 26);
      } else if (art === "sweater") {
        // Knit sweater: cozy moderate thickness without ballooning
        const profile = Math.pow(d, 0.68);
        zDepth = profile * THREE.MathUtils.clamp(uSpan * CARD_CANVAS_W * 0.065, 24, 40);
      } else if (art === "bow") {
        // Cushioned collar bow tie
        const profile = Math.pow(d, 0.64);
        zDepth = profile * THREE.MathUtils.clamp(uSpan * CARD_CANVAS_W * 0.09, 22, 38);
      } else {
        // Soft sculptural pillow/rounded profile for chews, plush bones, braided rope, and brush
        const profile = Math.pow(d, 0.62);
        zDepth = profile * THREE.MathUtils.clamp(uSpan * CARD_CANVAS_W * 0.14, 32, 50);
      }

      // Front vertex
      const fi = iy * cols + ix;
      positions[fi * 3] = x;
      positions[fi * 3 + 1] = y;
      positions[fi * 3 + 2] = zDepth;
      uvs[fi * 2] = u;
      uvs[fi * 2 + 1] = v;

      // Back vertex (mirrored U so back label reads cleanly at 180 deg)
      const bi = vertsPerSide + fi;
      positions[bi * 3] = x;
      positions[bi * 3 + 1] = y;
      positions[bi * 3 + 2] = -zDepth;
      uvs[bi * 2] = 1 - u;
      uvs[bi * 2 + 1] = v;
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * cols + ix;
      const b = a + 1;
      const c = a + cols;
      const d = c + 1;

      // Front triangles (+Z)
      frontIndices.push(a, b, d, a, d, c);

      // Back triangles (reversed winding -> outward normal -Z)
      const ba = vertsPerSide + a;
      const bb = vertsPerSide + b;
      const bc = vertsPerSide + c;
      const bd = vertsPerSide + d;
      backIndices.push(ba, bd, bb, ba, bc, bd);
    }
  }

  const allIndices = new Uint32Array(frontIndices.length + backIndices.length);
  allIndices.set(frontIndices, 0);
  allIndices.set(backIndices, frontIndices.length);

  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  geo.setIndex(new THREE.BufferAttribute(allIndices, 1));
  geo.addGroup(0, frontIndices.length, 0);
  geo.addGroup(frontIndices.length, backIndices.length, 1);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Builds a true 3D SphereGeometry mapped cleanly with azimuthal equidistant projection
 * onto the circular ball cutout in the WebP texture so there are zero polar holes or edge tearing.
 */
function buildSphereBallGeometry(mask: SilhouetteMask): THREE.BufferGeometry {
  const radiusPx = ((mask.radiusU * CARD_CANVAS_W + mask.radiusV * CARD_CANVAS_H) * 0.5) * 0.99;
  const sphere = new THREE.SphereGeometry(radiusPx, 48, 36);
  const pos = sphere.attributes.position;
  const uv = sphere.attributes.uv;
  const count = pos.count;

  // Offset slightly to match the exact vertical center of the cutout inside 800x960
  const offsetX = (mask.cx - 0.5) * CARD_CANVAS_W;
  const offsetY = (mask.cy - 0.5) * CARD_CANVAS_H;

  const rU = mask.radiusU * 0.955;
  const rV = mask.radiusV * 0.955;

  for (let i = 0; i < count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    const pz = pos.getZ(i);
    const len = Math.sqrt(px * px + py * py + pz * pz) || 1;
    const nx = px / len;
    const ny = py / len;
    const nz = pz / len;

    // Azimuthal projection onto front disc (also seamlessly mirrors onto back hemisphere)
    const xyLen = Math.sqrt(nx * nx + ny * ny);
    const theta = Math.atan2(xyLen, Math.abs(nz));
    const radialFrac = theta / (Math.PI * 0.5); // 0 at pole (+z/-z), 1 at equator
    const dirX = xyLen > 1e-5 ? nx / xyLen : 0;
    const dirY = xyLen > 1e-5 ? ny / xyLen : 0;

    // Keep side seams cleanly continuous around the equator
    const u = THREE.MathUtils.clamp(mask.cx + dirX * radialFrac * rU, 0.01, 0.99);
    const v = THREE.MathUtils.clamp(mask.cy + dirY * radialFrac * rV, 0.01, 0.99);

    pos.setXYZ(i, px + offsetX, py + offsetY, pz);
    uv.setXY(i, u, v);
  }

  pos.needsUpdate = true;
  uv.needsUpdate = true;
  sphere.computeVertexNormals();
  sphere.computeBoundingSphere();
  return sphere;
}

/**
 * Generates a soft radial alpha shadow texture in memory (zero network fetch).
 */
export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const grad = ctx.createRadialGradient(
      size / 2,
      size / 2,
      size * 0.06,
      size / 2,
      size / 2,
      size * 0.48
    );
    grad.addColorStop(0, "rgba(3, 45, 52, 0.42)");
    grad.addColorStop(0.5, "rgba(3, 45, 52, 0.18)");
    grad.addColorStop(1, "rgba(3, 45, 52, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
