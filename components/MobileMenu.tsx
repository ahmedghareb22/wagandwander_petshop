"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useNav } from "./NavProvider";

const LINKS = [
  { href: "/services", label: "Services" },
  { href: "/gallery", label: "Gallery" },
  { href: "/contact", label: "About" },
  { href: "/contact", label: "Contact" },
  { href: "/shop", label: "Shop" },
  { href: "/booking", label: "Book a visit" },
];

export function MobileMenu() {
  const { menuOpen, closeMenu } = useNav();

  return (
    <div
      className={`menu${menuOpen ? " open" : ""}`}
      id="menu"
      aria-hidden={!menuOpen}
    >
      {LINKS.map((item, i) => (
        <Link
          key={`${item.href}-${item.label}`}
          style={{ "--i": i } as CSSProperties}
          href={item.href}
          onClick={closeMenu}
        >
          {item.label}
        </Link>
      ))}
    </div>
  );
}
