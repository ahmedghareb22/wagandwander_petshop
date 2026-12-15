"use client";

import Link from "next/link";
import {
  Fragment,
  useEffect,
  useRef,
  type CSSProperties,
} from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const SP = { cx: 439, cy: 122, r1: 66, r2: 108 };
const SPARKS = [-100, -72, -44, -16].map((deg, i) => {
  const rad = (deg * Math.PI) / 180;
  return {
    i,
    x1: (SP.cx + SP.r1 * Math.cos(rad)).toFixed(4),
    y1: (SP.cy + SP.r1 * Math.sin(rad)).toFixed(4),
    x2: (SP.cx + SP.r2 * Math.cos(rad)).toFixed(4),
    y2: (SP.cy + SP.r2 * Math.sin(rad)).toFixed(4),
  };
});

const MQ1 = [
  "Daycare",
  "Overnight Boarding",
  "Grooming",
  "Boutique",
  "Austin, TX",
];
const MQ2 = [
  "First day free",
  "Wag & Wander",
  "Play · Cuddles · Care",
  "South Congress",
];

function SplitWords({ text }: { text: string }) {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((part, idx) => {
        if (!part || /^\s+$/.test(part)) {
          return <Fragment key={idx}>{part}</Fragment>;
        }
        return (
          <span className="w" aria-hidden="true" key={idx}>
            {part}
          </span>
        );
      })}
    </>
  );
}

function MarqueeTrack({ items, reverse }: { items: string[]; reverse?: boolean }) {
  return (
    <div className={reverse ? "mq r" : "mq"}>
      {[0, 1, 2, 3].map((rep) =>
        items.map((item, idx) => (
          <Fragment key={`${rep}-${idx}`}>
            <span>{item}</span>
            <span>
              <i>✦</i>
            </span>
          </Fragment>
        ))
      )}
    </div>
  );
}

