export type Pack = { count: number; price: number; label: string; note: string; best?: boolean };

export type BagSize = { label: string; grams: string; unit: number };

export function bagSizes(id: string): BagSize[] | null {
  if (id === "salted") {
    return [
      { label: "3.75 oz", grams: "106 g", unit: 6.99 },
      { label: "5.25 oz", grams: "149 g", unit: 8.99 },
      { label: "15.9 oz", grams: "450 g", unit: 14.99 },
    ];
  }
  if (id === "unsalted") {
    return [
      { label: "5.25 oz", grams: "149 g", unit: 8.99 },
      { label: "15.9 oz", grams: "450 g", unit: 14.99 },
    ];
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
  tone: "light" | "ink";
  front: string;
  back: string;
  model?: string;
  line: string;
  packs: Pack[];
};

export const FLAVORS: Flavor[] = [
  {
    id: "salted",
    name: "Salted",
    num: "01",
    color: "#0C6EAD",
    paper: "#F4EFE4",
    ink: "#0C5F98",
    tone: "light",
    front: "/bags/salted-front.webp",
    back: "/bags/salted-back.webp",
    model: "/models/bags/striped-salted.glb",
    line: "Roasted with sea salt.",
    packs: [
      { count: 1, price: 8.99, label: "One bag", note: "5.25 oz" },
      { count: 3, price: 24.99, label: "Three bags", note: "A small stash" },
      { count: 6, price: 29.99, label: "Six bags", note: "The week" },
      { count: 12, price: 44.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "unsalted",
    name: "Unsalted",
    num: "02",
    color: "#1E5C3A",
    paper: "#E4EFE6",
    ink: "#1B4A32",
    tone: "light",
    front: "/bags/unsalted-front.webp",
    back: "/bags/unsalted-back.webp",
    model: "/models/bags/striped-unsalted.glb",
    line: "Just the seed. Nothing added.",
    packs: [
      { count: 1, price: 8.99, label: "One bag", note: "5.25 oz" },
      { count: 3, price: 24.99, label: "Three bags", note: "A small stash" },
      { count: 6, price: 44.99, label: "Six bags", note: "The week" },
      { count: 12, price: 79.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "alpine",
    name: "Alpine Salted",
    num: "03",
    color: "#FFF7E7",
    paper: "#FFF7E7",
    ink: "#1A2147",
    tone: "ink",
    front: "/bags/alpine-front.webp?v=4",
    back: "/bags/alpine-back.webp?v=4",
    model: "/models/bags/alpine-salted.glb",
    line: "A lighter salt. Same crunch.",
    packs: [
      { count: 1, price: 9.99, label: "One bag", note: "Lighter salt" },
      { count: 3, price: 27.99, label: "Three bags", note: "A small stash" },
      { count: 6, price: 42.99, label: "Six bags", note: "The week" },
      { count: 12, price: 79.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "salted-jumbo",
    name: "Salted Jumbo",
    num: "04",
    color: "#1578B0",
    paper: "#E7F1F8",
    ink: "#0E5278",
    tone: "light",
    front: "/bags/salted-jumbo-front.webp?v=5",
    back: "/bags/salted-jumbo-back.webp?v=7",
    model: "/models/bags/premium-jumbo-blue-450g.glb",
    line: "The bigger seed, with sea salt.",
    packs: [
      { count: 1, price: 12.99, label: "One bag", note: "15.9 oz" },
      { count: 3, price: 36.99, label: "Three bags", note: "The desk stash" },
      { count: 6, price: 69.99, label: "Six bags", note: "The week" },
      { count: 12, price: 129.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "dill-pickle",
    name: "Dill Pickle",
    num: "05",
    color: "#7A9A16",
    paper: "#F4F6DC",
    ink: "#3C4F0C",
    tone: "ink",
    front: "/bags/dill-pickle-front.webp?v=5",
    back: "/bags/dill-pickle-back.webp?v=7",
    model: "/models/bags/dill-pickle-149g.glb",
    line: "Dill pickle on the bigger seed.",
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
    num: "06",
    color: "#0F6462",
    paper: "#E7F3F0",
    ink: "#0C4544",
    tone: "light",
    front: "/bags/creamy-ranch-front.webp?v=5",
    back: "/bags/creamy-ranch-back.webp?v=7",
    model: "/models/bags/creamy-ranch.glb",
    line: "Creamy ranch. Jumbo seeds.",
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
    num: "07",
    color: "#C4161C",
    paper: "#FFF3D4",
    ink: "#9C1618",
    tone: "light",
    front: "/bags/chili-pineapple-front.webp?v=5",
    back: "/bags/chili-pineapple-back.webp?v=7",
    model: "/models/bags/chili-pineapple.glb",
    line: "Chili heat, pineapple sweet.",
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
    num: "08",
    color: "#1B7A34",
    paper: "#EEF6D8",
    ink: "#145C28",
    tone: "light",
    front: "/bags/chili-lime-front.webp?v=5",
    back: "/bags/chili-lime-back.webp?v=7",
    model: "/models/bags/chili-lime.glb",
    line: "Chili and lime.",
    packs: [
      { count: 1, price: 9.99, label: "One bag", note: "Lime first" },
      { count: 3, price: 27.99, label: "Three bags", note: "The bright set" },
      { count: 6, price: 52.99, label: "Six bags", note: "The week" },
      { count: 12, price: 94.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "alfredo-garlic",
    name: "Alfredo Garlic",
    num: "09",
    color: "#C49A3C",
    paper: "#F8F1DC",
    ink: "#6A4810",
    tone: "ink",
    front: "/bags/alfredo-garlic-front.webp?v=5",
    back: "/bags/alfredo-garlic-back.webp?v=7",
    model: "/models/bags/alfredo-garlic.glb",
    line: "Alfredo and roasted garlic.",
    packs: [
      { count: 1, price: 10.49, label: "One bag", note: "Garlic roast" },
      { count: 3, price: 29.99, label: "Three bags", note: "Dinner weeks" },
      { count: 6, price: 56.99, label: "Six bags", note: "The week" },
      { count: 12, price: 109.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "pumpkin",
    name: "Pumpkin Seeds",
    num: "10",
    color: "#D04A28",
    paper: "#FDE6D4",
    ink: "#9A3014",
    tone: "light",
    front: "/bags/pumpkin-front.webp?v=5",
    back: "/bags/pumpkin-back.webp?v=5",
    model: "/models/bags/pumpkin-seeds.glb",
    line: "Salted and roasted pumpkin seeds.",
    packs: [
      { count: 1, price: 9.49, label: "One bag", note: "Pumpkin, salted" },
      { count: 3, price: 26.99, label: "Three bags", note: "The green tin" },
      { count: 6, price: 49.99, label: "Six bags", note: "The week" },
      { count: 12, price: 94.99, label: "The case", note: "12 bags", best: true },
    ],
  },
];

export const STEPS = [
  {
    num: "01",
    head: "REAL SEEDS,\nFIRST",
    cap: "Grade 1 striped seeds.\nNothing you can't pronounce.",
  },
  {
    num: "02",
    head: "ROASTED,\nNOT RUSHED",
    cap: "Small batch in California.\nSea salt, or none at all.",
  },
  {
    num: "03",
    head: "SEALED\nTO STAY FRESH",
    cap: "Resealable bag.\nCrack them when you want.",
  },
  {
    num: "04",
    head: "",
    cap: "Non-GMO. Keto. Kosher.\nThe bag you already picked.",
  },
] as const;

export const STEP_TURNS = [0, 180, 360, 720];

export const AUTOPLAY_MS = 5000;
export const PACK_WAS = 26.97;
export const PACK_PRICE = 25.48;
export const MYSTERY_PRICE = 32.99;
export const ASPECT = 867 / 1400;

export const SEEDS = [0, 1, 2, 3, 4].map((i) => `/bags/bits/s${i}.webp?v=2`);

export type Reel = {
  id: string;
  src: string;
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
];

export function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD" });
}

export function mod(n: number, m = FLAVORS.length) {
  return ((n % m) + m) % m;
}

export const PRODUCT_COPY: Record<string, { story: string; more: string; notes: string[]; inBag: string }> = {
  salted: {
    story: "Grade 1 striped sunflower seeds, roasted in small batches in California and finished with sea salt. The salt stays on the shell, so the crack is loud and the seed inside stays clean.",
    more: "This is the bag most people start with. A 5.25 oz resealable pouch, roasted to order the way the kettle has always been run: hot enough to open the flavor, never hot enough to scorch it.",
    notes: ["Sea salt on the shell", "Roasted in California", "Resealable 5.25 oz bag"],
    inBag: "Sunflower seeds, sea salt. Non-GMO. Nothing you have to look up.",
  },
  unsalted: {
    story: "The same Grade 1 seed, the same California roast, and nothing after that. No salt, no dust, no coating. The flavor is the seed itself.",
    more: "Roasted just long enough for the shell to give and the kernel to turn sweet. If you want the crunch without the salt, this is the bag.",
    notes: ["No salt added", "The seed, on its own", "Resealable 5.25 oz bag"],
    inBag: "Sunflower seeds. That is the whole list.",
  },
  alpine: {
    story: "A lighter hand with the salt. Same striped seed, same roast, a cleaner finish. The crunch is the point. The salt is only there to lift it.",
    more: "Alpine Salted is the quieter of the salted bags. Less sodium on the shell, the same crack at the end.",
    notes: ["A lighter salt", "Same California roast", "Resealable bag"],
    inBag: "Sunflower seeds and a light touch of sea salt.",
  },
  jumbo: {
    story: "The bigger striped seed. Longer in the shell, more to crack, roasted so the size still tastes like a sunflower and not like a snack coating.",
    more: "Premium Jumbo is the 15.9 oz bag. The seed is the difference. Everything else, the kettle and the seal, stays the same.",
    notes: ["Bigger striped seeds", "15.9 oz bag", "Roasted, not fried"],
    inBag: "Jumbo sunflower seeds. Roasted. No flavor dust.",
  },
  "salted-jumbo": {
    story: "The bigger seed, with sea salt. More shell to crack, and salt that stays on the outside so the kernel is still the thing you taste.",
    more: "Built for people who already like the salted bag and want the jumbo seed. Same roast. A larger bite.",
    notes: ["Jumbo seed", "Sea salt", "Resealable bag"],
    inBag: "Jumbo sunflower seeds, sea salt.",
  },
  "dill-pickle": {
    story: "Dill, a bright pickle tang, and the jumbo seed underneath. The seasoning sits on the shell. The crack still tastes like a sunflower.",
    more: "Not a candy coating. A short list: dill, vinegar, garlic, salt. Enough to taste like a pickle. Not enough to hide the seed.",
    notes: ["Dill and pickle", "On the jumbo seed", "Seasoned, not drowned"],
    inBag: "Jumbo sunflower seeds, dill, vinegar, garlic, sea salt.",
  },
  "creamy-ranch": {
    story: "Garlic, onion, and herbs on the bigger seed. Creamy the way a ranch should be, without turning the bag into powder.",
    more: "The roast happens first. The ranch goes on after, so the seed stays crisp and the herbs stay fragrant.",
    notes: ["Garlic, onion, herbs", "Jumbo seeds", "Seasoned after the roast"],
    inBag: "Jumbo sunflower seeds, garlic, onion, herbs, sea salt.",
  },
  "chili-pineapple": {
    story: "Chili heat first, pineapple after. Sweet at the edges, warm through the middle, on a seed that still cracks like a seed.",
    more: "The pineapple is a real note, not a candy shell. The chili stays in the seasoning. The sunflower is still the loudest thing in the bag.",
    notes: ["Chili, then pineapple", "Heat with a sweet edge", "Jumbo seeds"],
    inBag: "Jumbo sunflower seeds, chili, pineapple, sea salt.",
  },
  "chili-lime": {
    story: "Lime on the front, chili just behind it. Bright, salty, and warm, roasted so the citrus doesn't go soft in the bag.",
    more: "A straight flavor. No sweetener doing the work. The lime is there when you crack it. The chili stays for the second chew.",
    notes: ["Lime and chili", "No sweet coating", "Jumbo seeds"],
    inBag: "Jumbo sunflower seeds, chili, lime, sea salt.",
  },
  "alfredo-garlic": {
    story: "Roasted garlic and a warm, savory finish. The kind of flavor you taste in the shell and again in the seed.",
    more: "Alfredo here means garlic, a little richness, and salt. Not a sauce. The bag still pours. The seeds still crack.",
    notes: ["Roasted garlic", "Savory, not sweet", "Jumbo seeds"],
    inBag: "Jumbo sunflower seeds, roasted garlic, sea salt.",
  },
  pumpkin: {
    story: "Pumpkin seeds, roasted and salted. A different seed, the same idea: a clean roast, a resealable bag, nothing extra on the list.",
    more: "Flatter, greener, and richer than a sunflower. Salted so the seed stays the flavor, not the dust.",
    notes: ["Pumpkin seeds", "Roasted and salted", "A different crunch"],
    inBag: "Pumpkin seeds, sea salt.",
  },
};

