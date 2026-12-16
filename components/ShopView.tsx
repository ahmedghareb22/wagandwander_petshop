"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ART, type Category } from "@/lib/products";
import {
  detectWebGLSupport,
  getProductImageUrls,
  isPrototype3D,
  type WebGLProbeResult,
} from "@/lib/shop3d";
import type {
  CarouselSlotDescriptor,
  StorySlotDescriptor,
} from "./ShopCanvas3D";
import { useCart } from "./CartProvider";
import { useMotion } from "./MotionShell";

const ShopCanvas3D = dynamic(
  () => import("./ShopCanvas3D").then((m) => m.ShopCanvas3D),
  { ssr: false }
);

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const PAW_BITS: Array<[number, number, number]> = [
  [8, 22, 40],
  [86, 14, 32],
  [12, 78, 36],
  [72, 84, 30],
  [46, 8, 26],
  [92, 58, 34],
];

const money = (n: number) => `$${n.toFixed(2)}`;
const bgOf = (c: string) => `color-mix(in srgb,${c} 42%,#fcf0e4)`;

function ProductSvg({
  name,
  art = "pouch",
  color,
}: {
  name: string;
  art?: keyof typeof ART;
  color: string;
}) {
  const draw = ART[art] || ART.pouch;
  return (
    <svg viewBox="0 0 200 240" role="img" aria-label={name}>
      {draw(color)}
    </svg>
  );
}

function ProductArtwork({
  name,
  variantName,
  art,
  imageUrl,
  color,
  priority = false,
}: {
  name: string;
  variantName: string;
  art?: keyof typeof ART;
  imageUrl?: string;
  color: string;
  priority?: boolean;
}) {
  const urls = getProductImageUrls(name, variantName);
  const srcUrl = imageUrl || urls.front;
  const [failedUrl, setFailedUrl] = useState<string | null>(null);

  if (failedUrl === srcUrl) {
    return <ProductSvg name={name} art={art} color={color} />;
  }

  return (
    <img
      src={srcUrl}
      alt={name}
      width={800}
      height={960}
      decoding="async"
      loading={priority ? "eager" : "lazy"}
      draggable={false}
      onError={() => setFailedUrl(srcUrl)}
    />
  );
}

