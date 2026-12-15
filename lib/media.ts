export const IMG = {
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

export type ImgKey = keyof typeof IMG;

export const ALT: Record<ImgKey, string> = {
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

export const POS: Record<ImgKey, string> = {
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

export const GAL: Array<[ImgKey, number, string]> = [
  ["milo", 300, "Milo the Golden Retriever playing in the yard"],
  ["bella", 380, "Bella the French Bulldog after grooming"],
  ["dogs", 340, "Dogs playing together in daycare"],
  ["after", 260, "Before / after grooming \u2014 Rocky"],
  ["play", 360, "Our play area inside"],
  ["boutique", 300, "Treats and toys in the Boutique"],
  ["luna", 340, "Luna getting a bath"],
  ["pickup", 280, "Happy pick-up time with the owner"],
];
