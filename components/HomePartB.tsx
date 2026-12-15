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

const IMG = {
  milo: "/assets/img/milo.webp",
  bella: "/assets/img/bella.webp",
  dogs: "/assets/img/dogs.webp",
  before: "/assets/img/before.webp",
  after: "/assets/img/after.webp",
  play: "/assets/img/play.webp",
  boutique: "/assets/img/boutique.webp",
  luna: "/assets/img/luna.webp",
  pickup: "/assets/img/pickup.webp",
} as const;

const ALT: Record<keyof typeof IMG, string> = {
  dogs: "Dogs playing together at Wag & Wander dog daycare in Austin, TX",
  play: "Bright indoor play area at Wag & Wander with a golden retriever",
  after: "Rocky after grooming: neatly trimmed and fluffy",
  before: "Rocky before grooming: a shaggy, overgrown coat",
  bella: "Bella the French Bulldog after grooming",
  luna: "Luna getting a bubble bath at the grooming salon",
  milo: "Milo the Golden Retriever playing in the daycare yard",
  boutique: "Dog treats, toys and leashes on the boutique shelves",
  pickup: "A happy owner hugging their dog at pick-up time",
};

const POS: Record<keyof typeof IMG, string> = {
  dogs: "45% 60%",
  play: "62% 50%",
  milo: "55% 50%",
  bella: "50% 35%",
  luna: "50% 40%",
  pickup: "42% 40%",
  boutique: "75% 50%",
  after: "50% 40%",
  before: "50% 40%",
};

const GAL: Array<[keyof typeof IMG, number, string]> = [
  ["milo", 300, "Milo the Golden Retriever playing in the yard"],
  ["bella", 380, "Bella the French Bulldog after grooming"],
  ["dogs", 340, "Dogs playing together in daycare"],
  ["after", 260, "Before / after grooming \u2014 Rocky"],
  ["play", 360, "Our play area inside"],
  ["boutique", 300, "Treats and toys in the Boutique"],
  ["luna", 340, "Luna getting a bath"],
  ["pickup", 280, "Happy pick-up time with the owner"],
];

const COL_IDX = [
  [0, 3, 6],
  [1, 4, 7],
  [2, 5],
];

// Deterministic bubbles matching reference distribution (10px..64px across #grooming)
const BUBBLES = [
  { s: 24, l: 8, t: 18 },
  { s: 46, l: 19, t: 74 },
  { s: 16, l: 31, t: 42 },
  { s: 58, l: 44, t: 86 },
  { s: 32, l: 57, t: 14 },
  { s: 14, l: 68, t: 62 },
  { s: 50, l: 79, t: 28 },
  { s: 22, l: 91, t: 81 },
  { s: 38, l: 14, t: 51 },
  { s: 62, l: 36, t: 92 },
  { s: 20, l: 52, t: 35 },
  { s: 42, l: 64, t: 9 },
  { s: 28, l: 85, t: 56 },
  { s: 54, l: 25, t: 88 },
];

const ABOUT_TEXT =
  "Wag & Wander is a dog daycare, grooming, and boutique in Austin, Texas. We started Wag & Wander because we believe every dog deserves a happy, safe place to play while their humans are away. Our team loves dogs like our own, and every day here is full of play, cuddles, and care.";

function SplitWords({ text, tag = "w" }: { text: string; tag?: string }) {
  const parts = text.split(/(\s+)/);
  return (
    <>
      {parts.map((part, idx) => {
        if (!part || /^\s+$/.test(part)) {
          return <Fragment key={idx}>{part}</Fragment>;
        }
        return (
          <span className={tag} aria-hidden="true" key={idx}>
            {part}
          </span>
        );
      })}
    </>
  );
}

function PhotoFrame({
  imgKey,
  height,
  caption,
}: {
  imgKey: keyof typeof IMG;
  height: number;
  caption?: string;
}) {
  return (
    <div className="fr" style={{ "--h": `${height}px` } as CSSProperties}>
      <div className="in">
        <img
          src={IMG[imgKey]}
          alt={ALT[imgKey]}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: POS[imgKey] }}
        />
      </div>
      {caption ? <span className="cap">{caption}</span> : null}
    </div>
  );
}

