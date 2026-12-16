import { createElement, type ReactNode } from "react";
import { getCatalogGroups } from "./content";
import { DEFAULT_PRODUCTS, groupProductsByCategory } from "./defaults";
import type {
  ProductArt,
  ProductItem,
  ProductVariant as ProductVariantObject,
  ShopCategoryGroup,
} from "./types";

export type ArtKey = ProductArt;
export type ProductVariant = ProductVariantObject;
export type Product = ProductItem;
export type Category = ShopCategoryGroup;

export const ART: Record<ArtKey, (color: string) => ReactNode> = {
  pouch: (c) =>
    createElement(
      "g",
      null,
      createElement("path", {
        d: "M50 30h100l8 20v160a12 12 0 0 1-12 12H54a12 12 0 0 1-12-12V50z",
        fill: c,
      }),
      createElement("rect", {
        x: 62,
        y: 90,
        width: 76,
        height: 76,
        rx: 16,
        fill: "#fcf0e4",
      }),
      createElement("use", {
        href: "#paw",
        x: 80,
        y: 106,
        width: 40,
        height: 40,
        style: { color: "#034d54" },
      }),
      createElement("path", {
        d: "M50 30h100",
        stroke: "#034d54",
        strokeWidth: 8,
        strokeLinecap: "round",
      })
    ),

  bone: (c) =>
    createElement(
      "g",
      { transform: "rotate(-35 100 120)", fill: c },
      createElement("rect", { x: 50, y: 104, width: 100, height: 32, rx: 10 }),
      createElement("circle", { cx: 48, cy: 104, r: 20 }),
      createElement("circle", { cx: 48, cy: 136, r: 20 }),
      createElement("circle", { cx: 152, cy: 104, r: 20 }),
      createElement("circle", { cx: 152, cy: 136, r: 20 })
    ),

  rope: (c) =>
    createElement(
      "g",
      { transform: "rotate(-30 100 120)" },
      createElement("rect", {
        x: 25,
        y: 100,
        width: 150,
        height: 40,
        rx: 20,
        fill: c,
      }),
      createElement("path", {
        d: "M60 100l-10 40M88 100l-10 40M116 100l-10 40M144 100l-10 40",
        stroke: "#fcf0e4",
        strokeWidth: 6,
      })
    ),

  ball: (c) =>
    createElement(
      "g",
      null,
      createElement("circle", { cx: 100, cy: 120, r: 64, fill: c }),
      createElement("path", {
        d: "M40 98c44 22 76 22 120 0M40 142c44-22 76-22 120 0",
        stroke: "#fcf0e4",
        strokeWidth: 6,
        fill: "none",
      })
    ),

  bottle: (c) =>
    createElement(
      "g",
      null,
      createElement("rect", {
        x: 72,
        y: 26,
        width: 56,
        height: 34,
        rx: 8,
        fill: "#034d54",
      }),
      createElement("rect", {
        x: 55,
        y: 58,
        width: 90,
        height: 158,
        rx: 26,
        fill: c,
      }),
      createElement("rect", {
        x: 68,
        y: 100,
        width: 64,
        height: 72,
        rx: 12,
        fill: "#fcf0e4",
      }),
      createElement("use", {
        href: "#paw",
        x: 82,
        y: 112,
        width: 36,
        height: 36,
        style: { color: "#034d54" },
      })
    ),

  brush: (c) =>
    createElement(
      "g",
      null,
      createElement("rect", {
        x: 88,
        y: 120,
        width: 24,
        height: 100,
        rx: 12,
        fill: "#034d54",
      }),
      createElement("rect", {
        x: 48,
        y: 44,
        width: 104,
        height: 90,
        rx: 26,
        fill: c,
      }),
      createElement("path", {
        d: "M72 66v46M92 66v46M112 66v46M132 66v46",
        stroke: "#fcf0e4",
        strokeWidth: 7,
        strokeLinecap: "round",
      })
    ),

  jar: (c) =>
    createElement(
      "g",
      null,
      createElement("rect", {
        x: 48,
        y: 66,
        width: 104,
        height: 30,
        rx: 10,
        fill: "#034d54",
      }),
      createElement("rect", {
        x: 40,
        y: 94,
        width: 120,
        height: 104,
        rx: 22,
        fill: c,
      }),
      createElement("circle", { cx: 100, cy: 146, r: 26, fill: "#fcf0e4" }),
      createElement("use", {
        href: "#paw",
        x: 84,
        y: 130,
        width: 32,
        height: 32,
        style: { color: "#034d54" },
      })
    ),

  bandana: (c) =>
    createElement(
      "g",
      null,
      createElement("path", {
        d: "M20 50h160L108 200q-8 14-16 0z",
        fill: c,
      }),
      createElement("path", {
        d: "M20 50h160",
        stroke: "#034d54",
        strokeWidth: 8,
        strokeLinecap: "round",
      }),
      createElement("use", {
        href: "#paw",
        x: 80,
        y: 78,
        width: 40,
        height: 40,
        style: { color: "#fcf0e4" },
      })
    ),

  sweater: (c) =>
    createElement(
      "g",
      null,
      createElement("path", {
        d: "M70 40l-50 40 20 36 24-14v106h72V102l24 14 20-36-50-40q-30 22-60 0z",
        fill: c,
      }),
      createElement("path", {
        d: "M64 150h72M64 176h72",
        stroke: "#fcf0e4",
        strokeWidth: 8,
      })
    ),

  bow: (c) =>
    createElement(
      "g",
      null,
      createElement("path", {
        d: "M100 120L26 66v108zM100 120l74-54v108z",
        fill: c,
      }),
      createElement("rect", {
        x: 82,
        y: 98,
        width: 36,
        height: 44,
        rx: 10,
        fill: "#034d54",
      })
    ),
};

export const SD: Category[] = groupProductsByCategory(DEFAULT_PRODUCTS);

export async function getCatalog(): Promise<Category[]> {
  return getCatalogGroups();
}

