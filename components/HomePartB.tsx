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
import {
  isFreeDayOffer,
  safeHref,
  splitHoursLines,
  toTelHref,
} from "@/lib/defaults";
import { IMG, POS, type ImgKey } from "@/lib/media";
import type {
  GalleryPhoto,
  ServiceItem,
  SiteSettings,
} from "@/lib/types";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

const PREVIEW_HEIGHTS = [300, 380, 340, 260, 360, 300, 340, 280];

const URL_TO_POS: Record<string, string> = Object.fromEntries(
  (Object.keys(IMG) as ImgKey[]).map((k) => [IMG[k], POS[k]])
);

// Deterministic soap bubbles distributed across #grooming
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
  const parts = text.trim().split(/(\s+)/);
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
  src,
  alt,
  height,
  caption,
  objectPosition,
}: {
  src: string;
  alt: string;
  height: number;
  caption?: string;
  objectPosition?: string;
}) {
  return (
    <div className="fr" style={{ "--h": `${height}px` } as CSSProperties}>
      <div className="in">
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={{ objectPosition: objectPosition || URL_TO_POS[src] || "50% 45%" }}
        />
      </div>
      {caption ? <span className="cap">{caption}</span> : null}
    </div>
  );
}

export function HomePartB({
  settings,
  services,
  gallery,
}: {
  settings: SiteSettings;
  services: ServiceItem[];
  gallery: GalleryPhoto[];
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const baRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLInputElement>(null);
  const touchedRef = useRef(false);

  const { offer, contact } = settings;
  const groomingService = services.find((s) => /groom/i.test(s.name));
  const groomingPrice = groomingService?.price ?? 65;

  const rawGroomItems = groomingService?.items || [];
  const isDefaultGroomItems =
    rawGroomItems.length === 3 &&
    rawGroomItems[0] === "Bath & haircut" &&
    rawGroomItems[1] === "Nail trim" &&
    rawGroomItems[2] === "Ear cleaning";
  const groomingChecklist = isDefaultGroomItems
    ? ["Bath", "Haircut", "Nail trim", "Ear cleaning"]
    : rawGroomItems.length > 0
      ? rawGroomItems
      : ["Bath", "Haircut", "Nail trim", "Ear cleaning"];

  // First 8 active photos spread across 3 columns cleanly (supports 3..12 photos)
  const previewPhotos = gallery.slice(0, 8);
  const columns: Array<Array<{ photo: GalleryPhoto; height: number }>> = [
    [],
    [],
    [],
  ];
  previewPhotos.forEach((photo, idx) => {
    columns[idx % 3].push({
      photo,
      height: PREVIEW_HEIGHTS[idx] || 300,
    });
  });

  const hoursLines = splitHoursLines(contact.hours);

  const setSlider = (value: number) => {
    baRef.current?.style.setProperty("--p", `${value}%`);
  };

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      // h2.rv word reveals (handles arbitrary word counts)
      root.querySelectorAll<HTMLElement>("h2.rv").forEach((h) => {
        const words = h.querySelectorAll(".w");
        if (!words.length) return;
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
      const mm = gsap.matchMedia();
      mm.add("(min-width: 901px)", () => {
        root.querySelectorAll<HTMLElement>(".col").forEach((c, i) => {
          gsap.fromTo(
            c,
            { y: [60, -40, 90][i] ?? 0 },
            {
              y: [-140, 120, -200][i] ?? 0,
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
      });

      mm.add("(max-width: 900px)", () => {
        root.querySelectorAll<HTMLElement>(".col").forEach((c, i) => {
          if (i < 2) {
            gsap.fromTo(
              c,
              { y: i === 0 ? 24 : -24 },
              {
                y: i === 0 ? -36 : 36,
                ease: "none",
                scrollTrigger: {
                  trigger: "#cols",
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              }
            );
          }
        });
        root.querySelectorAll<HTMLElement>(".rev").forEach((r) => {
          gsap.from(r, {
            y: 44,
            opacity: 0,
            duration: 0.7,
            ease: "power3.out",
            scrollTrigger: {
              trigger: r,
              start: "top 92%",
            },
          });
        });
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

    let disposed = false;
    let rafRefresh = 0;
    const scheduleRefresh = () => {
      if (disposed || rafRefresh) return;
      rafRefresh = window.requestAnimationFrame(() => {
        rafRefresh = 0;
        if (!disposed) ScrollTrigger.refresh();
      });
    };

    const imgCleanups: Array<() => void> = [];
    root.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
      if (!img.complete) {
        img.addEventListener("load", scheduleRefresh, { once: true });
        img.addEventListener("error", scheduleRefresh, { once: true });
        imgCleanups.push(() => {
          img.removeEventListener("load", scheduleRefresh);
          img.removeEventListener("error", scheduleRefresh);
        });
      }
    });

    document.fonts?.ready?.then(scheduleRefresh).catch(() => {});

    return () => {
      disposed = true;
      if (rafRefresh) window.cancelAnimationFrame(rafRefresh);
      imgCleanups.forEach((fn) => fn());
      ctx.revert();
    };
  }, [previewPhotos.length, offer.enabled]);

  const freeDayOffer = offer.enabled && isFreeDayOffer(offer);
  const bookHeading = freeDayOffer
    ? "Ready for a tail-wagging first day?"
    : "Ready for a tail-wagging day?";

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
              <PhotoFrame
                src={IMG.dogs}
                alt="Dogs playing together at Wag & Wander dog daycare in Austin, TX"
                height={260}
                objectPosition={POS.dogs}
              />
              <PhotoFrame
                src={IMG.play}
                alt="Bright indoor play area at Wag & Wander with a golden retriever"
                height={260}
                objectPosition={POS.play}
              />
            </div>
          </div>
          <div className="steps">
            <i className="pg" aria-hidden="true" />
            <div className="step" data-n="1">
              <h3>
                {freeDayOffer
                  ? "Free trial day"
                  : offer.enabled && offer.pill
                    ? offer.pill
                    : "Trial assessment"}
              </h3>
              <p>
                {freeDayOffer
                  ? "Your dog's first day of daycare is free, with a short trial assessment to make sure they feel comfortable."
                  : "Every new dog starts with a short trial assessment to make sure they feel comfortable and ready to play."}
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
              {groomingChecklist.map((item) => (
                <li key={item}>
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
                  {item}
                </li>
              ))}
            </ul>
            <div className="from">
              <small>from</small>${groomingPrice}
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
                alt="Rocky after grooming: neatly trimmed and fluffy"
                loading="lazy"
                decoding="async"
                style={{ objectPosition: POS.after }}
              />
              <img
                className="bf"
                src={IMG.before}
                alt="Rocky before grooming: a shaggy, overgrown coat"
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
              <PhotoFrame
                src={IMG.bella}
                alt="Bella the French Bulldog after grooming"
                height={200}
                objectPosition={POS.bella}
              />
              <PhotoFrame
                src={IMG.luna}
                alt="Luna getting a bubble bath at the grooming salon"
                height={200}
                objectPosition={POS.luna}
              />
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
            {columns.map((col, cIdx) => (
              <div className="col" key={cIdx}>
                {col.map(({ photo, height }, pIdx) => (
                  <PhotoFrame
                    key={photo.id || `${photo.imageUrl}-${pIdx}`}
                    src={photo.imageUrl}
                    alt={photo.alt}
                    height={height}
                    caption={photo.caption}
                  />
                ))}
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
            aria-label={bookHeading}
          >
            <SplitWords text={bookHeading} />
          </h2>
          <p className="t">
            {freeDayOffer
              ? "Your dog\u2019s first day of daycare is free. Tell us about your pup and pick a date, and we\u2019ll take it from there."
              : offer.enabled && offer.pill
                ? `${offer.pill}. Tell us about your pup and pick a date, and we\u2019ll take it from there.`
                : "Tell us about your pup and pick a date, and we\u2019ll take it from there."}
          </p>
          <div className="cta">
            <Link
              className="btn lt"
              href={offer.enabled ? safeHref(offer.ctaHref, "/booking") : "/booking"}
              data-cf=""
            >
              {freeDayOffer
                ? "Book your dog\u2019s first day free "
                : offer.enabled
                  ? `${offer.ctaLabel || "Book a visit"} `
                  : "Book a visit "}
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
              href={toTelHref(contact.phone)}
            >
              Call {contact.phone}
            </a>
          </div>
          <div className="hrs">
            {hoursLines.map((line) => (
              <span key={line}>{line}</span>
            ))}
            <span>{contact.address}</span>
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
