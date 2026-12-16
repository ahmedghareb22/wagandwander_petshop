"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import gsap from "gsap";
import type { ArtKey } from "@/lib/products";
import {
  CARD_CANVAS_H,
  CARD_CANVAS_W,
  buildDoubleSidedProductGeometry,
  createContactShadowTexture,
  extractSilhouetteMask,
  getProductImageUrls,
  isPrototype3D,
  slugifyProduct,
} from "@/lib/shop3d";

export interface CarouselSlotDescriptor {
  slotKey: string;
  itemIndex: number;
  productName: string;
  art?: ArtKey;
  imageUrl?: string;
  variantName: string;
  k: number;
  isCenter: boolean;
}

export interface StorySlotDescriptor {
  productName: string;
  art?: ArtKey;
  imageUrl?: string;
  variantName: string;
  storyStep: number;
}

export interface ShopCanvas3DProps {
  carouselSlots: CarouselSlotDescriptor[];
  storySlot: StorySlotDescriptor;
  cardArtElements: Record<string, HTMLElement | null>;
  storyArtElement: HTMLElement | null;
  paused: boolean;
  isSoftwareGl: boolean;
  onReadySlotsChange: (readyKeys: string[]) => void;
}

const FOV_DEG = 38;
const TAN_HALF_FOV = Math.tan(THREE.MathUtils.degToRad(FOV_DEG / 2));

class Shop3DAssetCache {
  private textures = new Map<string, THREE.Texture>();
  private texturePromises = new Map<string, Promise<THREE.Texture>>();
  private geometries = new Map<string, THREE.BufferGeometry>();
  private shadowTex: THREE.CanvasTexture | null = null;
  private maxAniso = 1;

  setMaxAnisotropy(n: number) {
    this.maxAniso = Math.max(1, Math.min(2, n));
  }

  getContactShadowTexture(): THREE.CanvasTexture {
    if (!this.shadowTex) {
      this.shadowTex = createContactShadowTexture();
    }
    return this.shadowTex;
  }

  loadTexture(url: string): Promise<THREE.Texture> {
    const existing = this.textures.get(url);
    if (existing) return Promise.resolve(existing);

    const pending = this.texturePromises.get(url);
    if (pending) return pending;

    const promise = new Promise<THREE.Texture>((resolve, reject) => {
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        const tex = new THREE.Texture(img);
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = this.maxAniso;
        tex.wrapS = THREE.ClampToEdgeWrapping;
        tex.wrapT = THREE.ClampToEdgeWrapping;
        tex.minFilter = THREE.LinearMipmapLinearFilter;
        tex.magFilter = THREE.LinearFilter;
        tex.flipY = true;
        tex.needsUpdate = true;
        this.textures.set(url, tex);
        resolve(tex);
      };
      img.onerror = (err) => {
        this.texturePromises.delete(url);
        reject(err);
      };
      img.src = url;
    });

    this.texturePromises.set(url, promise);
    return promise;
  }

  getOrBuildGeometry(
    productName: string,
    art: ArtKey,
    frontTex: THREE.Texture
  ): THREE.BufferGeometry {
    const key = `${slugifyProduct(productName)}:${art}`;
    const existing = this.geometries.get(key);
    if (existing) return existing;

    const mask = extractSilhouetteMask(frontTex.image as HTMLImageElement);
    const geo = buildDoubleSidedProductGeometry(art, mask);
    this.geometries.set(key, geo);
    return geo;
  }

  disposeAll() {
    this.textures.forEach((t) => t.dispose());
    this.textures.clear();
    this.texturePromises.clear();
    this.geometries.forEach((g) => g.dispose());
    this.geometries.clear();
    if (this.shadowTex) {
      this.shadowTex.dispose();
      this.shadowTex = null;
    }
  }
}

