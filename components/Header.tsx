"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { useCart } from "./CartProvider";
import { useNav } from "./NavProvider";

export function Header() {
  const { count, isOpen, toggleCart } = useCart();
  const { menuOpen, toggleMenu } = useNav();
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const [pill, setPill] = useState(false);
  const [hide, setHide] = useState(false);

  useEffect(() => {
    setHide(false);
  }, [pathname]);

  useEffect(() => {
    let lastY = window.scrollY || 0;
    const onScroll = () => {
      const y = window.scrollY;
      setPill(y > 60);
      setHide(y > lastY && y > 360 && !menuOpen);
      lastY = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from(".hd-in", {
        y: -60,
        opacity: 0,
        duration: 0.9,
        ease: "power3.out",
        delay: 0.3,
      });
    }, headerRef);
    return () => ctx.revert();
  }, []);

  const cls = [pill && "pill", hide && "hide", menuOpen && "mo"]
    .filter(Boolean)
    .join(" ");

  return (
    <header id="hd" ref={headerRef} className={cls || undefined}>
      <div className="hd-in">
        <nav className="nl" aria-label="Main">
          <Link href="/services">Services</Link>
          <Link href="/gallery">Gallery</Link>
          <Link href="/shop">Shop</Link>
        </nav>
        <Link className="mark" href="/" aria-label="Wag & Wander — home">
          <img src="/assets/img/logo.png" alt="Wag & Wander logo" />
        </Link>
        <div className="nr">
          <nav aria-label="Secondary">
            <Link href="/contact">About</Link>
            <Link href="/contact">Contact</Link>
          </nav>
          <Link className="btn sm" href="/booking" data-cf="">
            Book a visit
          </Link>
          <button
            className={`cartb${count > 0 ? " has" : ""}`}
            id="sh-cb"
            type="button"
            aria-label="Open cart"
            aria-controls="sh-cart"
            aria-expanded={isOpen}
            onClick={toggleCart}
          >
            <svg
              viewBox="0 0 24 24"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M6 8h12l-1 12H7z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <b id="sh-n">{count}</b>
          </button>
          <button
            className="burger"
            type="button"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="menu"
            onClick={toggleMenu}
          >
            <i />
            <i />
          </button>
        </div>
      </div>
    </header>
  );
}
