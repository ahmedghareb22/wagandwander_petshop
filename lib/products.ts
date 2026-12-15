import { createElement, type ReactNode } from "react";

export type ArtKey =
  | "pouch"
  | "bone"
  | "rope"
  | "ball"
  | "bottle"
  | "brush"
  | "jar"
  | "bandana"
  | "sweater"
  | "bow";

export type ProductVariant = [label: string, color: string];

export interface Product {
  name: string;
  art: ArtKey;
  price: number;
  description: string;
  bullets: [string, string, string];
  variants: ProductVariant[];
}

export interface Category {
  name: string;
  title: string;
  subtitle: string;
  background: string;
  items: Product[];
}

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

export const SD: Category[] = [
  {
    name: "Food",
    title: "Treats & Food",
    subtitle: "Real ingredients, baked in small batches.",
    background: "#ffd98a",
    items: [
      {
        name: "Crunchy Biscuits",
        art: "pouch",
        price: 12,
        description: "Oven-baked biscuits for training and treat time.",
        bullets: [
          "Baked in small batches",
          "No artificial colors",
          "Crunchy and easy to share",
        ],
        variants: [
          ["Peanut Butter", "#f2c14e"],
          ["Banana", "#f7e08a"],
          ["Pumpkin", "#f0821f"],
        ],
      },
      {
        name: "Salmon Bites",
        art: "pouch",
        price: 14,
        description: "Soft, savory bites that fit any pocket.",
        bullets: [
          "Soft chew",
          "Small bites for any size",
          "Great for training",
        ],
        variants: [
          ["Salmon", "#f4a58a"],
          ["Beef", "#c8707a"],
          ["Chicken", "#f0c7a0"],
        ],
      },
      {
        name: "Dental Chew",
        art: "bone",
        price: 10,
        description: "A long-lasting chew for calm afternoons.",
        bullets: ["Long-lasting", "Easy to hold", "Two fresh flavors"],
        variants: [
          ["Mint", "#a8d8c0"],
          ["Parsley", "#8ec79a"],
        ],
      },
    ],
  },
  {
    name: "Toys",
    title: "Toys & Play",
    subtitle: "Tug it, chase it, cuddle it.",
    background: "#b8c4ff",
    items: [
      {
        name: "Rope Tug",
        art: "rope",
        price: 9,
        description: "A tough braided rope for tug-of-war.",
        bullets: ["Sturdy braid", "Great for two players", "Washable"],
        variants: [
          ["Orange", "#f0821f"],
          ["Teal", "#034d54"],
          ["Pink", "#e07a8c"],
        ],
      },
      {
        name: "Squeaky Ball",
        art: "ball",
        price: 7,
        description: "A bouncy ball with a happy squeak.",
        bullets: [
          "Bounces high",
          "Squeaks on every grab",
          "Fits any mouth size",
        ],
        variants: [
          ["Sunny", "#f2c14e"],
          ["Coral", "#f4a58a"],
          ["Sky", "#7fb5e8"],
        ],
      },
      {
        name: "Plush Bone",
        art: "bone",
        price: 11,
        description: "A soft bone for cuddles and gentle play.",
        bullets: ["Super soft", "Light to carry", "Machine washable"],
        variants: [
          ["Cream", "#f3dcc4"],
          ["Peach", "#ffb98a"],
          ["Mint", "#a8d8c0"],
        ],
      },
    ],
  },
  {
    name: "Care",
    title: "Care & Grooming",
    subtitle: "The same care we use at the salon.",
    background: "#b5e0d0",
    items: [
      {
        name: "Oatmeal Shampoo",
        art: "bottle",
        price: 13,
        description: "A gentle bath for everyday fluff.",
        bullets: ["Gentle formula", "Easy lather", "Salon favorite"],
        variants: [
          ["Oatmeal", "#f3dcc4"],
          ["Lavender", "#c9b8ee"],
        ],
      },
      {
        name: "Soft Brush",
        art: "brush",
        price: 12,
        description: "A soft brush for daily tangles.",
        bullets: [
          "Soft bristles",
          "Comfortable grip",
          "Good for most coats",
        ],
        variants: [
          ["Teal", "#4aa3a2"],
          ["Orange", "#f0821f"],
        ],
      },
      {
        name: "Paw Balm",
        art: "jar",
        price: 10,
        description: "A little jar of comfort for tired paws.",
        bullets: ["Easy to apply", "Pocket-sized", "Unscented"],
        variants: [
          ["Classic", "#f0c7a0"],
          ["Shea", "#e8d6b8"],
        ],
      },
    ],
  },
  {
    name: "Wear",
    title: "Wear & Style",
    subtitle: "Bandanas, sweaters and bow ties.",
    background: "#f7b8a0",
    items: [
      {
        name: "Teal Bandana",
        art: "bandana",
        price: 9,
        description: "Our signature bandana, ready for the park.",
        bullets: ["Soft cotton", "Snap closure", "Three sizes"],
        variants: [
          ["Small", "#034d54"],
          ["Medium", "#034d54"],
          ["Large", "#034d54"],
        ],
      },
      {
        name: "Cozy Sweater",
        art: "sweater",
        price: 24,
        description: "A warm knit for chilly walks.",
        bullets: ["Warm knit", "Easy on and off", "Stretchy fit"],
        variants: [
          ["Small", "#f0821f"],
          ["Medium", "#f0821f"],
          ["Large", "#f0821f"],
        ],
      },
      {
        name: "Bow Tie",
        art: "bow",
        price: 8,
        description: "A dapper bow for special days.",
        bullets: ["Collar clip-on", "Lightweight", "Party ready"],
        variants: [
          ["Teal", "#034d54"],
          ["Orange", "#f0821f"],
        ],
      },
    ],
  },
];

export async function getCatalog(): Promise<Category[]> {
  return SD;
}