interface SlotGpuBundle {
  productName: string;
  frontMat: THREE.MeshPhysicalMaterial;
  backMat: THREE.MeshPhysicalMaterial;
  ballMat: THREE.MeshPhysicalMaterial;
  frontTex: THREE.Texture | null;
  backTex: THREE.Texture | null;
  geometry: THREE.BufferGeometry | null;
  isBall: boolean;
  readyUrlKey: string;
}

function createProductMaterial(isSoftwareGl: boolean): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.62,
    metalness: 0.0,
    clearcoat: isSoftwareGl ? 0 : 0.16,
    clearcoatRoughness: 0.58,
    alphaTest: 0.32,
    transparent: false,
    side: THREE.FrontSide,
    envMapIntensity: 0.34,
  });
}

function createBallMaterial(isSoftwareGl: boolean): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    roughness: 0.65,
    metalness: 0.0,
    clearcoat: isSoftwareGl ? 0 : 0.14,
    clearcoatRoughness: 0.6,
    alphaTest: 0,
    transparent: false,
    side: THREE.FrontSide,
    envMapIntensity: 0.34,
  });
}

function disposeSlotBundle(b: SlotGpuBundle) {
  b.frontMat.dispose();
  b.backMat.dispose();
  b.ballMat.dispose();
}

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    pmrem.compileEquirectangularShader();
    const room = new RoomEnvironment();
    const envTarget = pmrem.fromScene(room, 0.04);
    scene.environment = envTarget.texture;
    room.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [gl, scene]);

  return (
    <>
      <hemisphereLight args={["#fff8f0", "#7fb5b8", 0.34]} />
      <directionalLight position={[520, 580, 680]} intensity={0.55} color="#fff9f0" />
      <directionalLight position={[-520, -160, 480]} intensity={0.20} color="#e6f4f5" />
    </>
  );
}

interface SceneControllerProps extends ShopCanvas3DProps {
  cache: Shop3DAssetCache;
}

