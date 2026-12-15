"use client";

import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ART, type Category } from "@/lib/products";
import { useCart } from "./CartProvider";
import { useMotion } from "./MotionShell";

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
  art,
  color,
}: {
  name: string;
  art: keyof typeof ART;
  color: string;
}) {
  return (
    <svg viewBox="0 0 200 240" role="img" aria-label={name}>
      {ART[art](color)}
    </svg>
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

  const scRef = useRef(0);
  const spRef = useRef(0);
  const animRef = useRef(false);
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
  const product = category.items[sp] || category.items[0];
  const variant = product.variants[sv] || product.variants[0];
  const initialColor = bgOf(variant[1]);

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

  // Main GSAP / ScrollTrigger lifecycle inside gsap.context()
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(still);
    animRef.current = !still;

    const root = rootRef.current;
    const sh = shRef.current;
    if (!root || !sh) return;

    sh.style.setProperty("--sbg", bgOf(catalog[0].items[0].variants[0][1]));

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
              gsap.to(artRef.current, {
                rotationY: n * 180,
                transformPerspective: 900,
                duration: 0.9,
                ease: "power2.inOut",
              });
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

    const col = bgOf(variant[1]);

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
      if (!n) return;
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
    const nextColor = bgOf(product.variants[idx][1]);
    spendRef.current = null;
    shRef.current?.style.setProperty("--sbg", nextColor);
  };

  const handleAdd = (e: ReactMouseEvent<HTMLButtonElement>) => {
    addItem({
      n: product.name,
      o: variant[0],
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

  return (
    <div ref={rootRef}>
      <div
        className={`sh${reducedMotion ? " nos" : ""}`}
        id="sh"
        ref={shRef}
        style={{ "--sbg": initialColor } as CSSProperties}
      >
        <section className="sx1" id="sx1">
          <div className="shrv" id="sh-rv" ref={rvRef} />
          <i className="sh-cnt" id="sh-cnt" aria-hidden="true">
            <span ref={cntSpanRef}>{`0${sp + 1}`}</span>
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
              let k = ((idx - sp) % totalItems + totalItems) % totalItems;
              if (k > totalItems / 2) k -= totalItems;
              const color = idx === sp ? variant[1] : item.variants[0][1];

              return (
                <button
                  key={`${category.name}-${item.name}`}
                  type="button"
                  className={`shc${k === 0 ? " on" : ""}`}
                  data-i={idx}
                  data-k={k}
                  aria-label={item.name}
                  style={{
                    transform: `translate(-50%,-50%) translateX(calc(var(--cw)*var(--ko)*${k})) rotateY(${
                      -k * 16
                    }deg) translateZ(${-Math.abs(k) * 70}px)`,
                    zIndex: 3 - Math.abs(k),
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
                    <span className="shca">
                      <ProductSvg
                        name={item.name}
                        art={item.art}
                        color={color}
                      />
                    </span>
                    <b>{item.name}</b>
                    <span>{money(item.price)}</span>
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
            onClick={() => navigateProduct(-1)}
          >
            &#8249;
          </button>
          <button
            className="sh-arr r"
            type="button"
            data-nav="1"
            aria-label="Next product"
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
                  {product.variants.map(([label, hex], idx) => (
                    <button
                      key={label}
                      type="button"
                      data-v={idx}
                      className={idx === sv ? "on" : undefined}
                      onClick={() => selectVariant(idx)}
                    >
                      <i style={{ background: hex }} />
                      {label}
                    </button>
                  ))}
                </div>
                <p className="mt">More in this category</p>
                <div className="sh-opts" id="sh-more">
                  {category.items.map((item, idx) =>
                    idx === sp ? null : (
                      <button
                        key={item.name}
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
                  {variant[0]}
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

            <div className="sh-art" id="sh-art" ref={artRef}>
              <ProductSvg
                name={product.name}
                art={product.art}
                color={variant[1]}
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