export function HomePartA() {
  const rootRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const dogRef = useRef<HTMLDivElement>(null);
  const spgRef = useRef<SVGGElement>(null);
  const viRef = useRef<HTMLVideoElement>(null);
  const vtRef = useRef<HTMLVideoElement>(null);
  const vhRef = useRef<HTMLVideoElement>(null);
  const vwRef = useRef<HTMLVideoElement>(null);

  // Poodle video state machine (wave -> idle / tongue / woo) + SVG sparks
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const hero = heroRef.current;
    const dog = dogRef.current;
    const g = spgRef.current;
    const vi = viRef.current;
    const vt = vtRef.current;
    const vh = vhRef.current;
    const vw = vwRef.current;

    if (!hero || !dog || !g || !vi || !vt || !vh || !vw) return;

    const el = { wave: vw, idle: vi, tongue: vt, woo: vh } as const;
    type VideoKey = keyof typeof el;

    let cur: VideoKey = "wave";
    let z = 1;
    let cd = 0;
    let pend = false;
    let last = 0;
    let vis = true;
    let rafId = 0;
    const timers: number[] = [];

    const wow = () => {
      g.classList.remove("wow");
      void g.getBoundingClientRect();
      g.classList.add("wow");
    };

    const show = (k: VideoKey) => {
      const o = el[cur];
      const n = el[k];
      if (o === n) return;
      cur = k;
      n.currentTime = 0;
      n.style.zIndex = String(++z);
      if (vis) n.play().catch(() => {});
      n.classList.add("on");
      const tid = window.setTimeout(() => {
        if (el[cur] !== o) {
          o.style.transition = "none";
          o.classList.remove("on");
          o.pause();
          void o.offsetWidth;
          o.style.transition = "";
        }
      }, 320);
      timers.push(tid);
    };

    const goWoo = () => {
      pend = false;
      cd = performance.now() + 9000;
      show("woo");
      wow();
    };

    const onEndedWave = () => {
      if (cur === "wave") {
        if (pend) goWoo();
        else show("idle");
      }
    };
    const onEndedTongue = () => {
      if (cur === "tongue") {
        if (pend) goWoo();
        else show("idle");
      }
    };
    const onEndedWoo = () => {
      if (cur === "woo") {
        if (pend) goWoo();
        else show("idle");
      }
    };

    el.wave.addEventListener("ended", onEndedWave);
    el.tongue.addEventListener("ended", onEndedTongue);
    el.woo.addEventListener("ended", onEndedWoo);

    const hi = () => {
      if (still || pend || cur === "woo" || performance.now() < cd) return;
      pend = true;
      wow();
    };
    const onDogEnter = (e: PointerEvent) => {
      if (e.pointerType === "mouse") hi();
    };
    const onDogDown = () => hi();
    dog.addEventListener("pointerenter", onDogEnter);
    dog.addEventListener("pointerdown", onDogDown);

    // 3D tilt on desktop fine pointer cards
    const cardCleanups: Array<() => void> = [];
    if (fine && rootRef.current) {
      rootRef.current.querySelectorAll<HTMLElement>(".card").forEach((c) => {
        const onMove = (e: PointerEvent) => {
          const r = c.getBoundingClientRect();
          const x = (e.clientX - r.left) / r.width;
          const y = (e.clientY - r.top) / r.height;
          c.style.setProperty("--ry", `${(x - 0.5) * 10}deg`);
          c.style.setProperty("--rx", `${(0.5 - y) * 8}deg`);
          c.style.setProperty("--mx", `${x * 100}%`);
          c.style.setProperty("--my", `${y * 100}%`);
        };
        const onLeave = () => {
          c.style.setProperty("--rx", "0deg");
          c.style.setProperty("--ry", "0deg");
        };
        c.addEventListener("pointermove", onMove);
        c.addEventListener("pointerleave", onLeave);
        cardCleanups.push(() => {
          c.removeEventListener("pointermove", onMove);
          c.removeEventListener("pointerleave", onLeave);
        });
      });
    }

    let io: IntersectionObserver | null = null;
    let pointerPlayHandler: (() => void) | null = null;
    let onLoadedHandler: (() => void) | null = null;

    if (still) {
      el.wave.classList.remove("on");
      el.idle.classList.add("on");
      cur = "idle";
    } else {
      const startWave = () => {
        el.wave
          .play()
          .then(() => {
            const tid = window.setTimeout(wow, 1500);
            timers.push(tid);
          })
          .catch(() => {
            pointerPlayHandler = () => {
              el[cur].play().catch(() => {});
            };
            window.addEventListener("pointerdown", pointerPlayHandler, {
              once: true,
            });
          });
      };

      const ldr = document.getElementById("loader");
      const alreadyLoaded =
        !document.documentElement.classList.contains("ld") &&
        (!ldr || ldr.classList.contains("out"));
      if (alreadyLoaded) {
        startWave();
      } else {
        onLoadedHandler = startWave;
        window.addEventListener("ww:loaded", onLoadedHandler, { once: true });
      }

      const tick = () => {
        if (cur === "idle") {
          const t = el.idle.currentTime;
          if (t < last - 1) {
            if (pend) goWoo();
            else if (Math.random() < 0.35) show("tongue");
          }
          last = t;
        } else {
          last = 0;
        }
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);

      io = new IntersectionObserver(([entry]) => {
        vis = entry.isIntersecting;
        const c = el[cur];
        if (vis) c.play().catch(() => {});
        else c.pause();
      });
      io.observe(hero);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      timers.forEach((id) => window.clearTimeout(id));
      io?.disconnect();
      if (onLoadedHandler) window.removeEventListener("ww:loaded", onLoadedHandler);
      if (pointerPlayHandler)
        window.removeEventListener("pointerdown", pointerPlayHandler);
      el.wave.removeEventListener("ended", onEndedWave);
      el.tongue.removeEventListener("ended", onEndedTongue);
      el.woo.removeEventListener("ended", onEndedWoo);
      dog.removeEventListener("pointerenter", onDogEnter);
      dog.removeEventListener("pointerdown", onDogDown);
      cardCleanups.forEach((fn) => fn());
    };
  }, []);

  // GSAP + ScrollTrigger animations inside gsap.context()
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      // Hero entrance
      gsap.from(".brand .ch", {
        yPercent: 120,
        rotate: 12,
        opacity: 0,
        stagger: 0.05,
        duration: 1,
        ease: "back.out(1.8)",
        delay: 0.15,
      });
      gsap.from([".pill1", ".copy small", ".copy .lead", ".copy .cta"], {
        y: 34,
        opacity: 0,
        stagger: 0.12,
        duration: 0.9,
        ease: "power3.out",
        delay: 0.5,
      });
      gsap.from(".dog .vids", {
        yPercent: 14,
        opacity: 0,
        duration: 1.3,
        ease: "power3.out",
        delay: 0.1,
      });

      // Hero scroll-scrub exit
      gsap
        .timeline({
          scrollTrigger: {
            trigger: ".hero",
            start: "top top",
            end: "bottom 12%",
            scrub: 0.6,
          },
        })
        .to(
          ".dog",
          { yPercent: -34, scale: 0.84, rotate: -4, opacity: 0, ease: "none" },
          0
        )
        .to(".copy", { yPercent: -16, opacity: 0, ease: "none" }, 0)
        .to(".decor", { yPercent: -70, ease: "none" }, 0);

      // Velocity-based marquee skew
      ScrollTrigger.create({
        onUpdate: (s) => {
          const v = Math.max(-14, Math.min(14, s.getVelocity() / -90));
          gsap.to(".mqs", { skewX: v, duration: 0.4, overwrite: true });
        },
      });

      // h2.rv word reveals
      root.querySelectorAll<HTMLElement>("h2.rv").forEach((h) => {
        const words = h.querySelectorAll(".w");
        gsap.from(words, {
          yPercent: 115,
          rotate: 6,
          stagger: 0.07,
          duration: 0.9,
          ease: "power4.out",
          scrollTrigger: { trigger: h, start: "top 88%" },
        });
      });

      // #free ring rotation scrub & badge pop
      gsap.to(".ring", {
        rotation: "+=240",
        ease: "none",
        scrollTrigger: {
          trigger: "#free",
          start: "top bottom",
          end: "bottom top",
          scrub: 1,
        },
      });
      gsap.from(".badge", {
        scale: 0.3,
        rotate: -90,
        opacity: 0,
        duration: 1.2,
        ease: "back.out(1.6)",
        scrollTrigger: { trigger: ".badge", start: "top 85%" },
      });

      // [data-px] parallax
      root.querySelectorAll<HTMLElement>("[data-px]").forEach((p) => {
        gsap.to(p, {
          y: +(p.dataset.px || 0),
          rotate: 90,
          ease: "none",
          scrollTrigger: {
            trigger: p.parentElement,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // Service cards scrub & number count-up
      root.querySelectorAll<HTMLElement>(".cw").forEach((w, i) => {
        const c = w.querySelector<HTMLElement>(".card");
        if (!c) return;
        gsap.fromTo(
          w,
          { x: (i % 2 ? 1 : -1) * 320, rotate: (i % 2 ? 1 : -1) * 12, opacity: 0 },
          {
            x: 0,
            rotate: 0,
            opacity: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: c,
              start: "top 95%",
              end: "top 55%",
              scrub: 0.7,
            },
          }
        );
        const n = c.querySelector<HTMLElement>(".num");
        if (n) {
          const o = { v: 0 };
          const to = +(n.dataset.to || 0);
          ScrollTrigger.create({
            trigger: c,
            start: "top 75%",
            once: true,
            onEnter: () =>
              gsap.to(o, {
                v: to,
                duration: 1.4,
                ease: "power2.out",
                onUpdate: () => {
                  n.textContent = String(Math.round(o.v));
                },
              }),
          });
        }
      });

      ScrollTrigger.refresh();
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef}>
      <section className="hero" id="top" ref={heroRef}>
        <div className="decor" aria-hidden="true">
          <svg
            style={
              {
                "--s": "64px",
                "--c": "var(--orange)",
                left: "6%",
                top: "20%",
              } as CSSProperties
            }
            viewBox="0 0 24 24"
          >
            <use href="#paw" />
          </svg>
          <svg
            style={
              {
                "--s": "44px",
                "--c": "var(--teal)",
                left: "44%",
                top: "14%",
                animationDelay: "-2s",
              } as CSSProperties
            }
            viewBox="0 0 24 24"
          >
            <use href="#star" />
          </svg>
          <svg
            style={
              {
                "--s": "52px",
                "--c": "var(--orange)",
                left: "38%",
                bottom: "12%",
                animationDelay: "-4s",
              } as CSSProperties
            }
            viewBox="0 0 24 24"
          >
            <use href="#paw" />
          </svg>
          <svg
            style={
              {
                "--s": "34px",
                "--c": "var(--teal)",
                left: "3%",
                bottom: "22%",
                animationDelay: "-1s",
              } as CSSProperties
            }
            viewBox="0 0 24 24"
          >
            <use href="#star" />
          </svg>
        </div>

        <div className="copy">
          <span className="pill1">
            <svg viewBox="0 0 24 24">
              <use href="#paw" />
            </svg>
            First day free · Austin, TX
          </span>
          <h1>
            <span className="brand" aria-label="Wag & Wander">
              <span className="ln" aria-hidden="true">
                <span className="ch">W</span>
                <span className="ch">a</span>
                <span className="ch">g</span>{" "}
                <span className="ch amp">&amp;</span>
              </span>
              <span className="ln" aria-label="Wander">
                <span className="ch" aria-hidden="true">
                  Wander
                </span>
              </span>
            </span>
            <small>Dog daycare, grooming &amp; boutique in Austin, TX</small>
          </h1>
          <p className="lead">Where every tail gets a happy day.</p>
          <div className="cta">
            <Link className="btn" href="/booking" data-cf="">
              Book your dog&apos;s first day free{" "}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
            <a className="btn ghost" href="#services">
              Explore services
            </a>
          </div>
        </div>

        <div className="dog" ref={dogRef}>
          <div
            className="vids"
            role="img"
            aria-label="A friendly poodle in a teal bandana"
          >
            <video
              id="vi"
              ref={viRef}
              src="/assets/video/idle.mp4"
              loop
              muted
              playsInline
              preload="auto"
            />
            <video
              id="vt"
              ref={vtRef}
              src="/assets/video/tongue.mp4"
              muted
              playsInline
              preload="auto"
            />
            <video
              id="vh"
              ref={vhRef}
              src="/assets/video/woo.mp4"
              muted
              playsInline
              preload="auto"
            />
            <video
              id="vw"
              ref={vwRef}
              className="on"
              src="/assets/video/wave.mp4"
              muted
              playsInline
              preload="auto"
            />
          </div>
          <svg viewBox="0 0 562 684" aria-hidden="true">
            <g id="spg" ref={spgRef}>
              {SPARKS.map((s) => (
                <line
                  key={s.i}
                  x1={s.x1}
                  y1={s.y1}
                  x2={s.x2}
                  y2={s.y2}
                  className="sp"
                  style={{ "--i": s.i } as CSSProperties}
                />
              ))}
            </g>
          </svg>
        </div>
      </section>

      <div className="mqs" aria-hidden="true">
        <MarqueeTrack items={MQ1} />
        <MarqueeTrack items={MQ2} reverse />
      </div>

      <section id="free" aria-labelledby="free-h">
        <svg
          className="fl"
          style={{ width: "70px", left: "6%", top: "12%" }}
          viewBox="0 0 24 24"
          aria-hidden="true"
          data-px="-80"
        >
          <use href="#paw" />
        </svg>
        <svg
          className="fl"
          style={{ width: "46px", right: "44%", bottom: "10%" }}
          viewBox="0 0 24 24"
          aria-hidden="true"
          data-px="60"
        >
          <use href="#star" />
        </svg>
        <div className="wrap">
          <div>
            <span className="eyebrow">New here?</span>
            <h2
              className="disp rv"
              id="free-h"
              aria-label="Your dog's first day is on us."
            >
              <SplitWords text="Your dog's first day is on us." />
            </h2>
            <p className="t">
              Come in for a free day of daycare with a short trial assessment,
              so we can make sure your pup feels comfortable, safe and ready to
              play.
            </p>
            <Link className="btn" href="/booking" data-cf="">
              Claim the free day{" "}
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
          <div className="badge" aria-hidden="true">
            <svg className="ring" viewBox="0 0 200 200">
              <defs>
                <path
                  id="cp"
                  d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"
                />
              </defs>
              <text>
                <textPath
                  href="#cp"
                  textLength="498"
                  lengthAdjust="spacing"
                >
                  FIRST DAY FREE ✦ FIRST DAY FREE ✦ FIRST DAY FREE ✦
                </textPath>
              </text>
            </svg>
            <div className="bc">
              <svg viewBox="0 0 24 24">
                <use href="#paw" />
              </svg>
              <b>FREE</b>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="sheet" aria-labelledby="sv-h">
        <div className="wrap">
          <div className="head">
            <span className="eyebrow">Services &amp; pricing</span>
            <h2
              className="disp rv"
              id="sv-h"
              aria-label="Everything your dog needs, under one happy roof."
            >
              <SplitWords text="Everything your dog needs, under one happy roof." />
            </h2>
            <p>
              Daycare, overnight boarding, grooming and a boutique, all on South
              Congress.
            </p>
          </div>
          <div className="cards">
            <div className="cw">
              <article className="card c1">
                <svg className="ic" viewBox="0 0 24 24" aria-hidden="true">
                  <use href="#paw" />
                </svg>
                <h3>Daycare</h3>
                <div className="pr">
                  <span className="big">
                    $
                    <span className="num" data-to="35">
                      35
                    </span>
                  </span>{" "}
                  / day
                </div>
                <p>
                  Supervised group play, rest time, and lots of cuddles. Perfect
                  for busy work days.
                </p>
              </article>
            </div>
            <div className="cw">
              <article className="card c2">
                <svg
                  className="ic"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z" />
                </svg>
                <h3>Overnight Boarding</h3>
                <div className="pr">
                  <span className="big">
                    $
                    <span className="num" data-to="55">
                      55
                    </span>
                  </span>{" "}
                  / night
                </div>
                <p>
                  A cozy, safe sleepover with evening play and a morning walk.
                </p>
              </article>
            </div>
            <div className="cw">
              <article className="card c3">
                <svg
                  className="ic"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  aria-hidden="true"
                >
                  <circle cx="8" cy="15" r="5" />
                  <circle cx="16.5" cy="9" r="3.4" />
                  <circle cx="17" cy="18" r="2" />
                </svg>
                <h3>Grooming</h3>
                <div className="pr">
                  from{" "}
                  <span className="big">
                    $
                    <span className="num" data-to="65">
                      65
                    </span>
                  </span>
                </div>
                <p>
                  Bath, haircut, nail trim, and ear cleaning. Your dog leaves
                  clean and happy.
                </p>
              </article>
            </div>
            <div className="cw">
              <article className="card c4">
                <svg
                  className="ic"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 8h12l-1 12H7L6 8zM9 8a3 3 0 0 1 6 0" />
                </svg>
                <h3>Boutique</h3>
                <div className="pr">Treats · Toys · Essentials</div>
                <p>
                  Healthy treats, toys, and everyday essentials for your dog.
                </p>
              </article>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
