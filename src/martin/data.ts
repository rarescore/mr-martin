export type Pack = { count: number; price: number; label: string; note: string; best?: boolean };

export type BagSize = { label: string; grams: string; unit: number };

export function bagPoster(flavor: { id: string; front: string; model?: string }) {
  return flavor.model ? `/bags/stills/${flavor.id}.webp` : flavor.front;
}

export function bagSizes(id: string): BagSize[] | null {
  if (id === "salted" || id === "unsalted") {
    return [{ label: "5.25 oz", grams: "149 g", unit: 8.99 }];
  }
  return null;
}

export function sizedPrice(base: number, packPrice: number, unit: number) {
  const scaled = (packPrice / base) * unit;
  return Math.max(0.99, Math.round(scaled) - 0.01);
}

export type Flavor = {
  id: string;
  name: string;
  num: string;
  color: string;
  paper: string;
  ink: string;
  accent: string;
  tone: "light" | "ink";
  front: string;
  back: string;
  model?: string;
  line: string;
  soon?: boolean;
  packs: Pack[];
};

export const FLAVORS: Flavor[] = [
  {
    id: "salted",
    name: "Original Roast",
    num: "01",
    color: "#F1E9D5",
    paper: "#F1E9D5",
    ink: "#144675",
    accent: "#AC7419",
    tone: "light",
    front: "/bags/salted-front.webp",
    back: "/bags/salted-back.webp",
    model: "/models/bags/striped-salted.glb",
    line: "Lightly Salted",
    packs: [
      { count: 1, price: 8.99, label: "One bag", note: "5.25 oz" },
      { count: 3, price: 24.99, label: "Three bags", note: "A small stash" },
      { count: 6, price: 29.99, label: "Six bags", note: "The week" },
      { count: 12, price: 44.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "unsalted",
    name: "Natural Roast",
    num: "02",
    color: "#E6E8D8",
    paper: "#E6E8D8",
    ink: "#344C39",
    accent: "#97603B",
    tone: "light",
    front: "/bags/unsalted-front.webp",
    back: "/bags/unsalted-back.webp",
    model: "/models/bags/striped-unsalted.glb",
    line: "No Added Salt",
    packs: [
      { count: 1, price: 8.99, label: "One bag", note: "5.25 oz" },
      { count: 3, price: 24.99, label: "Three bags", note: "A small stash" },
      { count: 6, price: 44.99, label: "Six bags", note: "The week" },
      { count: 12, price: 79.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "alpine",
    name: "Alpine Roast",
    num: "03",
    color: "#E4E8F2",
    paper: "#E4E8F2",
    ink: "#242343",
    accent: "#79518D",
    tone: "light",
    front: "/bags/alpine-front.webp",
    back: "/bags/alpine-back.webp",
    model: "/models/bags/alpine-salted.glb",
    line: "Alpine Salted",
    packs: [
      { count: 1, price: 9.99, label: "One bag", note: "Lighter salt" },
      { count: 3, price: 27.99, label: "Three bags", note: "A small stash" },
      { count: 6, price: 42.99, label: "Six bags", note: "The week" },
      { count: 12, price: 79.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "salted-jumbo",
    name: "Premium Jumbo",
    num: "04",
    color: "#D5E8F2",
    paper: "#D5E8F2",
    ink: "#174B6C",
    accent: "#A62B40",
    tone: "light",
    front: "/bags/salted-jumbo-front.webp",
    back: "/bags/salted-jumbo-back.webp",
    model: "/models/bags/premium-jumbo-blue-450g.glb",
    line: "Roasted Sunflower Seeds",
    packs: [
      { count: 1, price: 12.99, label: "One bag", note: "15.9 oz" },
      { count: 3, price: 36.99, label: "Three bags", note: "The desk stash" },
      { count: 6, price: 69.99, label: "Six bags", note: "The week" },
      { count: 12, price: 129.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "premium-jumbo",
    name: "Jumbo Natural",
    num: "05",
    color: "#DAD2C6",
    paper: "#DAD2C6",
    ink: "#06473F",
    accent: "#A8324D",
    tone: "light",
    front: "/bags/premium-jumbo-front.webp",
    back: "/bags/premium-jumbo-back.webp",
    model: "/models/bags/premium-jumbo-green-450g.glb",
    line: "Unsalted Striped Seeds",
    packs: [
      { count: 1, price: 14.99, label: "One bag", note: "15.9 oz" },
      { count: 3, price: 39.99, label: "Three bags", note: "The desk stash" },
      { count: 6, price: 74.99, label: "Six bags", note: "The week" },
      { count: 12, price: 139.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "premium-jumbo-106",
    name: "Jumbo Original",
    num: "06",
    color: "#E5D5ED",
    paper: "#E5D5ED",
    ink: "#192C78",
    accent: "#E8B63D",
    tone: "light",
    front: "/bags/premium-jumbo-106-front.webp",
    back: "/bags/premium-jumbo-106-back.webp",
    model: "/models/bags/premium-jumbo-106g.glb",
    line: "Salted Striped Seeds",
    packs: [
      { count: 1, price: 6.99, label: "One bag", note: "3.75 oz" },
      { count: 3, price: 18.99, label: "Three bags", note: "A small stash" },
      { count: 6, price: 34.99, label: "Six bags", note: "The week" },
      { count: 12, price: 64.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "pumpkin",
    name: "Golden Pumpkin",
    num: "07",
    color: "#F4D0AF",
    paper: "#F4D0AF",
    ink: "#782B23",
    accent: "#32576C",
    tone: "light",
    front: "/bags/pumpkin-front.webp",
    back: "/bags/pumpkin-back.webp",
    model: "/models/bags/pumpkin-seeds.glb",
    line: "Roasted Pumpkin Seeds",
    packs: [
      { count: 1, price: 9.49, label: "One bag", note: "Pumpkin, salted" },
      { count: 3, price: 26.99, label: "Three bags", note: "The green tin" },
      { count: 6, price: 49.99, label: "Six bags", note: "The week" },
      { count: 12, price: 94.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "dill-pickle",
    name: "Dill Pickle",
    num: "08",
    soon: true,
    color: "#E7EBC1",
    paper: "#E7EBC1",
    ink: "#29263E",
    accent: "#9D365B",
    tone: "light",
    front: "/bags/dill-pickle-front.webp",
    back: "/bags/dill-pickle-back.webp",
    model: "/models/bags/dill-pickle-149g.glb",
    line: "Tangy & Savory",
    packs: [
      { count: 1, price: 9.99, label: "One bag", note: "Try the pickle" },
      { count: 3, price: 28.99, label: "Three bags", note: "For the fridge" },
      { count: 6, price: 54.99, label: "Six bags", note: "The week" },
      { count: 12, price: 99.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "creamy-ranch",
    name: "Creamy Ranch",
    num: "09",
    soon: true,
    color: "#D8EBE6",
    paper: "#D8EBE6",
    ink: "#173E40",
    accent: "#8C602D",
    tone: "light",
    front: "/bags/creamy-ranch-front.webp",
    back: "/bags/creamy-ranch-back.webp",
    model: "/models/bags/creamy-ranch.glb",
    line: "Rich & Creamy",
    packs: [
      { count: 1, price: 9.99, label: "One bag", note: "Ranch, jumbo" },
      { count: 3, price: 27.99, label: "Three bags", note: "A small stash" },
      { count: 6, price: 52.99, label: "Six bags", note: "The week" },
      { count: 12, price: 99.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "chili-pineapple",
    name: "Chili Pineapple",
    num: "10",
    soon: true,
    color: "#FFE6AC",
    paper: "#FFE6AC",
    ink: "#951F24",
    accent: "#28634E",
    tone: "light",
    front: "/bags/chili-pineapple-front.webp",
    back: "/bags/chili-pineapple-back.webp",
    model: "/models/bags/chili-pineapple.glb",
    line: "Sweet & Spicy",
    packs: [
      { count: 1, price: 10.49, label: "One bag", note: "Sweet heat" },
      { count: 3, price: 29.99, label: "Three bags", note: "The mix" },
      { count: 6, price: 56.99, label: "Six bags", note: "The week" },
      { count: 12, price: 99.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "chili-lime",
    name: "Chili Lime",
    num: "11",
    soon: true,
    color: "#DDF0BE",
    paper: "#DDF0BE",
    ink: "#194E32",
    accent: "#A12D91",
    tone: "light",
    front: "/bags/chili-lime-front.webp",
    back: "/bags/chili-lime-back.webp",
    model: "/models/bags/chili-lime.glb",
    line: "Spicy & Citrusy",
    packs: [
      { count: 1, price: 9.99, label: "One bag", note: "Lime first" },
      { count: 3, price: 27.99, label: "Three bags", note: "The bright set" },
      { count: 6, price: 52.99, label: "Six bags", note: "The week" },
      { count: 12, price: 94.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "alfredo-garlic",
    name: "Garlic Alfredo",
    num: "12",
    soon: true,
    color: "#F0E2CB",
    paper: "#F0E2CB",
    ink: "#44312B",
    accent: "#426443",
    tone: "light",
    front: "/bags/alfredo-garlic-front.webp",
    back: "/bags/alfredo-garlic-back.webp",
    model: "/models/bags/alfredo-garlic.glb",
    line: "Creamy & Savory",
    packs: [
      { count: 1, price: 10.49, label: "One bag", note: "Garlic roast" },
      { count: 3, price: 29.99, label: "Three bags", note: "Dinner weeks" },
      { count: 6, price: 56.99, label: "Six bags", note: "The week" },
      { count: 12, price: 109.99, label: "The case", note: "12 bags", best: true },
    ],
  },
];

export type BagCall = { title: string; body: string };

const CERTS: BagCall[] = [
  { title: "Non-GMO", body: "Ingredients you can read on the bag." },
  { title: "Kosher", body: "KSA kosher. The bag has the mark." },
];

const SEASONED_CALLS: BagCall[] = [
  { title: "Grade 1 seeds", body: "Roasted with natural ingredients." },
  { title: "On the shell", body: "Seasoned on the shell." },
  ...CERTS,
];

export const BAG_CALLS: Record<string, BagCall[]> = {
  salted: [
    { title: "Grade 1 striped", body: "Finished with sea salt. The kernel stays clean." },
    { title: "Salt on the shell", body: "The salt stays outside. The seed stays the point." },
    ...CERTS,
  ],
  unsalted: [
    { title: "Nothing added", body: "Grade 1 striped seeds, roasted plain." },
    { title: "Unsalted", body: "No salt added. Sodium is the number on the bag panel." },
    ...CERTS,
  ],
  alpine: [
    { title: "Lighter salt", body: "The same grade 1 seed, a quieter finish." },
    { title: "The roast", body: "Roasted, then sealed." },
    ...CERTS,
  ],
  "salted-jumbo": [
    { title: "Premium jumbo", body: "Bigger striped seeds, roasted." },
    { title: "Roasted", body: "Roasted sunflower seeds. The crack is the flavor." },
    ...CERTS,
  ],
  "premium-jumbo": [
    { title: "Jumbo original", body: "Bigger striped seeds, in the 15.9 oz bag." },
    { title: "Salted", body: "Salted striped seeds. The salt stays on the shell." },
    ...CERTS,
  ],
  "premium-jumbo-106": [
    { title: "Jumbo natural", body: "Bigger striped seeds, in the 3.75 oz bag." },
    { title: "Unsalted", body: "No salt added. The roast is the finish." },
    ...CERTS,
  ],
  pumpkin: [
    { title: "Pumpkin seeds", body: "Roasted and salted. A different seed." },
    { title: "Same roast", body: "The same clean roast." },
    ...CERTS,
  ],
  "dill-pickle": SEASONED_CALLS,
  "creamy-ranch": SEASONED_CALLS,
  "chili-lime": SEASONED_CALLS,
  "chili-pineapple": SEASONED_CALLS,
  "alfredo-garlic": SEASONED_CALLS,
};

export const STEPS = [
  {
    num: "01",
    head: "THE GOOD STUFF.",
    cap: "Grade 1 striped seeds.\nNothing you can't pronounce.",
  },
  {
    num: "02",
    head: "GO AHEAD.\nCRACK ONE.",
    cap: "Roasted, then sealed.\nSea salt, or none at all.",
  },
  {
    num: "03",
    head: "GOOD LUCK\nPUTTING IT DOWN.",
    cap: "Resealable bag.\nCrack them when you want.",
  },
  {
    num: "04",
    head: "",
    cap: "Non-GMO. Kosher.\nThe rest is on the bag.",
  },
] as const;


export const AUTOPLAY_MS = 5000;
export const ASPECT = 867 / 1400;

export const SEEDS = [0, 1, 2, 3, 4].map((i) => `/bags/bits/s${i}.webp`);

export type Reel = {
  id: string;
  src?: string;
  poster: string;
  handle: string;
  href: string;
  label: string;
};

export const REELS: Reel[] = [
  {
    id: "market",
    src: "/reels/market.mp4",
    poster: "/reels/market.jpg",
    handle: "@hrant_healthy_lifestyle",
    href: "https://www.instagram.com/p/DY-n7AySlF1/",
    label: "Market booth",
  },
  {
    id: "chili",
    src: "/reels/chili-lime.mp4",
    poster: "/reels/chili-lime.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/p/DaOuEp5yUvI/",
    label: "Chili Lime in Shanghai",
  },
  {
    id: "match",
    src: "/reels/match-day.mp4",
    poster: "/reels/match-day.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/p/DaOtumauFAP/",
    label: "Match day",
  },
  {
    id: "booth",
    src: "/reels/booth.mp4",
    poster: "/reels/booth.jpg",
    handle: "@hrant_healthy_lifestyle",
    href: "https://www.instagram.com/p/DWutSR7JFaC/",
    label: "Booth with the bags",
  },
  {
    id: "hollywood",
    src: "/reels/hollywood.mp4",
    poster: "/reels/hollywood.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/mr__martin_/",
    label: "Hollywood Boulevard",
  },
  {
    id: "unsalted-coast",
    poster: "/reels/unsalted-coast.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/mr__martin_/",
    label: "Unsalted, on the coast",
  },
  {
    id: "unsalted-jumbo",
    src: "/reels/unsalted-jumbo.mp4",
    poster: "/reels/unsalted-jumbo.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/mr__martin_/",
    label: "Bigger unsalted bag",
  },
  {
    id: "unboxing",
    poster: "/reels/unboxing.jpg",
    handle: "@justt_ellaaaa",
    href: "https://www.instagram.com/justt_ellaaaa/",
    label: "Unboxing the lineup",
  },
  {
    id: "occasion",
    poster: "/reels/occasion.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/mr__martin_/",
    label: "Any occasion",
  },
  {
    id: "event-box",
    src: "/reels/event-box.mp4",
    poster: "/reels/event-box.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/mr__martin_/",
    label: "Opening the box",
  },
  {
    id: "ginifest",
    src: "/reels/ginifest.mp4",
    poster: "/reels/ginifest.jpg",
    handle: "@ginifest",
    href: "https://www.instagram.com/ginifest/",
    label: "At the booth",
  },
  {
    id: "lucy",
    src: "/reels/lucy.mp4",
    poster: "/reels/lucy.jpg",
    handle: "@lucyelsi_personal",
    href: "https://www.instagram.com/lucyelsi_personal/",
    label: "With Lucy",
  },
];

export function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function mod(n: number, m = FLAVORS.length) {
  return ((n % m) + m) % m;
}

const SEASONED_COPY = {
  story: "Grade 1 seeds, roasted with natural ingredients. The seasoning sits on the shell. The crack still tastes like a sunflower.",
  more: "Roasted first, seasoned after, then sealed. Non-GMO and KSA Kosher. Diet and sodium figures are on the bag.",
  notes: ["Natural ingredients", "Roasted, then sealed", "Non-GMO, Kosher"],
  inBag: "Sunflower seeds roasted with natural ingredients and seasoning.",
};

export const PRODUCT_COPY: Record<string, { story: string; more: string; notes: string[]; inBag: string }> = {
  salted: {
    story: "Grade 1 striped sunflower seeds, roasted and finished with sea salt. The salt stays on the shell, so the crack is loud and the seed inside stays clean.",
    more: "This is the bag most people start with. A 5.25 oz resealable pouch, roasted to order the way the kettle has always been run: hot enough to open the flavor, never hot enough to scorch it.",
    notes: ["Sea salt on the shell", "Roasted, then sealed", "Resealable 5.25 oz bag"],
    inBag: "Sunflower seeds, sea salt. Non-GMO. Nothing you have to look up.",
  },
  unsalted: {
    story: "The same Grade 1 seed, the same roast, and nothing after that. No salt, no dust, no coating. The flavor is the seed itself.",
    more: "Roasted just long enough for the shell to give and the kernel to turn sweet. If you want the crunch without the salt, this is the bag.",
    notes: ["No salt added", "The seed, on its own", "Resealable 5.25 oz bag"],
    inBag: "Sunflower seeds. That is the whole list.",
  },
  alpine: {
    story: "A lighter hand with the salt. Same striped seed, same roast, a cleaner finish. The crunch is the point. The salt is only there to lift it.",
    more: "Alpine Roast is the quieter of the salted bags. Less sodium on the shell, the same crack at the end.",
    notes: ["A lighter salt", "Same roast", "Resealable bag"],
    inBag: "Sunflower seeds and a light touch of sea salt.",
  },
  jumbo: {
    story: "The bigger striped seed. Longer in the shell, more to crack, roasted so the size still tastes like a sunflower and not like a snack coating.",
    more: "Premium Jumbo is the 15.9 oz bag. The seed is the difference. Everything else, the kettle and the seal, stays the same.",
    notes: ["Bigger striped seeds", "15.9 oz bag", "Roasted, not fried"],
    inBag: "Jumbo sunflower seeds. Roasted. No flavor dust.",
  },
  "salted-jumbo": {
    story: "Premium Jumbo is the bigger striped seed, roasted and bagged to crack. The roast is the flavor. Nothing dusted on after.",
    more: "The large pouch. Same kettle as the rest of the line, a larger seed.",
    notes: ["Bigger striped seeds", "Roasted, then sealed", "Resealable bag"],
    inBag: "Jumbo sunflower seeds, roasted.",
  },
  "premium-jumbo": {
    story: "Jumbo Natural is the unsalted striped sunflower seed in the 15.9 oz pouch.",
    more: "The 15.9 oz pouch of roasted jumbo sunflower seeds.",
    notes: ["Unsalted striped seeds", "15.9 oz bag"],
    inBag: "See the product packaging for the full ingredients and nutrition information.",
  },
  "premium-jumbo-106": {
    story: "Jumbo Original is the salted striped sunflower seed in the 3.75 oz pouch.",
    more: "Roasted jumbo sunflower seeds in a smaller 3.75 oz pouch.",
    notes: ["Salted striped seeds", "3.75 oz bag"],
    inBag: "See the product packaging for the full ingredients and nutrition information.",
  },
  "dill-pickle": SEASONED_COPY,
  "creamy-ranch": SEASONED_COPY,
  "chili-pineapple": SEASONED_COPY,
  "chili-lime": SEASONED_COPY,
  "alfredo-garlic": SEASONED_COPY,
  pumpkin: {
    story: "Golden Pumpkin seeds, roasted and salted. A different seed, the same idea: a clean roast, a resealable bag, nothing extra on the list.",
    more: "Flatter, greener, and richer than a sunflower. Salted so the seed stays the flavor, not the dust.",
    notes: ["Pumpkin seeds", "Roasted and salted", "A different crunch"],
    inBag: "Pumpkin seeds, sea salt.",
  },
};

