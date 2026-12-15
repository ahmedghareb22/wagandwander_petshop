"use client";

import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export function PageEntrance({
  children,
  parallaxFrames = false,
}: {
  children: ReactNode;
  parallaxFrames?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = rootRef.current;
    if (!root) return;

    const ctx = gsap.context(() => {
      const targets = root.querySelectorAll(".pg-in > *");
      if (targets.length) {
        gsap.from(targets, {
          y: 30,
          opacity: 0,
          stagger: 0.08,
          duration: 0.8,
          ease: "power3.out",
          delay: 0.1,
        });
      }

      if (parallaxFrames) {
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
      }

      ScrollTrigger.refresh();
    }, root);

    return () => ctx.revert();
  }, [parallaxFrames]);

  return <div ref={rootRef}>{children}</div>;
}