function SceneController({
  carouselSlots,
  storySlot,
  cardArtElements,
  storyArtElement,
  paused,
  isSoftwareGl,
  onReadySlotsChange,
  cache,
}: SceneControllerProps) {
  const { camera, size, gl, invalidate } = useThree();
  const rootGroupRef = useRef<THREE.Group>(null);
  const slotGroupsRef = useRef<Record<string, THREE.Group | null>>({});
  const slotMeshesRef = useRef<Record<string, THREE.Mesh | null>>({});
  const slotShadowsRef = useRef<Record<string, THREE.Mesh | null>>({});
  const slotBundlesRef = useRef<Record<string, SlotGpuBundle>>({});
  const slotStateRef = useRef<
    Record<
      string,
      { z: number; rotY: number; scale: number; initialized: boolean }
    >
  >({});

  const pointerRef = useRef({ x: 0, y: 0, active: false });
  const readySetRef = useRef<Set<string>>(new Set());

  // Sync max anisotropy
  useEffect(() => {
    cache.setMaxAnisotropy(
      isSoftwareGl ? 1 : gl.capabilities.getMaxAnisotropy()
    );
  }, [gl, cache, isSoftwareGl]);

  // Pointer tilt listener only on fine-pointer desktops
  useEffect(() => {
    if (
      typeof window === "undefined" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      pointerRef.current.x = THREE.MathUtils.clamp(nx, -1, 1);
      pointerRef.current.y = THREE.MathUtils.clamp(ny, -1, 1);
      pointerRef.current.active = true;
    };
    const onLeave = () => {
      pointerRef.current.active = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);
    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  // Keep camera aligned: 1 world unit == 1 CSS pixel at z = 0
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.aspect = size.width / Math.max(1, size.height);
    cam.position.set(0, 0, size.height / (2 * TAN_HALF_FOV));
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);

  // All logical slot keys we manage (carousel cards + 1 story slot)
  const desiredSlots = useMemo(() => {
    const list: Array<{
      key: string;
      productName: string;
      art: ArtKey;
      variantName: string;
    }> = [];
    for (const c of carouselSlots) {
      if (isPrototype3D(c.productName, c.art, c.imageUrl) && c.art) {
        list.push({
          key: c.slotKey,
          productName: c.productName,
          art: c.art,
          variantName: c.variantName,
        });
      }
    }
    if (
      isPrototype3D(storySlot.productName, storySlot.art, storySlot.imageUrl) &&
      storySlot.art
    ) {
      list.push({
        key: "story",
        productName: storySlot.productName,
        art: storySlot.art,
        variantName: storySlot.variantName,
      });
    }
    return list;
  }, [carouselSlots, storySlot]);

  // Lazy-load textures & bind materials whenever prototype slots or variants change
  useEffect(() => {
    let cancelled = false;
    const activeKeySet = new Set(desiredSlots.map((s) => s.key));

    // Remove ready keys that are no longer prototype slots
    let readyChanged = false;
    for (const existingKey of [...readySetRef.current]) {
      if (!activeKeySet.has(existingKey)) {
        readySetRef.current.delete(existingKey);
        readyChanged = true;
      }
    }
    for (const slot of desiredSlots) {
      const urls = getProductImageUrls(slot.productName, slot.variantName);
      const urlKey = `${urls.front}|${urls.back}`;

      let bundle = slotBundlesRef.current[slot.key];
      if (!bundle) {
        bundle = {
          productName: slot.productName,
          frontMat: createProductMaterial(isSoftwareGl),
          backMat: createProductMaterial(isSoftwareGl),
          ballMat: createBallMaterial(isSoftwareGl),
          frontTex: null,
          backTex: null,
          geometry: null,
          isBall: slot.art === "ball",
          readyUrlKey: "",
        };
        slotBundlesRef.current[slot.key] = bundle;
      } else if (bundle.productName !== slot.productName) {
        bundle.productName = slot.productName;
        bundle.geometry = null;
        bundle.readyUrlKey = "";
        bundle.isBall = slot.art === "ball";
        if (readySetRef.current.has(slot.key)) {
          readySetRef.current.delete(slot.key);
          readyChanged = true;
        }
      }

      if (bundle.readyUrlKey === urlKey && bundle.geometry && bundle.frontTex) {
        const mesh = slotMeshesRef.current[slot.key];
        if (mesh) {
          if (mesh.geometry !== bundle.geometry) {
            mesh.geometry = bundle.geometry;
          }
          if (bundle.isBall) {
            bundle.ballMat.map = bundle.frontTex;
            bundle.ballMat.needsUpdate = true;
            mesh.material = bundle.ballMat;
          } else {
            bundle.frontMat.map = bundle.frontTex;
            bundle.frontMat.needsUpdate = true;
            bundle.backMat.map = bundle.backTex || bundle.frontTex;
            bundle.backMat.needsUpdate = true;
            mesh.material = [bundle.frontMat, bundle.backMat];
          }
        }
        if (!readySetRef.current.has(slot.key)) {
          readySetRef.current.add(slot.key);
          readyChanged = true;
        }
        continue;
      }

      const loadBoth =
        slot.art === "ball"
          ? Promise.all([cache.loadTexture(urls.front), Promise.resolve(null)])
          : Promise.all([
              cache.loadTexture(urls.front),
              cache.loadTexture(urls.back),
            ]);

      loadBoth
        .then(([frontTex, backTex]) => {
          if (cancelled) return;
          const b = slotBundlesRef.current[slot.key];
          if (!b || b.productName !== slot.productName) return;
          const geo = cache.getOrBuildGeometry(
            slot.productName,
            slot.art,
            frontTex
          );
          b.geometry = geo;
          b.frontTex = frontTex;
          b.backTex = backTex;
          b.isBall = slot.art === "ball";
          b.readyUrlKey = urlKey;

          const mesh = slotMeshesRef.current[slot.key];
          if (mesh) {
            if (mesh.geometry !== geo) {
              mesh.geometry = geo;
            }
            if (b.isBall) {
              b.ballMat.map = frontTex;
              b.ballMat.needsUpdate = true;
              mesh.material = b.ballMat;
            } else {
              b.frontMat.map = frontTex;
              b.frontMat.needsUpdate = true;
              b.backMat.map = backTex || frontTex;
              b.backMat.needsUpdate = true;
              mesh.material = [b.frontMat, b.backMat];
            }
          }

          if (!readySetRef.current.has(slot.key)) {
            readySetRef.current.add(slot.key);
            onReadySlotsChange([...readySetRef.current]);
          }
          invalidate();
        })
        .catch((err) => {
          console.warn("[ShopCanvas3D] slot init error:", slot.key, err);
        });
    }

    if (readyChanged) {
      onReadySlotsChange([...readySetRef.current]);
    }

    return () => {
      cancelled = true;
    };
  }, [desiredSlots, cache, onReadySlotsChange, invalidate, isSoftwareGl]);

  // Cleanup GPU materials on unmount
  useEffect(() => {
    const bundles = slotBundlesRef.current;
    return () => {
      Object.values(bundles).forEach(disposeSlotBundle);
    };
  }, []);

  // Reusable shared shadow plane geometry & material
  const shadowGeo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const shadowMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: cache.getContactShadowTexture(),
        transparent: true,
        depthWrite: false,
        opacity: 0.75,
      }),
    [cache]
  );

  useEffect(() => {
    return () => {
      shadowGeo.dispose();
      shadowMat.dispose();
    };
  }, [shadowGeo, shadowMat]);

  const propsRef = useRef({
    carouselSlots,
    storySlot,
    cardArtElements,
    storyArtElement,
    paused,
  });
  propsRef.current = {
    carouselSlots,
    storySlot,
    cardArtElements,
    storyArtElement,
    paused,
  };

  useFrame((state, delta) => {
    const {
      carouselSlots: cSlots,
      storySlot: sSlot,
      cardArtElements: cEls,
      storyArtElement: sEl,
      paused: isPaused,
    } = propsRef.current;

    if (isPaused) return;

    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const vw = size.width;
    const vh = size.height;
    const camZ = (camera as THREE.PerspectiveCamera).position.z;
    const ptr = pointerRef.current;
    const ptX = ptr.active ? ptr.x : 0;
    const ptY = ptr.active ? ptr.y : 0;

    // 1. Update carousel card 3D slots
    const activeKeys = new Set<string>();
    for (let i = 0; i < cSlots.length; i++) {
      const slot = cSlots[i];
      const group = slotGroupsRef.current[slot.slotKey];
      const mesh = slotMeshesRef.current[slot.slotKey];
      const shadow = slotShadowsRef.current[slot.slotKey];
      const bundle = slotBundlesRef.current[slot.slotKey];
      const el = cEls[slot.slotKey];

      if (
        !isPrototype3D(slot.productName, slot.art, slot.imageUrl) ||
        !group ||
        !mesh ||
        !bundle?.geometry ||
        !el
      ) {
        if (group) group.visible = false;
        continue;
      }

      const rect = el.getBoundingClientRect();
      if (
        rect.width <= 1 ||
        rect.height <= 1 ||
        rect.bottom < -40 ||
        rect.top > vh + 40 ||
        rect.right < -24 ||
        rect.left > vw + 24
      ) {
        group.visible = false;
        continue;
      }

      activeKeys.add(slot.slotKey);
      group.visible = true;

      const sizeMult = slot.isCenter ? 1.12 : 0.84;
      let st = slotStateRef.current[slot.slotKey];
      if (!st) {
        st = {
          z: -Math.abs(slot.k) * 110,
          rotY: -slot.k * THREE.MathUtils.degToRad(20),
          scale:
            Math.min(
              el.offsetWidth / CARD_CANVAS_W,
              el.offsetHeight / CARD_CANVAS_H
            ) * sizeMult,
          initialized: true,
        };
        slotStateRef.current[slot.slotKey] = st;
      }

      const targetZ = -Math.abs(slot.k) * 110;
      const baseRotY = -slot.k * THREE.MathUtils.degToRad(20);
      const baseRotZ = -slot.k * THREE.MathUtils.degToRad(3.5);
      const tiltMult = slot.isCenter ? 1 : 0.35;
      const idleFloatY =
        Math.sin(t * 1.65 + slot.itemIndex * 1.4) * (slot.isCenter ? 5.5 : 3);
      const idleSwayY = Math.sin(t * 1.15 + slot.itemIndex * 0.9) * 0.05;
      const targetRotY = baseRotY + idleSwayY + ptX * 0.14 * tiltMult;

      st.z = THREE.MathUtils.damp(st.z, targetZ, 8.5, dt);
      st.rotY = THREE.MathUtils.damp(st.rotY, targetRotY, 8.5, dt);

      const baseW = el.offsetWidth || rect.width;
      const baseH = el.offsetHeight || rect.height;
      const targetScale =
        Math.min(baseW / CARD_CANVAS_W, baseH / CARD_CANVAS_H) * sizeMult;
      st.scale = THREE.MathUtils.damp(st.scale, targetScale, 12, dt);

      const proj = (camZ - st.z) / camZ;
      const cx = rect.left + rect.width * 0.5 - vw * 0.5;
      const cy = -(rect.top + rect.height * 0.5 - vh * 0.5);

      group.position.set(cx * proj, cy * proj + idleFloatY, st.z);

      mesh.scale.setScalar(st.scale);
      mesh.rotation.set(
        THREE.MathUtils.damp(mesh.rotation.x, -ptY * 0.09 * tiltMult, 8, dt),
        st.rotY,
        THREE.MathUtils.damp(mesh.rotation.z, baseRotZ, 8.5, dt)
      );

      if (shadow) {
        const shW = baseW * sizeMult * 0.62;
        const shH = shW * 0.22;
        shadow.position.set(
          0,
          -baseH * sizeMult * 0.43 - idleFloatY * 0.45,
          -16
        );
        shadow.scale.set(shW, shH, 1);
        shadow.rotation.set(-Math.PI * 0.38, 0, 0);
      }
    }

    // 2. Update story art 3D slot (#sh-art)
    const sGroup = slotGroupsRef.current.story;
    const sMesh = slotMeshesRef.current.story;
    const sShadow = slotShadowsRef.current.story;
    const sBundle = slotBundlesRef.current.story;

    if (
      sGroup &&
      sMesh &&
      sBundle?.geometry &&
      sEl &&
      isPrototype3D(sSlot.productName, sSlot.art, sSlot.imageUrl)
    ) {
      const rect = sEl.getBoundingClientRect();
      if (
        rect.width > 1 &&
        rect.height > 1 &&
        rect.bottom > -80 &&
        rect.top < vh + 80
      ) {
        activeKeys.add("story");
        sGroup.visible = true;

        const baseW = sEl.offsetWidth || rect.width;
        const baseH = sEl.offsetHeight || rect.height;
        const gsapScale = Number(gsap.getProperty(sEl, "scaleX")) || 1;
        const gsapRotDeg = Number(gsap.getProperty(sEl, "rotation")) || 0;

        let st = slotStateRef.current.story;
        const targetRotY = sSlot.storyStep * Math.PI;
        if (!st) {
          st = {
            z: 0,
            rotY: targetRotY,
            scale: Math.min(baseW / CARD_CANVAS_W, baseH / CARD_CANVAS_H) * gsapScale,
            initialized: true,
          };
          slotStateRef.current.story = st;
        }

        const targetScale =
          Math.min(baseW / CARD_CANVAS_W, baseH / CARD_CANVAS_H) * gsapScale;
        const idleFloatY = Math.sin(t * 1.45) * 6.5;
        const idleSwayY = Math.sin(t * 1.05) * 0.045;
        const idleSwayX = Math.cos(t * 0.9) * 0.025;

        st.rotY = THREE.MathUtils.damp(
          st.rotY,
          targetRotY + idleSwayY + ptX * 0.18,
          6.2,
          dt
        );
        st.scale = targetScale;

        const cx = rect.left + rect.width * 0.5 - vw * 0.5;
        const cy = -(rect.top + rect.height * 0.5 - vh * 0.5);

        sGroup.position.set(cx, cy + idleFloatY, 0);

        sMesh.scale.setScalar(st.scale);
        sMesh.rotation.set(
          THREE.MathUtils.damp(
            sMesh.rotation.x,
            idleSwayX - ptY * 0.1,
            7,
            dt
          ),
          st.rotY,
          -THREE.MathUtils.degToRad(gsapRotDeg)
        );

        if (sShadow) {
          const visW = CARD_CANVAS_W * st.scale;
          const visH = CARD_CANVAS_H * st.scale;
          const shW = visW * 0.72;
          const shH = shW * 0.22;
          sShadow.position.set(
            0,
            -visH * 0.44 - idleFloatY * 0.5,
            -30
          );
          sShadow.scale.set(shW, shH, 1);
          sShadow.rotation.set(-Math.PI * 0.4, 0, 0);
        }
      } else {
        sGroup.visible = false;
      }
    } else if (sGroup) {
      sGroup.visible = false;
    }

    // Hide any unmounted slots
    for (const k of Object.keys(slotGroupsRef.current)) {
      if (!activeKeys.has(k)) {
        const g = slotGroupsRef.current[k];
        if (g) g.visible = false;
      }
    }
  });

  const renderSlotKeys = useMemo(() => {
    const keys = new Set(["c0", "c1", "c2", "c3", "c4", "c5", "story"]);
    for (const slot of carouselSlots) keys.add(slot.slotKey);
    return Array.from(keys);
  }, [carouselSlots]);

  return (
    <group ref={rootGroupRef}>
      {renderSlotKeys.map((key) => (
        <group
          key={key}
          visible={false}
          ref={(el) => {
            slotGroupsRef.current[key] = el;
          }}
        >
          <mesh
            ref={(el) => {
              slotMeshesRef.current[key] = el;
            }}
          />
          <mesh
            geometry={shadowGeo}
            material={shadowMat}
            ref={(el) => {
              slotShadowsRef.current[key] = el;
            }}
          />
        </group>
      ))}
    </group>
  );
}

export function ShopCanvas3D(props: ShopCanvas3DProps) {
  const [cache] = useState(() => new Shop3DAssetCache());
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth <= 768);
    check();
    window.addEventListener("resize", check, { passive: true });
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    return () => {
      cache.disposeAll();
    };
  }, [cache]);

  const dpr: number | [number, number] = props.isSoftwareGl
    ? 1
    : isMobile
      ? [1, 1.75]
      : [1, 2];

  return (
    <div className="sh-canvas" aria-hidden="true">
      <Canvas
        dpr={dpr}
        frameloop={props.paused ? "never" : "always"}
        gl={{
          alpha: true,
          antialias: !props.isSoftwareGl,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        camera={{ fov: FOV_DEG, near: 10, far: 10000, position: [0, 0, 1200] }}
        onCreated={({ gl }) => {
          gl.setClearColor(0x000000, 0);
          gl.toneMappingExposure = 0.94;
        }}
        style={{ width: "100%", height: "100%", pointerEvents: "none" }}
      >
        <StudioEnvironment />
        <SceneController {...props} cache={cache} />
      </Canvas>
    </div>
  );
}