export function HomePartB() {
  const rootRef = useRef<HTMLDivElement>(null);
  const baRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const touchedRef = useRef(false);

  const setSlider = (value: number) => {
    baRef.current?.style.setProperty("--p", `${value}%`);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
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

      // .fr parallax image frames
      root.querySelectorAll<HTMLElement>(".fr").forEach((f) => {
        const inner = f.querySelector(".in");
        if (!inner) return;
        gsap.fromTo(
          inner,
          { yPercent: -9 },
          {
            yPercent: 9,
            ease: "none",
            scrollTrigger: {
              trigger: f,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });

      // #daycare timeline progress line & steps
      gsap.set(".steps .pg", { scaleY: 0 });
      gsap.to(".steps .pg", {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: ".steps",
          start: "top 70%",
          end: "bottom 70%",
          scrub: true,
        },
      });
      root.querySelectorAll<HTMLElement>(".step").forEach((s, i) => {
        gsap.from(s, {
          x: (i % 2 ? -1 : 1) * 120,
          opacity: 0,
          rotate: (i % 2 ? -1 : 1) * 3,
          duration: 1,
          ease: "power3.out",
          scrollTrigger: { trigger: s, start: "top 88%" },
        });
      });

      // #grooming checklist + checkmark stroke draw
      root.querySelectorAll<HTMLElement>(".gl li").forEach((li, i) => {
        gsap.from(li, {
          x: -60,
          opacity: 0,
          duration: 0.7,
          delay: i * 0.1,
          ease: "power3.out",
          scrollTrigger: { trigger: ".gl", start: "top 85%" },
        });
        const path = li.querySelector("path");
        if (path) {
          gsap.fromTo(
            path,
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              duration: 0.7,
              delay: 0.3 + i * 0.12,
              scrollTrigger: { trigger: ".gl", start: "top 85%" },
            }
          );
        }
      });

      // #grooming floating bubbles
      root.querySelectorAll<HTMLElement>(".bub").forEach((b) => {
        gsap.to(b, {
          y: -(+(b.dataset.s || 0)) * 7,
          ease: "none",
          scrollTrigger: {
            trigger: "#grooming",
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        });
      });

      // #ba before/after entrance + demo sweep
      gsap.from("#ba", {
        scale: 0.8,
        rotate: 4,
        opacity: 0,
        duration: 1.1,
        ease: "power3.out",
        scrollTrigger: {
          trigger: "#ba",
          start: "top 85%",
          onEnter: () => {
            const o = { v: 50 };
            const sync = () => {
              if (!touchedRef.current) {
                if (rangeRef.current) rangeRef.current.value = String(o.v);
                setSlider(o.v);
              }
            };
            gsap
              .timeline()
              .to(o, {
                v: 12,
                duration: 1,
                ease: "power2.inOut",
                onUpdate: sync,
              })
              .to(o, {
                v: 88,
                duration: 1.6,
                ease: "power2.inOut",
                onUpdate: sync,
              })
              .to(o, {
                v: 50,
                duration: 1,
                ease: "power2.inOut",
                onUpdate: sync,
              });
          },
        },
      });

      // #about word-by-word opacity scrub
      gsap.fromTo(
        "#abt .w2",
        { opacity: 0.14 },
        {
          opacity: 1,
          stagger: 0.1,
          ease: "none",
          scrollTrigger: {
            trigger: "#abt",
            start: "top 82%",
            end: "bottom 55%",
            scrub: true,
          },
        }
      );

      // #gallery giant backdrop & staggered columns
      gsap.to(".giant", {
        xPercent: -38,
        ease: "none",
        scrollTrigger: {
          trigger: "#gallery",
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      });
      root.querySelectorAll<HTMLElement>(".col").forEach((c, i) => {
        gsap.fromTo(
          c,
          { y: [60, -40, 90][i] },
          {
            y: [-140, 120, -200][i],
            ease: "none",
            scrollTrigger: {
              trigger: "#cols",
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          }
        );
      });
      root.querySelectorAll<HTMLElement>(".col .fr").forEach((f, i) => {
        gsap.from(f, {
          scale: 0.82,
          opacity: 0,
          rotate: i % 2 ? 4 : -4,
          duration: 0.9,
          ease: "power3.out",
          scrollTrigger: { trigger: f, start: "top 94%" },
        });
      });

      // #reviews fanned card scrub
      root.querySelectorAll<HTMLElement>(".rev").forEach((r, i) => {
        gsap.from(r, {
          x: [-260, 0, 260][i],
          y: [40, 140, 40][i],
          rotate: [-10, 0, 10][i],
          opacity: 0,
          ease: "power3.out",
          scrollTrigger: {
            trigger: ".rg",
            start: "top 90%",
            end: "top 40%",
            scrub: 0.8,
          },
        });
      });

      // #book peeking poodle scrub + gentle idle bob
      gsap.from("#peek", {
        yPercent: 100,
        ease: "none",
        scrollTrigger: {
          trigger: "#book",
          start: "center bottom",
          end: "bottom bottom",
          scrub: 0.6,
        },
      });
      gsap.to("#peek", {
        y: -10,
        yoyo: true,
        repeat: -1,
        duration: 1.4,
        ease: "sine.inOut",
      });

      ScrollTrigger.refresh();
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={rootRef}>
      <section id="daycare" className="sheet" aria-labelledby="dc-h">
        <div className="wrap split">
          <div className="sticky">
            <span className="eyebrow">Daycare &amp; care</span>
            <h2
              className="disp rv"
              id="dc-h"
              aria-label="A day full of play, cuddles & care."
            >
              <SplitWords text="A day full of play, cuddles & care." />
            </h2>
            <p>
              From the first wag at drop-off to the happy reunion at pick-up,
              every dog gets a safe place to play while their humans are away.
            </p>
            <div className="pair">
              <PhotoFrame imgKey="dogs" height={260} />
              <PhotoFrame imgKey="play" height={260} />
            </div>
          </div>
          <div className="steps">
            <i className="pg" aria-hidden="true" />
            <div className="step" data-n="1">
              <h3>Free trial day</h3>
              <p>
                Your dog&apos;s first day of daycare is free, with a short trial
                assessment to make sure they feel comfortable.
              </p>
            </div>
            <div className="step" data-n="2">
              <h3>Supervised group play</h3>
              <p>
                New friends, plenty of space, and a team that loves dogs like
                their own.
              </p>
            </div>
            <div className="step" data-n="3">
              <h3>Rest time &amp; cuddles</h3>
              <p>
                Quiet breaks and lots of cuddles keep tails wagging all day long.
              </p>
            </div>
            <div className="step" data-n="4">
              <h3>Overnight stays</h3>
              <p>
                A cozy, safe sleepover with evening play and a morning walk.
              </p>
            </div>
            <div className="step" data-n="5">
              <h3>Happy pick-up</h3>
              <p>
                Home they go, happy and tired. That&apos;s the Wag &amp; Wander
                way.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section id="grooming" className="sheet" aria-labelledby="gr-h">
        <div className="wrap gg">
          <div>
            <span className="eyebrow">Grooming</span>
            <h2
              className="disp rv"
              id="gr-h"
              aria-label="Fresh, fluffy & feeling fabulous."
            >
              <SplitWords text="Fresh, fluffy & feeling fabulous." />
            </h2>
            <ul className="gl">
              <li>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path pathLength={1} d="M4 12l5 5L20 6" />
                </svg>
                Bath
              </li>
              <li>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path pathLength={1} d="M4 12l5 5L20 6" />
                </svg>
                Haircut
              </li>
              <li>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path pathLength={1} d="M4 12l5 5L20 6" />
                </svg>
                Nail trim
              </li>
              <li>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path pathLength={1} d="M4 12l5 5L20 6" />
                </svg>
                Ear cleaning
              </li>
            </ul>
            <div className="from">
              <small>from</small>$65
            </div>
            <p style={{ margin: "1em 0 1.6em", maxWidth: "34ch", opacity: 0.85 }}>
              Your dog leaves clean and happy.
            </p>
            <Link className="btn lt" href="/booking" data-cf="">
              Book a groom
            </Link>
          </div>
          <div>
            <div className="ba" id="ba" ref={baRef}>
              <img
                src={IMG.after}
                alt={ALT.after}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: POS.after }}
              />
              <img
                className="bf"
                src={IMG.before}
                alt={ALT.before}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: POS.before }}
              />
              <span className="tag b">Before</span>
              <span className="tag a">After</span>
              <div className="bar">
                <span>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M9 6l-6 6 6 6M15 6l6 6-6 6" />
                  </svg>
                </span>
              </div>
              <input
                ref={rangeRef}
                type="range"
                min={0}
                max={100}
                defaultValue={50}
                aria-label="Drag to compare before and after grooming"
                onInput={(e) => {
                  touchedRef.current = true;
                  setSlider(Number((e.target as HTMLInputElement).value));
                }}
              />
            </div>
            <div className="gt">
              <PhotoFrame imgKey="bella" height={200} />
              <PhotoFrame imgKey="luna" height={200} />
            </div>
          </div>
        </div>
        {BUBBLES.map((b, idx) => (
          <i
            key={idx}
            className="bub"
            data-s={b.s}
            aria-hidden="true"
            style={{
              width: `${b.s}px`,
              height: `${b.s}px`,
              left: `${b.l}%`,
              top: `${b.t}%`,
            }}
          />
        ))}
      </section>

      <section id="about" className="sheet" aria-labelledby="ab-h">
        <div className="wrap">
          <span className="eyebrow" id="ab-h">
            About us
          </span>
          <p className="big" id="abt" aria-label={ABOUT_TEXT}>
            <SplitWords text={ABOUT_TEXT} tag="w2" />
          </p>
        </div>
      </section>

      <section id="gallery" className="sheet" aria-labelledby="ga-h">
        <div className="giant" aria-hidden="true">
          Gallery · Gallery
        </div>
        <div className="wrap" style={{ position: "relative" }}>
          <div className="head">
            <span className="eyebrow">Gallery</span>
            <h2
              className="disp rv"
              id="ga-h"
              aria-label="Life at Wag & Wander."
            >
              <SplitWords text="Life at Wag & Wander." />
            </h2>
            <p>
              A peek at the happy faces, the play area and the boutique shelves.
            </p>
          </div>
          <div className="cols" id="cols">
            {COL_IDX.map((col, cIdx) => (
              <div className="col" key={cIdx}>
                {col.map((galIdx) => {
                  const [imgKey, height, caption] = GAL[galIdx];
                  return (
                    <PhotoFrame
                      key={imgKey}
                      imgKey={imgKey}
                      height={height}
                      caption={caption}
                    />
                  );
                })}
              </div>
            ))}
          </div>
          <div
            style={{
              textAlign: "center",
              marginTop: "clamp(30px,5vw,60px)",
            }}
          >
            <Link className="btn ghost" href="/gallery">
              See the full gallery
            </Link>
          </div>
        </div>
      </section>

      <section id="reviews" className="sheet" aria-labelledby="rv-h">
        <div className="wrap">
          <div className="head">
            <span className="eyebrow">Reviews</span>
            <h2 className="disp rv" id="rv-h" aria-label="Tails don't lie.">
              <SplitWords text="Tails don't lie." />
            </h2>
          </div>
          <div className="rg">
            <figure className="rev">
              <p>
                Milo loves it here! He comes home happy and tired every time.
              </p>
              <cite>
                <svg viewBox="0 0 24 24">
                  <use href="#paw" />
                </svg>
                Emily R.
              </cite>
            </figure>
            <figure className="rev">
              <p>The best grooming in Austin. Bella always looks amazing.</p>
              <cite>
                <svg viewBox="0 0 24 24">
                  <use href="#paw" />
                </svg>
                Jessica M.
              </cite>
            </figure>
            <figure className="rev">
              <p>I finally found a daycare I trust. The team is wonderful.</p>
              <cite>
                <svg viewBox="0 0 24 24">
                  <use href="#paw" />
                </svg>
                Daniel K.
              </cite>
            </figure>
          </div>
        </div>
      </section>

      <section id="book" className="sheet" aria-labelledby="bk-h">
        <div className="wrap">
          <span className="eyebrow" style={{ color: "var(--peach)" }}>
            Book a visit
          </span>
          <h2
            className="disp rv"
            id="bk-h"
            aria-label="Ready for a tail-wagging first day?"
          >
            <SplitWords text="Ready for a tail-wagging first day?" />
          </h2>
          <p className="t">
            Your dog&apos;s first day of daycare is free. Tell us about your pup
            and pick a date, and we&apos;ll take it from there.
          </p>
          <div className="cta">
            <Link className="btn lt" href="/booking" data-cf="">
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
            <a
              className="btn ghost"
              style={{ color: "var(--cream)", borderColor: "var(--cream)" }}
              href="tel:+15125550147"
            >
              Call (512) 555-0147
            </a>
          </div>
          <div className="hrs">
            <span>Mon–Sat · 7 AM–7 PM</span>
            <span>Sunday closed</span>
            <span>1234 South Congress Ave, Austin, TX 78704</span>
          </div>
          <img
            className="peek"
            id="peek"
            alt="A poodle in a teal bandana waving hello"
            src="/assets/img/peek.webp"
          />
        </div>
      </section>
    </div>
  );
}