function SplitTitle({ text }: { text: string }) {
  const words = text.split(" ");
  return (
    <>
      {words.map((word, wIdx) => (
        <Fragment key={`${wIdx}-${word}`}>
          <span className="w">
            {[...word].map((ch, cIdx) => (
              <span className="l" key={cIdx}>
                {ch}
              </span>
            ))}
          </span>
          {wIdx < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </>
  );
}

export function ShopView({ catalog }: { catalog: Category[] }) {
  const { addItem } = useCart();
  const { burst, scrollTo } = useMotion();

  const rootRef = useRef<HTMLDivElement>(null);
  const shRef = useRef<HTMLDivElement>(null);
  const rvRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const cntSpanRef = useRef<HTMLSpanElement>(null);
  const sx2Ref = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const noRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const bitsRef = useRef<HTMLDivElement>(null);

  const [sc, setSc] = useState(0);
  const [sp, setSp] = useState(0);
  const [sv, setSv] = useState(0);
  const [sq, setSq] = useState(1);
  const [storyStep, setStoryStep] = useState(0);
  const [added, setAdded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webgl, setWebgl] = useState<WebGLProbeResult>({
    supported: false,
    isSoftwareGl: false,
  });
  const [inViewport, setInViewport] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [readySlots, setReadySlots] = useState<string[]>([]);
  const [storyArtEl, setStoryArtEl] = useState<HTMLDivElement | null>(null);

  const cardArtElsRef = useRef<Record<string, HTMLElement | null>>({});
  const scRef = useRef(0);
  const spRef = useRef(0);
  const animRef = useRef(false);
  const isStory3DRef = useRef(false);
  const spendRef = useRef<string | null>(null);
  const pendingAnimRef = useRef<0 | 1 | 2>(0);
  const catChangedRef = useRef(false);
  const stepRef = useRef(-1);
  const prevStepRef = useRef(-1);
  const dx0Ref = useRef<number | null>(null);
  const movedRef = useRef(false);
  const moveTimerRef = useRef(0);
  const addTimerRef = useRef(0);

  scRef.current = sc;
  spRef.current = sp;

  const category = catalog[sc] || catalog[0];
  const safeSp = sp < category.items.length ? sp : 0;
  const product = category.items[safeSp] || category.items[0];
  const variants =
    product.variants && product.variants.length > 0
      ? product.variants
      : [{ label: "Classic", hex: "#f2c14e" }];
  const safeSv = sv < variants.length ? sv : 0;
  const variant = variants[safeSv] || variants[0];
  const initialColor = bgOf(variant.hex);

  const canvasActive = !reducedMotion && webgl.supported;
  const isStory3D =
    canvasActive && isPrototype3D(product.name, product.art, product.imageUrl);
  isStory3DRef.current = isStory3D;

  const readySet = useMemo(() => new Set(readySlots), [readySlots]);

  const setArtNode = useCallback((node: HTMLDivElement | null) => {
    artRef.current = node;
    setStoryArtEl(node);
  }, []);

  const handleReadySlotsChange = useCallback((keys: string[]) => {
    setReadySlots((prev) => {
      if (
        prev.length === keys.length &&
        prev.every((k, i) => k === keys[i])
      ) {
        return prev;
      }
      return keys;
    });
  }, []);

  const setBgInstant = useCallback((color: string) => {
    const sh = shRef.current;
    if (!sh) return;
    sh.classList.add("nt");
    sh.style.setProperty("--sbg", color);
    void sh.offsetWidth;
    sh.classList.remove("nt");
  }, []);

  const revealBg = useCallback(
    (color: string) => {
      const rv = rvRef.current;
      if (!rv || !animRef.current) {
        setBgInstant(color);
        return;
      }
      if (spendRef.current) setBgInstant(spendRef.current);
      spendRef.current = color;
      gsap.killTweensOf(rv);
      rv.style.background = color;
      gsap.fromTo(
        rv,
        { clipPath: "circle(0% at 50% 46%)" },
        {
          clipPath: "circle(150% at 50% 46%)",
          duration: 0.9,
          ease: "power3.inOut",
          onComplete: () => {
            setBgInstant(color);
            spendRef.current = null;
            gsap.set(rv, { clipPath: "circle(0% at 50% 46%)" });
          },
        }
      );
    },
    [setBgInstant]
  );

  const animateTitle = useCallback(() => {
    if (!animRef.current || !titleRef.current) return;
    const letters = titleRef.current.querySelectorAll(".l");
    if (letters.length) {
      gsap.from(letters, {
        yPercent: 110,
        opacity: 0,
        duration: 0.7,
        stagger: 0.025,
        ease: "power3.out",
      });
    }
  }, []);

  // Probe WebGL support once + pause 3D canvas when off-screen or tab is hidden
  useEffect(() => {
    setWebgl(detectWebGLSupport());

    const onVis = () => setTabVisible(!document.hidden);
    onVis();
    document.addEventListener("visibilitychange", onVis);

    const sh = shRef.current;
    let io: IntersectionObserver | null = null;
    if (sh && typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (entries) => {
          if (entries[0]) setInViewport(entries[0].isIntersecting);
        },
        { rootMargin: "150px 0px" }
      );
      io.observe(sh);
    }

    return () => {
      document.removeEventListener("visibilitychange", onVis);
      io?.disconnect();
    };
  }, []);

  // Keep DOM rotationY clear while 3D story renders, restore on 2D fallback products
  useEffect(() => {
    if (!artRef.current) return;
    if (isStory3D) {
      gsap.killTweensOf(artRef.current, "rotationY");
      gsap.set(artRef.current, { rotationY: 0 });
    } else if (!reducedMotion && stepRef.current >= 0) {
      gsap.set(artRef.current, {
        rotationY: stepRef.current * 180,
        transformPerspective: 900,
      });
    }
  }, [isStory3D, reducedMotion]);

  // Main GSAP / ScrollTrigger lifecycle inside gsap.context()
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(still);
    animRef.current = !still;

    const root = rootRef.current;
    const sh = shRef.current;
    if (!root || !sh) return;

    const firstHex =
      catalog[0]?.items[0]?.variants[0]?.hex || "#f2c14e";
    sh.style.setProperty("--sbg", bgOf(firstHex));

    if (still) {
      ScrollTrigger.refresh();
      return;
    }

    stepRef.current = 0;
    prevStepRef.current = -1;

    const ctx = gsap.context(() => {
      gsap.from("#sh-cats button", {
        y: -20,
        opacity: 0,
        duration: 0.7,
        stagger: 0.06,
        ease: "power3.out",
      });
      gsap.from(".shci", {
        y: 70,
        opacity: 0,
        duration: 0.9,
        stagger: 0.1,
        delay: 0.15,
        ease: "power3.out",
      });
      if (titleRef.current) {
        gsap.from(titleRef.current.querySelectorAll(".l"), {
          yPercent: 110,
          opacity: 0,
          duration: 0.7,
          stagger: 0.025,
          ease: "power3.out",
        });
      }
      gsap.from("#sh-cnt span", {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });

      gsap
        .timeline({
          scrollTrigger: {
            trigger: "#sx1",
            start: "top top",
            end: "bottom top",
            scrub: 0.6,
          },
        })
        .to("#sh-cats", { y: -50, opacity: 0, ease: "none" }, 0)
        .to("#sh-cnt", { yPercent: -45, ease: "none" }, 0)
        .to("#sh-stage", { y: -90, ease: "none" }, 0)
        .to("#sh-title", { y: -50, opacity: 0.15, ease: "none" }, 0)
        .to(".sh-hintd", { opacity: 0, ease: "none", duration: 0.3 }, 0);

      if (artRef.current) {
        gsap.fromTo(
          artRef.current,
          { y: "45vh", scale: 0.6, rotation: -24 },
          {
            y: 0,
            scale: 1,
            rotation: 0,
            ease: "none",
            scrollTrigger: {
              trigger: "#sx2",
              start: "top bottom",
              end: "top top",
              scrub: 0.7,
            },
          }
        );
      }

      ScrollTrigger.create({
        trigger: "#sx2",
        start: "top top",
        end: "+=320%",
        pin: "#sh-pin",
        onUpdate: (self) => {
          const p = self.progress;
          const n = Math.min(2, Math.floor(p * 3));
          if (n !== stepRef.current) {
            prevStepRef.current = stepRef.current;
            stepRef.current = n;
            setStoryStep(n);
            if (artRef.current) {
              gsap.killTweensOf(artRef.current, "rotationY");
              if (isStory3DRef.current) {
                gsap.set(artRef.current, { rotationY: 0 });
              } else {
                gsap.to(artRef.current, {
                  rotationY: n * 180,
                  transformPerspective: 900,
                  duration: 0.9,
                  ease: "power2.inOut",
                });
              }
            }
            if (prevStepRef.current >= 0 && noRef.current) {
              gsap.fromTo(
                noRef.current,
                { y: 24, opacity: 0 },
                { y: 0, opacity: 1, duration: 0.6 }
              );
            }
          }
          if (bitsRef.current) {
            bitsRef.current.querySelectorAll<HTMLElement>(".bit").forEach((b, i) => {
              gsap.set(b, {
                y: -p * (70 + i * 40),
                rotation: p * (50 + i * 25),
              });
            });
          }
        },
      });

      ScrollTrigger.refresh();
    }, root);

    return () => {
      ctx.revert();
      stepRef.current = -1;
      prevStepRef.current = -1;
      window.clearTimeout(moveTimerRef.current);
      window.clearTimeout(addTimerRef.current);
    };
  }, [catalog]);

  // Run letter-rise, counter pop, card entrance & reveal after state change
  useLayoutEffect(() => {
    const mode = pendingAnimRef.current;
    const catChanged = catChangedRef.current;
    pendingAnimRef.current = 0;
    catChangedRef.current = false;

    if (mode === 0) return;

    const col = bgOf(variant.hex);

    if (catChanged && animRef.current && stageRef.current) {
      gsap.from(stageRef.current.querySelectorAll(".shci"), {
        y: 60,
        opacity: 0,
        duration: 0.8,
        stagger: 0.1,
        ease: "power3.out",
      });
    }

    animateTitle();

    if (mode === 1) {
      revealBg(col);
      if (animRef.current && cntSpanRef.current) {
        gsap.fromTo(
          cntSpanRef.current,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.7, ease: "power3.out" }
        );
      }
    } else if (mode === 2 && shRef.current) {
      spendRef.current = null;
      shRef.current.style.setProperty("--sbg", col);
    }
  }, [sc, sp, variant, animateTitle, revealBg]);

  const navigateProduct = useCallback(
    (delta: number) => {
      const items = catalog[scRef.current]?.items || [];
      const n = items.length;
      if (n <= 1) return;
      pendingAnimRef.current = 1;
      setSp((prev) => (prev + delta + n) % n);
      setSv(0);
      setSq(1);
      setAdded(false);
    },
    [catalog]
  );

  // Pointer swipe + keyboard navigation (left/right arrows)
  useEffect(() => {
    const onPointerUp = (e: PointerEvent) => {
      const dx0 = dx0Ref.current;
      if (dx0 === null) return;
      const dx = e.clientX - dx0;
      dx0Ref.current = null;
      if (Math.abs(dx) > 45) {
        movedRef.current = true;
        window.clearTimeout(moveTimerRef.current);
        moveTimerRef.current = window.setTimeout(() => {
          movedRef.current = false;
        }, 60);
        navigateProduct(dx < 0 ? 1 : -1);
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (window.scrollY > window.innerHeight * 0.7) return;
      if (e.key === "ArrowRight") navigateProduct(1);
      else if (e.key === "ArrowLeft") navigateProduct(-1);
    };

    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [navigateProduct]);

  const selectCategory = (idx: number) => {
    if (idx === sc) return;
    catChangedRef.current = true;
    pendingAnimRef.current = 1;
    setSc(idx);
    setSp(0);
    setSv(0);
    setSq(1);
    setAdded(false);
  };

  const selectProduct = (idx: number, mode: 1 | 2) => {
    if (idx === sp) return;
    pendingAnimRef.current = mode;
    setSp(idx);
    setSv(0);
    setSq(1);
    setAdded(false);
  };

  const selectVariant = (idx: number) => {
    setSv(idx);
    setAdded(false);
    const chosen = variants[idx] || variant;
    const nextColor = bgOf(chosen.hex);
    spendRef.current = null;
    shRef.current?.style.setProperty("--sbg", nextColor);
  };

  const handleAdd = (e: ReactMouseEvent<HTMLButtonElement>) => {
    addItem({
      n: product.name,
      o: variant.label,
      p: product.price,
      q: sq,
    });
    burst(e.clientX, e.clientY);
    setAdded(true);
    window.clearTimeout(addTimerRef.current);
    addTimerRef.current = window.setTimeout(() => {
      setAdded(false);
    }, 1400);
  };

  const totalItems = category.items.length;

  const carouselSlots: CarouselSlotDescriptor[] = useMemo(
    () =>
      category.items.map((item, idx) => {
        let k = ((idx - safeSp) % totalItems + totalItems) % totalItems;
        if (k > totalItems / 2) k -= totalItems;
        const firstVar = item.variants[0]?.label || "Classic";
        const activeVariant = idx === safeSp ? variant.label : firstVar;
        return {
          slotKey: `c${idx}`,
          itemIndex: idx,
          productName: item.name,
          art: item.art,
          imageUrl: item.imageUrl,
          variantName: activeVariant,
          k,
          isCenter: k === 0,
        };
      }),
    [category, safeSp, totalItems, variant]
  );

  const storySlot: StorySlotDescriptor = useMemo(
    () => ({
      productName: product.name,
      art: product.art,
      imageUrl: product.imageUrl,
      variantName: variant.label,
      storyStep,
    }),
    [product.name, product.art, product.imageUrl, variant.label, storyStep]
  );

  const hasPrototypeInCategory = useMemo(
    () =>
      category.items.some((item) =>
        isPrototype3D(item.name, item.art, item.imageUrl)
      ) || isPrototype3D(product.name, product.art, product.imageUrl),
    [category, product.name, product.art, product.imageUrl]
  );

  return (
    <div ref={rootRef}>
      <div
        className={`sh${reducedMotion ? " nos" : ""}`}
        id="sh"
        ref={shRef}
        style={{ "--sbg": initialColor } as CSSProperties}
      >
        {canvasActive ? (
          <ShopCanvas3D
            carouselSlots={carouselSlots}
            storySlot={storySlot}
            cardArtElements={cardArtElsRef.current}
            storyArtElement={storyArtEl}
            paused={!inViewport || !tabVisible || !hasPrototypeInCategory}
            isSoftwareGl={webgl.isSoftwareGl}
            onReadySlotsChange={handleReadySlotsChange}
          />
        ) : null}
        <section className="sx1" id="sx1">
          <div className="shrv" id="sh-rv" ref={rvRef} />
          <i className="sh-cnt" id="sh-cnt" aria-hidden="true">
            <span ref={cntSpanRef}>{String(safeSp + 1).padStart(2, "0")}</span>
          </i>
          <nav className="sh-cats" id="sh-cats" aria-label="Shop categories">
            {catalog.map((cat, idx) => (
              <button
                key={cat.name}
                type="button"
                data-c={idx}
                className={idx === sc ? "on" : undefined}
                onClick={() => selectCategory(idx)}
              >
                {cat.name}
              </button>
            ))}
          </nav>

          <div
            className="sh-stage"
            id="sh-stage"
            ref={stageRef}
            onPointerDown={(e) => {
              dx0Ref.current = e.clientX;
              movedRef.current = false;
            }}
          >
            {category.items.map((item, idx) => {
              let k = ((idx - safeSp) % totalItems + totalItems) % totalItems;
              if (k > totalItems / 2) k -= totalItems;
              const fallbackVar = item.variants[0] || {
                label: "Classic",
                hex: "#f2c14e",
              };
              const activeVar = idx === safeSp ? variant : fallbackVar;
              const slotKey = `c${idx}`;
              const cardIs3D =
                canvasActive &&
                isPrototype3D(item.name, item.art, item.imageUrl) &&
                readySet.has(slotKey);
              const farCard = Math.abs(k) > 2;

              return (
                <button
                  key={`${category.name}-${item.slug || item.name}`}
                  type="button"
                  className={`shc${k === 0 ? " on" : ""}`}
                  data-i={idx}
                  data-k={k}
                  aria-label={item.name}
                  style={{
                    transform: `translate(-50%,-50%) translateX(calc(var(--cw)*var(--ko)*${k})) translateY(${
                      Math.abs(k) * 14
                    }px) rotateY(${-k * 20}deg) rotateZ(${
                      k * 3.5
                    }deg) translateZ(${-Math.abs(k) * 110}px)`,
                    zIndex: Math.max(0, 3 - Math.abs(k)),
                    opacity: farCard ? 0 : undefined,
                    pointerEvents: farCard ? "none" : undefined,
                  }}
                  onClick={() => {
                    if (movedRef.current) return;
                    if (k === 0) {
                      if (sx2Ref.current) {
                        scrollTo(
                          window.scrollY +
                            sx2Ref.current.getBoundingClientRect().top,
                          0
                        );
                      }
                    } else {
                      selectProduct(idx, 1);
                    }
                  }}
                >
                  <span className="shci">
                    <span
                      className={`shca${cardIs3D ? " is-3d" : ""}`}
                      ref={(el) => {
                        cardArtElsRef.current[slotKey] = el;
                      }}
                    >
                      <ProductArtwork
                        name={item.name}
                        variantName={activeVar.label}
                        art={item.art}
                        imageUrl={item.imageUrl}
                        color={activeVar.hex}
                        priority={k === 0}
                      />
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          <button
            className="sh-arr l"
            type="button"
            data-nav="-1"
            aria-label="Previous product"
            hidden={totalItems <= 1}
            onClick={() => navigateProduct(-1)}
          >
            &#8249;
          </button>
          <button
            className="sh-arr r"
            type="button"
            data-nav="1"
            aria-label="Next product"
            hidden={totalItems <= 1}
            onClick={() => navigateProduct(1)}
          >
            &#8250;
          </button>

          <h1
            className="disp"
            id="sh-title"
            ref={titleRef}
            aria-live="polite"
          >
            <SplitTitle text={product.name} />
          </h1>
          <div className="sh-price" id="sh-price">
            {money(product.price)}
          </div>
          <div className="sh-hintd">
            Swipe or use the arrows · scroll for details ↓
          </div>
        </section>

        <section className="sx2" id="sx2" ref={sx2Ref}>
          <div
            className={`pin${storyStep === 2 ? " dk" : ""}`}
            id="sh-pin"
            ref={pinRef}
          >
            <i className="sh-no" id="sh-no" ref={noRef} aria-hidden="true">
              {`0${storyStep + 1}`}
            </i>
            <div
              className="bits"
              id="sh-bits"
              ref={bitsRef}
              aria-hidden="true"
            >
              {PAW_BITS.map(([x, y, z], idx) => (
                <svg
                  key={idx}
                  className="bit"
                  style={{
                    left: `${x}%`,
                    top: `${y}%`,
                    width: `${z}px`,
                    transform: `rotate(${idx * 23 - 40}deg)`,
                  }}
                  viewBox="0 0 24 24"
                >
                  <use href="#paw" width="24" height="24" />
                </svg>
              ))}
            </div>

            <div className="stps">
              <div
                className={`stp${storyStep === 0 ? " on" : ""}`}
                data-st="0"
              >
                <span className="eyebrow">Details</span>
                <h2 className="disp" id="sh-n1">
                  {product.name}
                </h2>
                <p className="lede" id="sh-d">
                  {product.description}
                </p>
                <ul className="sh-ul" id="sh-ul">
                  {product.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>

              <div
                className={`stp${storyStep === 1 ? " on" : ""}`}
                data-st="1"
              >
                <span className="eyebrow">Variety</span>
                <h2 className="disp" id="sh-n2">
                  {product.name}
                </h2>
                <div className="sh-opts" id="sh-o">
                  {variants.map(({ label, hex }, idx) => (
                    <button
                      key={`${label}-${idx}`}
                      type="button"
                      data-v={idx}
                      className={idx === safeSv ? "on" : undefined}
                      onClick={() => selectVariant(idx)}
                    >
                      <i style={{ background: hex }} />
                      {label}
                    </button>
                  ))}
                </div>
                {category.items.length > 1 ? (
                  <>
                    <p className="mt">More in this category</p>
                    <div className="sh-opts" id="sh-more">
                      {category.items.map((item, idx) =>
                        idx === safeSp ? null : (
                          <button
                            key={item.slug || item.name}
                            type="button"
                            className="chip"
                            data-p={idx}
                            onClick={() => selectProduct(idx, 2)}
                          >
                            {item.name}
                          </button>
                        )
                      )}
                    </div>
                  </>
                ) : null}
              </div>

              <div
                className={`stp${storyStep === 2 ? " on" : ""}`}
                data-st="2"
              >
                <span className="eyebrow">Ready?</span>
                <h2 className="disp" id="sh-n3">
                  {product.name}
                </h2>
                <p className="lede" id="sh-ov">
                  {variant.label}
                </p>
                <div className="sh-pr" id="sh-pr">
                  {money(product.price)}
                </div>
                <div className="sh-qty">
                  <button
                    type="button"
                    data-q="-1"
                    aria-label="Less"
                    onClick={() => setSq((q) => Math.max(1, q - 1))}
                  >
                    −
                  </button>
                  <span id="sh-q">{sq}</span>
                  <button
                    type="button"
                    data-q="1"
                    aria-label="More"
                    onClick={() => setSq((q) => Math.min(9, q + 1))}
                  >
                    +
                  </button>
                </div>
                <button
                  className="btn"
                  type="button"
                  data-add="1"
                  onClick={handleAdd}
                >
                  {added ? "Added ✓" : "Add to cart"}
                </button>
              </div>
            </div>

            <div
              className={`sh-art${isStory3D && readySet.has("story") ? " is-3d" : ""}`}
              id="sh-art"
              ref={setArtNode}
            >
              <ProductArtwork
                name={product.name}
                variantName={variant.label}
                art={product.art}
                imageUrl={product.imageUrl}
                color={variant.hex}
                priority
              />
            </div>

            <div className="sh-dots" aria-hidden="true">
              {[0, 1, 2].map((i) => (
                <i key={i} className={storyStep === i ? "on" : undefined} />
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
