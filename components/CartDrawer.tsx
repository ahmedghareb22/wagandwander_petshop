"use client";

import { useEffect } from "react";
import { useCart } from "./CartProvider";

const money = (n: number) => `$${n.toFixed(2)}`;

export function CartDrawer() {
  const { items, isOpen, total, removeItem, closeCart } = useCart();

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as Element | null;
      if (isOpen && target && !target.closest("#sh-cart, #sh-cb")) {
        closeCart();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        closeCart();
      }
    };
    document.addEventListener("click", onDocClick);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, closeCart]);

  return (
    <aside
      className={`cartd${isOpen ? " open" : ""}`}
      id="sh-cart"
      aria-hidden={!isOpen}
    >
      <h2 className="disp" style={{ fontSize: "34px" }}>
        Your cart
      </h2>
      <ul id="sh-cl">
        {items.length > 0 ? (
          items.map((item, i) => (
            <li key={`${item.n}-${item.o}-${i}`}>
              <span>
                <b>{item.n}</b>
                <br />
                <small>
                  {item.o} &times; {item.q}
                </small>
              </span>
              <span>{money(item.p * item.q)}</span>
              <button
                type="button"
                data-x={i}
                aria-label={`Remove ${item.n}`}
                onClick={() => removeItem(i)}
              >
                &times;
              </button>
            </li>
          ))
        ) : (
          <li>Your cart is empty.</li>
        )}
      </ul>
      <div className="tot">
        <span>Total</span>
        <span id="sh-tot">{money(total)}</span>
      </div>
      <p className="hint" style={{ margin: 0 }}>
        Demo mode: checkout isn&rsquo;t connected yet.
      </p>
      <button
        className="btn ghost"
        type="button"
        id="sh-cx"
        onClick={closeCart}
      >
        Close
      </button>
    </aside>
  );
}
