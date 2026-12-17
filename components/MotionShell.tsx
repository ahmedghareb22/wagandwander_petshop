"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useCart } from "./CartProvider";
import { useNav } from "./NavProvider";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface MotionContextValue {
  burst: (x: number, y: number) => void;
  scrollTo: (target: string | number | HTMLElement, offset?: number) => void;
}

const MotionContext = createContext<MotionContextValue | null>(null);

const LMSG = [
  "Warming up the play area…",
  "Fluffing the cushions…",
  "Fetching the fun…",
  "Almost there, tail wagging…",
];

type WipePhase = "idle" | "covering" | "covered" | "revealing";

export function MotionShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { closeCart } = useCart();
  const { closeMenu } = useNav();

  const lenisRef = useRef<Lenis | null>(null);
  const wipeRef = useRef<HTMLDivElement>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const wipePhaseRef = useRef<WipePhase>("idle");
  const wipeTlRef = useRef<gsap.core.Timeline | null>(null);
  const pendingHashRef = useRef<string | null>(null);
  const mountedRef = useRef(false);

  const burst = useCallback((x: number, y: number) => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const chars = ["🐾", "✦", "●", "★"];
    const colors = ["#f0821f", "#034d54", "#ffd9b8"];
    for (let i = 0; i < 16; i++) {
      const s = document.createElement("span");
      s.className = "cf";
      s.textContent = chars[i % 4];
      s.style.color = colors[i % 3];
      document.body.append(s);
      gsap.fromTo(
        s,
        { x, y, scale: 0.4, opacity: 1 },
        {
          x: x + (Math.random() - 0.5) * 340,
          y: y - 60 - Math.random() * 220,
          rotation: (Math.random() - 0.5) * 540,
          scale: 1 + Math.random(),
          opacity: 0,
          duration: 1.1 + Math.random() * 0.6,
          ease: "power3.out",
          onComplete: () => s.remove(),
        }
      );
    }
  }, []);

  const scrollTo = useCallback(
    (target: string | number | HTMLElement, offset = -10) => {
      const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const lenis = lenisRef.current;
      if (lenis) {
        lenis.scrollTo(target, { offset });
        return;
      }
      if (typeof target === "number") {
        window.scrollTo({ top: target, behavior: still ? "auto" : "smooth" });
      } else {
        const el =
          typeof target === "string"
            ? document.querySelector(target)
            : target;
        el?.scrollIntoView({ behavior: still ? "auto" : "smooth" });
      }
    },
    []
  );

  // Page loader orchestration (hides the server-rendered #loader cleanly)
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ldr = document.getElementById("loader");
    if (
      !ldr ||
      ldr.classList.contains("out") ||
      window.location.pathname.startsWith("/admin")
    ) {
      if (ldr) {
        ldr.classList.add("out");
        ldr.style.display = "none";
      }
      document.documentElement.classList.remove("ld");
      return;
    }
    document.documentElement.classList.add("ld");

    const task = {
      fonts: 0,
      video: 0,
      load: document.readyState === "complete" ? 1 : 0,
    };

    const vw = document.getElementById("vw") as HTMLVideoElement | null;
    if (!vw || window.location.pathname !== "/") {
      task.video = 1;
    } else if (vw.readyState >= 2) {
      task.video = 1;
    } else {
      const onVideoReady = () => {
        task.video = 1;
      };
      vw.addEventListener("loadeddata", onVideoReady, { once: true });
      vw.addEventListener("error", onVideoReady, { once: true });
    }

    const onLoad = () => {
      task.load = 1;
    };
    window.addEventListener("load", onLoad);

    document.fonts.ready
      .catch(() => {})
      .then(() => {
        task.fonts = 1;
      });

    const fallbackTimer = window.setTimeout(() => {
      task.fonts = 1;
      task.video = 1;
      task.load = 1;
    }, 5000);

    if (!still) {
      gsap.globalTimeline.pause();
    }

    let shown = 0;
    let finished = false;
    let rafId = 0;
    let hideTimer = 0;
    let resumeTimer = 0;
    const t0 = performance.now();

    const finish = () => {
      if (finished) return;
      finished = true;
      ldr.classList.add("out");
      document.documentElement.classList.remove("ld");
      hideTimer = window.setTimeout(() => {
        ldr.style.display = "none";
      }, 1200);
      resumeTimer = window.setTimeout(() => {
        gsap.globalTimeline.resume();
        window.dispatchEvent(new CustomEvent("ww:loaded"));
      }, 420);
    };

    const tick = () => {
      const t = performance.now() - t0;
      const goal = (task.fonts + task.video + task.load) / 3;
      shown = Math.min(goal, shown + Math.max((goal - shown) * 0.09, 0.006));
      const bar = ldr.querySelector(".ld-bar i") as HTMLElement | null;
      const pct = ldr.querySelector(".ld-pct");
      const msg = ldr.querySelector(".ld-msg");
      if (bar) bar.style.setProperty("--p", String(shown));
      if (pct) pct.textContent = `${Math.round(shown * 100)}%`;
      if (msg) {
        msg.textContent =
          LMSG[Math.min(LMSG.length - 1, Math.floor(t / 1100))];
      }
      if ((shown >= 0.995 && t > (still ? 200 : 1600)) || t > 7500) {
        finish();
        return;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(hideTimer);
      window.clearTimeout(resumeTimer);
      window.removeEventListener("load", onLoad);
      document.documentElement.classList.remove("ld");
      gsap.globalTimeline.resume();
    };
  }, []);

  // Lenis smooth scroll + GSAP ticker sync
  useEffect(() => {
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (still) return;

    const lenis = new Lenis({ lerp: 0.1 });
    lenisRef.current = lenis;

    const onScroll = () => ScrollTrigger.update();
    lenis.on("scroll", onScroll);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.off("scroll", onScroll);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Global ScrollTrigger.refresh() + Lenis resize once fonts and page images finish loading
  useEffect(() => {
    let disposed = false;
    let rafId = 0;
    const refreshLayout = () => {
      if (disposed || rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        if (disposed) return;
        lenisRef.current?.resize();
        ScrollTrigger.refresh();
      });
    };

    window.addEventListener("load", refreshLayout);
    window.addEventListener("ww:loaded", refreshLayout);
    document.fonts?.ready?.then(refreshLayout).catch(() => {});

    return () => {
      disposed = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("load", refreshLayout);
      window.removeEventListener("ww:loaded", refreshLayout);
    };
  }, []);

  // Fine-pointer custom cursor
  useEffect(() => {
    const fine = window.matchMedia(
      "(hover: hover) and (pointer: fine)"
    ).matches;
    const cur = curRef.current;
    if (!fine || !cur) return;

    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      tx = e.clientX;
      ty = e.clientY;
      cur.style.opacity = "1";
    };

    const onOver = (e: PointerEvent) => {
      const target = e.target as Element | null;
      cur.classList.toggle(
        "big",
        Boolean(target?.closest("a,button,.card,.ba"))
      );
    };

    const loop = () => {
      x += (tx - x) * 0.18;
      y += (ty - y) * 0.18;
      cur.style.transform = `translate(${x - 17}px,${y - 17}px)`;
      rafId = window.requestAnimationFrame(loop);
    };

    window.addEventListener("pointermove", onMove);
    document.addEventListener("pointerover", onOver);
    rafId = window.requestAnimationFrame(loop);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
    };
  }, []);

  // Delegated [data-cf] confetti burst
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      const cf = target?.closest("[data-cf]");
      if (cf) {
        burst(e.clientX, e.clientY);
      }
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [burst]);

  // Intercept internal link clicks for .wipe transition & smooth hash scrolling
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey
      ) {
        return;
      }
      const target = e.target as Element | null;
      const anchor = target?.closest("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (
        anchor.hasAttribute("download") ||
        anchor.hasAttribute("data-no-wipe")
      ) {
        return;
      }

      const rawHref = anchor.getAttribute("href") || "";
      if (
        !rawHref ||
        rawHref.startsWith("mailto:") ||
        rawHref.startsWith("tel:") ||
        rawHref.startsWith("javascript:")
      ) {
        return;
      }

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;

      const still = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      const samePath =
        url.pathname === window.location.pathname &&
        url.search === window.location.search;

      // Same-route anchor or scroll-to-top
      if (samePath) {
        e.preventDefault();
        closeMenu();
        closeCart();
        if (url.hash) {
          const id = decodeURIComponent(url.hash.slice(1));
          const el = document.getElementById(id);
          if (el) {
            if (lenisRef.current) {
              lenisRef.current.scrollTo(el, { offset: -10 });
            } else {
              el.scrollIntoView({ behavior: still ? "auto" : "smooth" });
            }
          }
          window.history.replaceState(
            null,
            "",
            `${url.pathname}${url.search}${url.hash}`
          );
        } else {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(0);
          } else {
            window.scrollTo({ top: 0, behavior: still ? "auto" : "smooth" });
          }
        }
        return;
      }

      // Cross-route navigation with .wipe curtain
      e.preventDefault();
      closeMenu();
      closeCart();

      const dest = `${url.pathname}${url.search}${url.hash}`;
      pendingHashRef.current = url.hash || null;

      const wp = wipeRef.current;
      if (still || !wp) {
        ScrollTrigger.getAll().forEach((t) => t.kill());
        router.push(dest);
        return;
      }

      if (wipePhaseRef.current === "covering") return;
      wipePhaseRef.current = "covering";
      wipeTlRef.current?.kill();

      const img = wp.querySelector("img");
      const paws = wp.querySelectorAll(".wt svg");

      wipeTlRef.current = gsap
        .timeline({
          onComplete: () => {
            wipePhaseRef.current = "covered";
            ScrollTrigger.getAll().forEach((t) => t.kill());
            router.push(dest);
          },
        })
        .set(wp, { display: "grid", yPercent: 100 })
        .set(paws, { scale: 0, opacity: 0 })
        .set(img, { scale: 0.5, opacity: 0 })
        .to(wp, { yPercent: 0, duration: 0.5, ease: "power3.inOut" })
        .to(
          img,
          { scale: 1, opacity: 1, duration: 0.45, ease: "back.out(2)" },
          "-=0.2"
        )
        .to(
          paws,
          {
            scale: 1,
            opacity: 1,
            stagger: 0.07,
            duration: 0.3,
            ease: "back.out(2.4)",
          },
          "-=0.3"
        );
    };

    document.addEventListener("click", onDocClick, true);
    return () => document.removeEventListener("click", onDocClick, true);
  }, [router, closeMenu, closeCart]);

  // Browser back/forward cleanup
  useEffect(() => {
    const onPopState = () => {
      ScrollTrigger.getAll().forEach((t) => t.kill());
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  // Post-navigation scroll reset, ScrollTrigger refresh, and .wipe reveal
  useEffect(() => {
    const scrollToHash = (targetHash: string) => {
      if (!targetHash) return;
      const id = decodeURIComponent(targetHash.slice(1));
      const el = document.getElementById(id);
      if (!el) return;
      ScrollTrigger.refresh();
      lenisRef.current?.resize();
      if (lenisRef.current) {
        lenisRef.current.scrollTo(el, { offset: -10, immediate: true });
      } else {
        el.scrollIntoView();
      }
    };

    if (!mountedRef.current) {
      mountedRef.current = true;
      if (window.location.hash) {
        const initialHash = window.location.hash;
        window.requestAnimationFrame(() => {
          scrollToHash(initialHash);
        });
      }
      return;
    }

    closeMenu();
    closeCart();

    const hash = pendingHashRef.current || window.location.hash;
    pendingHashRef.current = null;

    lenisRef.current?.resize();
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }

    let timerId = 0;
    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
      lenisRef.current?.resize();
      if (hash) {
        scrollToHash(hash);
        // Re-align once fonts/layout settle if user hasn't scrolled
        timerId = window.setTimeout(() => {
          if (window.location.hash === hash) {
            scrollToHash(hash);
          }
        }, 120);
      }
    });

    const wp = wipeRef.current;
    if (
      wp &&
      (wipePhaseRef.current === "covered" ||
        wipePhaseRef.current === "covering")
    ) {
      wipePhaseRef.current = "revealing";
      wipeTlRef.current?.kill();
      wipeTlRef.current = gsap
        .timeline({
          onComplete: () => {
            wipePhaseRef.current = "idle";
          },
        })
        .to(wp, {
          yPercent: -100,
          duration: 0.55,
          ease: "power3.inOut",
          delay: 0.25,
        })
        .set(wp, { display: "none" });
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId) window.clearTimeout(timerId);
    };
  }, [pathname, closeMenu, closeCart]);

  return (
    <MotionContext.Provider value={{ burst, scrollTo }}>
      {children}
      <div className="cur" ref={curRef} aria-hidden="true" />
      <div className="wipe" ref={wipeRef} aria-hidden="true">
        <img src="/assets/img/logo.png" alt="" />
        <div className="wt">
          {[0, 1, 2, 3].map((i) => (
            <svg
              key={i}
              style={{ "--i": i } as CSSProperties}
              viewBox="0 0 24 24"
            >
              <use href="#paw" />
            </svg>
          ))}
        </div>
      </div>
    </MotionContext.Provider>
  );
}

export function useMotion() {
  const ctx = useContext(MotionContext);
  if (!ctx) {
    throw new Error("useMotion must be used within a MotionShell");
  }
  return ctx;
}
