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
  accent: string;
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
    color: "#F1E9D5",
    paper: "#F1E9D5",
    ink: "#144675",
    accent: "#AC7419",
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
    color: "#E6E8D8",
    paper: "#E6E8D8",
    ink: "#344C39",
    accent: "#97603B",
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
    name: "Alpine",
    num: "03",
    color: "#E4E8F2",
    paper: "#E4E8F2",
    ink: "#242343",
    accent: "#79518D",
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
    name: "Jumbo Salted",
    num: "04",
    color: "#D5E8F2",
    paper: "#D5E8F2",
    ink: "#174B6C",
    accent: "#A62B40",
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
    id: "premium-jumbo",
    name: "Premium Jumbo",
    num: "05",
    color: "#DAD2C6",
    paper: "#DAD2C6",
    ink: "#06473F",
    accent: "#A8324D",
    tone: "light",
    front: "/bags/premium-jumbo-front.webp",
    back: "/bags/premium-jumbo-back.webp",
    model: "/models/bags/premium-jumbo-green-450g.glb",
    line: "The 15.9 oz premium jumbo bag.",
    packs: [
      { count: 1, price: 14.99, label: "One bag", note: "15.9 oz" },
      { count: 3, price: 39.99, label: "Three bags", note: "The desk stash" },
      { count: 6, price: 74.99, label: "Six bags", note: "The week" },
      { count: 12, price: 139.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "premium-jumbo-106",
    name: "Striped Jumbo",
    num: "06",
    color: "#E5D5ED",
    paper: "#E5D5ED",
    ink: "#192C78",
    accent: "#E8B63D",
    tone: "light",
    front: "/bags/premium-jumbo-106-front.webp",
    back: "/bags/premium-jumbo-106-back.webp",
    model: "/models/bags/premium-jumbo-106g.glb",
    line: "The 3.75 oz jumbo seed, salted.",
    packs: [
      { count: 1, price: 6.99, label: "One bag", note: "3.75 oz" },
      { count: 3, price: 18.99, label: "Three bags", note: "A small stash" },
      { count: 6, price: 34.99, label: "Six bags", note: "The week" },
      { count: 12, price: 64.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "dill-pickle",
    name: "Dill Pickle",
    num: "07",
    color: "#E7EBC1",
    paper: "#E7EBC1",
    ink: "#29263E",
    accent: "#9D365B",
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
    num: "08",
    color: "#D8EBE6",
    paper: "#D8EBE6",
    ink: "#173E40",
    accent: "#8C602D",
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
    num: "09",
    color: "#FFE6AC",
    paper: "#FFE6AC",
    ink: "#951F24",
    accent: "#28634E",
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
    num: "10",
    color: "#DDF0BE",
    paper: "#DDF0BE",
    ink: "#194E32",
    accent: "#A12D91",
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
    num: "11",
    color: "#F0E2CB",
    paper: "#F0E2CB",
    ink: "#44312B",
    accent: "#426443",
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
    name: "Pumpkin",
    num: "12",
    color: "#F4D0AF",
    paper: "#F4D0AF",
    ink: "#782B23",
    accent: "#32576C",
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

export type BagCall = { title: string; body: string };

const CERTS: BagCall[] = [
  { title: "Non-GMO", body: "Ingredients you can read on the bag." },
  { title: "Kosher", body: "KSA kosher. The bag has the mark." },
];

const SEASONED_CALLS: BagCall[] = [
  { title: "Grade 1 seeds", body: "Roasted with natural ingredients." },
  { title: "On the shell", body: "Seasoned on the shell, packed in California." },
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
    { title: "California roast", body: "Roasted here. Packed here." },
    ...CERTS,
  ],
  "salted-jumbo": [
    { title: "Large striped seeds", body: "Grade 1 jumbo seeds, roasted savory." },
    { title: "On the label", body: "Fat and cholesterol are whatever the panel prints." },
    ...CERTS,
  ],
  "premium-jumbo": [
    { title: "Premium jumbo", body: "The bigger striped seed, in the 15.9 oz bag." },
    { title: "Roasted", body: "Roasted sunflower seeds. Salted. Packed in California." },
    ...CERTS,
  ],
  "premium-jumbo-106": [
    { title: "Premium jumbo", body: "The bigger striped seed, in the 3.75 oz bag." },
    { title: "Salt on the shell", body: "Striped, bigger, salted. The kernel stays the point." },
    ...CERTS,
  ],
  pumpkin: [
    { title: "Pumpkin seeds", body: "Roasted and salted. A different seed." },
    { title: "Same roast", body: "The same clean California roast." },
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
    cap: "Small batch in California.\nSea salt, or none at all.",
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

export const STEP_TURNS = [0, 180, 360, 720];

export const AUTOPLAY_MS = 5000;
export const PACK_WAS = 26.97;
export const PACK_PRICE = 25.48;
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
  {
    id: "unsalted-coast",
    src: "/reels/unsalted-coast.mp4",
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
    src: "/reels/unboxing.mp4",
    poster: "/reels/unboxing.jpg",
    handle: "@justt_ellaaaa",
    href: "https://www.instagram.com/justt_ellaaaa/",
    label: "Unboxing the lineup",
  },
  {
    id: "occasion",
    src: "/reels/occasion.mp4",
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
  story: "Grade 1 seeds, roasted in California with natural ingredients. The seasoning sits on the shell. The crack still tastes like a sunflower.",
  more: "Roasted first, seasoned after, then sealed. Non-GMO and KSA Kosher. Diet and sodium figures are on the bag.",
  notes: ["Natural ingredients", "Roasted in California", "Non-GMO, Kosher"],
  inBag: "Sunflower seeds roasted with natural ingredients and seasoning.",
};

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
  "premium-jumbo": {
    story: "Premium Jumbo is the 15.9 oz bag. Bigger striped seeds, roasted and salted, in the large pouch.",
    more: "The same idea as the smaller jumbo bag, just more of it. Resealable. Non-GMO. KSA kosher. The rest is on the panel.",
    notes: ["15.9 oz bag", "Bigger striped seeds", "Roasted and salted"],
    inBag: "Jumbo sunflower seeds, sea salt.",
  },
  "premium-jumbo-106": {
    story: "Striped Jumbo is the 3.75 oz bag. Bigger striped seeds, roasted and salted, sized to finish.",
    more: "Same jumbo seed as the large bag. A smaller pouch for a pocket or a desk.",
    notes: ["3.75 oz bag", "Bigger striped seeds", "Roasted and salted"],
    inBag: "Jumbo sunflower seeds, sea salt.",
  },
  "dill-pickle": SEASONED_COPY,
  "creamy-ranch": SEASONED_COPY,
  "chili-pineapple": SEASONED_COPY,
  "chili-lime": SEASONED_COPY,
  "alfredo-garlic": SEASONED_COPY,
  pumpkin: {
    story: "Pumpkin seeds, roasted and salted. A different seed, the same idea: a clean roast, a resealable bag, nothing extra on the list.",
    more: "Flatter, greener, and richer than a sunflower. Salted so the seed stays the flavor, not the dust.",
    notes: ["Pumpkin seeds", "Roasted and salted", "A different crunch"],
    inBag: "Pumpkin seeds, sea salt.",
  },
};

