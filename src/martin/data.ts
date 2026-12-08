export type Pack = { count: number; price: number; label: string; note: string; best?: boolean };

export type BagSize = { label: string; grams: string; unit: number; token?: string; model?: string };

export function bagPoster(flavor: { id: string; front: string; model?: string }) {
  return flavor.model ? `/bags/stills/${flavor.id}.webp` : flavor.front;
}

export function bagSizes(id: string): BagSize[] | null {
  if (id === "salted" || id === "unsalted") {
    return [{ label: "5.25 oz", grams: "149 g", unit: 8.99 }];
  }
  if (id === "salted-jumbo") {
    return [
      { label: "15.9 oz", grams: "450 g", unit: 12.99, token: "bag" },
      { label: "5.25 oz", grams: "149 g", unit: 12.99, model: "/models/bags/premium-jumbo-salted-149g.glb" },
    ];
  }
  if (id === "premium-jumbo") {
    return [
      { label: "15.9 oz", grams: "450 g", unit: 14.99, token: "bag" },
      { label: "5.25 oz", grams: "149 g", unit: 14.99, model: "/models/bags/premium-jumbo-unsalted-149g.glb" },
    ];
  }
  return null;
}

export function sizeToken(size: BagSize | null | undefined) {
  if (!size) return undefined;
  return size.token ?? size.label;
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
    line: "Salted",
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
    model: "/models/bags/alpine-white-250g.glb",
    line: "Alpine Salted",
    packs: [
      { count: 1, price: 9.99, label: "One bag", note: "8.81 oz" },
      { count: 3, price: 27.99, label: "Three bags", note: "A small stash" },
      { count: 6, price: 42.99, label: "Six bags", note: "The week" },
      { count: 12, price: 79.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "salted-jumbo",
    name: "SALTED",
    num: "04",
    color: "#D5E8F2",
    paper: "#D5E8F2",
    ink: "#174B6C",
    accent: "#A62B40",
    tone: "light",
    front: "/bags/salted-jumbo-front.webp",
    back: "/bags/salted-jumbo-front.webp",
    model: "/models/bags/premium-jumbo-blue-450g.glb",
    line: "Premium Jumbo",
    packs: [
      { count: 1, price: 12.99, label: "One bag", note: "15.9 oz" },
      { count: 3, price: 36.99, label: "Three bags", note: "The desk stash" },
      { count: 6, price: 69.99, label: "Six bags", note: "The week" },
      { count: 12, price: 129.99, label: "The case", note: "12 bags", best: true },
    ],
  },
  {
    id: "premium-jumbo",
    name: "UNSALTED",
    num: "05",
    color: "#DAD2C6",
    paper: "#DAD2C6",
    ink: "#06473F",
    accent: "#A8324D",
    tone: "light",
    front: "/bags/premium-jumbo-front.webp",
    back: "/bags/premium-jumbo-front.webp",
    model: "/models/bags/premium-jumbo-green-450g.glb",
    line: "Premium Jumbo",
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
    back: "/bags/premium-jumbo-106-front.webp",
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
    line: "Salted & Roasted",
    packs: [
      { count: 1, price: 9.49, label: "One bag", note: "7.05 oz" },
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
  { title: "In-shell", body: "Roasted sunflower seeds. Seasoning is on the shell." },
  { title: "On the shell", body: "Seasoned on the shell." },
  ...CERTS,
];

export const BAG_CALLS: Record<string, BagCall[]> = {
  salted: [
    { title: "5.25 oz / 149 g", body: "Striped in-shell. Front of the bag: salted." },
    { title: "Roasted", body: "The nutrition panel lists monounsaturated and polyunsaturated fat." },
    ...CERTS,
  ],
  unsalted: [
    { title: "5.25 oz / 149 g", body: "Striped in-shell. Front of the bag: unsalted." },
    { title: "One ingredient", body: "Printed ingredients: sunflower seeds." },
    ...CERTS,
  ],
  alpine: [
    { title: "8.81 oz / 250 g", body: "Alpine sunflower seeds, roasted with salt." },
    { title: "On the label", body: "Ingredients: sunflower seeds, sea salt." },
    ...CERTS,
  ],
  "salted-jumbo": [
    { title: "SALTED", body: "Blue bag. 15.9 oz (450 g), or 5.25 oz (149 g)." },
    { title: "Premium Jumbo", body: "In-shell sunflower seeds. Non-GMO and KSA marks are on the bag." },
    ...CERTS,
  ],
  "premium-jumbo": [
    { title: "UNSALTED", body: "Green bag. 15.9 oz (450 g), or 5.25 oz (149 g)." },
    { title: "In-shell", body: "Roasted striped sunflower seeds. Read the finished bag for the nutrition panel." },
    ...CERTS,
  ],
  "premium-jumbo-106": [
    { title: "3.75 oz / 106 g", body: "Front of the bag: striped bigger, salted." },
    { title: "Premium Jumbo", body: "In-shell roasted sunflower seeds." },
    ...CERTS,
  ],
  pumpkin: [
    { title: "7.05 oz / 200 g", body: "Front of the bag: salted and roasted pumpkin seeds." },
    { title: "A different seed", body: "Not a sunflower seed. Net weight is printed on the bag." },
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
    cap: "Striped in-shell seeds.\nThe bag lists the ingredients.",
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
  productId?: string;
  shop?: string;
};

export const REELS: Reel[] = [
  {
    id: "booth",
    src: "/reels/booth.mp4",
    poster: "/reels/booth.jpg",
    handle: "@hrant_healthy_lifestyle",
    href: "https://www.instagram.com/p/DWutSR7JFaC/",
    label: "Booth with the bags",
    productId: "premium-jumbo",
    shop: "Shop · Unsalted",
  },
  {
    id: "match",
    src: "/reels/match-day.mp4",
    poster: "/reels/match-day.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/p/DaOtumauFAP/",
    label: "Match day",
    productId: "salted-jumbo",
    shop: "Shop · Salted",
  },
  {
    id: "market",
    src: "/reels/market.mp4",
    poster: "/reels/market.jpg",
    handle: "@hrant_healthy_lifestyle",
    href: "https://www.instagram.com/p/DY-n7AySlF1/",
    label: "Market booth",
    productId: "salted-jumbo",
    shop: "Shop · Salted",
  },
  {
    id: "ginifest",
    src: "/reels/ginifest.mp4",
    poster: "/reels/ginifest.jpg",
    handle: "@ginifest",
    href: "https://www.instagram.com/ginifest/",
    label: "At the booth",
    productId: "alpine",
    shop: "Shop · 8.81 oz",
  },
  {
    id: "hollywood",
    src: "/reels/hollywood.mp4",
    poster: "/reels/hollywood.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/mr__martin_/",
    label: "Hollywood Boulevard",
    productId: "salted-jumbo",
    shop: "Shop · Salted",
  },
  {
    id: "event-box",
    src: "/reels/event-box.mp4",
    poster: "/reels/event-box.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/mr__martin_/",
    label: "Opening the box",
    productId: "salted-jumbo",
    shop: "Shop · Salted",
  },
  {
    id: "chili",
    src: "/reels/chili-lime.mp4",
    poster: "/reels/chili-lime.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/p/DaOuEp5yUvI/",
    label: "Chili Lime in Shanghai",
    shop: "Not on sale yet",
  },
  {
    id: "unsalted-jumbo",
    src: "/reels/unsalted-jumbo.mp4",
    poster: "/reels/unsalted-jumbo.jpg",
    handle: "@mr__martin_",
    href: "https://www.instagram.com/mr__martin_/",
    label: "By the water",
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
  title: "Seasoned Sunflower Seeds",
  story: "Roasted in-shell sunflower seeds, seasoned on the shell. Not on sale yet.",
  more: "Mr. Martin seasoned sunflower seeds are roasted in the shell, then seasoned on the shell. Non-GMO Project Verified and KSA Kosher are the marks on this line. This flavor is not on sale yet.",
  notes: ["In-shell roasted sunflower seeds", "Seasoned on the shell", "Non-GMO Project Verified", "KSA Kosher", "Not on sale yet"],
  inBag: "Seasoning sits on the shell. The ingredient line and the nutrition panel, including sodium, are printed on the finished bag.",
};

export const PRODUCT_COPY: Record<string, { title: string; story: string; more: string; notes: string[]; inBag: string }> = {
  salted: {
    title: "Original Roast Salted Sunflower Seeds, 5.25 oz",
    story: "Original Roast salted sunflower seeds by Mr. Martin. Roasted in-shell striped seeds, 5.25 oz. Non-GMO, KSA Kosher. Single bags and multi-packs.",
    more: "Mr. Martin Original Roast is roasted and salted in-shell sunflower seeds. The bag is 5.25 oz (149 g), striped seeds, labeled salted on the front. Buy one bag or a 3 pack, 6 pack, or 12 pack. Non-GMO Project Verified and KSA Kosher.",
    notes: ["5.25 oz / 149 g salted sunflower seeds", "Roasted in-shell, striped", "Single, 3, 6, and 12 packs", "Non-GMO Project Verified", "KSA Kosher"],
    inBag: "The front is labeled salted. The English ingredients line prints sunflower seeds. Use the nutrition panel on the bag you buy for serving size, calories, fat, and sodium.",
  },
  unsalted: {
    title: "Original Roast Unsalted Sunflower Seeds, 5.25 oz",
    story: "Original Roast unsalted sunflower seeds by Mr. Martin. Roasted in-shell striped seeds, 5.25 oz, no salt called out on the front. Non-GMO, KSA Kosher.",
    more: "Mr. Martin Original Roast unsalted sunflower seeds are roasted in the shell. 5.25 oz (149 g), striped seeds, labeled unsalted. Buy one bag or a 3 pack, 6 pack, or 12 pack. Non-GMO Project Verified and KSA Kosher.",
    notes: ["5.25 oz / 149 g unsalted sunflower seeds", "Roasted in-shell, striped", "No salt called out on the front", "Single, 3, 6, and 12 packs", "Non-GMO Project Verified", "KSA Kosher"],
    inBag: "Ingredients: sunflower seeds. The front is labeled unsalted. The nutrition panel on the bag lists serving size, calories, and fat for the bag you buy.",
  },
  alpine: {
    title: "Alpine Roast Salted Sunflower Seeds, 8.81 oz",
    story: "Alpine Roast salted sunflower seeds by Mr. Martin. Roasted with sea salt, 8.81 oz. Non-GMO, KSA Kosher. Single bags and multi-packs.",
    more: "Mr. Martin Alpine Roast is roasted salted sunflower seeds in an 8.81 oz (250 g) bag. The seeds are the pale kernels. Ingredients printed on this bag: sunflower seeds, sea salt. Buy one bag or a 3 pack, 6 pack, or 12 pack. Non-GMO Project Verified and KSA Kosher.",
    notes: ["8.81 oz / 250 g salted sunflower seeds", "Pale roasted kernels", "Sunflower seeds and sea salt", "Single, 3, 6, and 12 packs", "Non-GMO Project Verified", "KSA Kosher"],
    inBag: "Ingredients: sunflower seeds, sea salt. Roasted and salted. The nutrition panel on the bag lists serving size, calories, fat, and sodium. This page does not reprint those numbers.",
  },
  "salted-jumbo": {
    title: "Premium Jumbo Salted Sunflower Seeds, 15.9 oz & 5.25 oz",
    story: "Premium Jumbo salted sunflower seeds by Mr. Martin. Roasted in-shell striped seeds in the blue bag. 15.9 oz or 5.25 oz. Non-GMO, KSA Kosher.",
    more: "Mr. Martin Premium Jumbo salted sunflower seeds are roasted in the shell. The blue bag comes in 15.9 oz (450 g) or 5.25 oz (149 g). Choose a bag size, then a single bag, 3 pack, 6 pack, or 12 pack. Non-GMO Project Verified and KSA Kosher.",
    notes: ["Jumbo salted sunflower seeds", "15.9 oz (450 g) or 5.25 oz (149 g)", "Roasted in-shell, striped", "Blue bag, labeled salted", "Single, 3, 6, and 12 packs", "Non-GMO Project Verified", "KSA Kosher"],
    inBag: "The blue bag is labeled salted and roasted sunflower seeds. Salt is on this bag. Read the ingredient line and the nutrition panel printed on the bag you buy for the exact list, serving size, calories, fat, and sodium.",
  },
  "premium-jumbo": {
    title: "Premium Jumbo Unsalted Sunflower Seeds, 15.9 oz & 5.25 oz",
    story: "Premium Jumbo unsalted sunflower seeds by Mr. Martin. Roasted in-shell striped seeds in the green bag. 15.9 oz or 5.25 oz. Non-GMO, KSA Kosher.",
    more: "Mr. Martin Premium Jumbo unsalted sunflower seeds are roasted in the shell, with no salt called out on the front. The green bag comes in 15.9 oz (450 g) or 5.25 oz (149 g). Choose a bag size, then a single bag, 3 pack, 6 pack, or 12 pack. Non-GMO Project Verified and KSA Kosher.",
    notes: ["Jumbo unsalted sunflower seeds", "15.9 oz (450 g) or 5.25 oz (149 g)", "Roasted in-shell, striped", "Green bag, labeled unsalted", "Single, 3, 6, and 12 packs", "Non-GMO Project Verified", "KSA Kosher"],
    inBag: "Ingredients: sunflower seeds. The green bag is labeled unsalted. No salt is called out on the front. The nutrition panel on the bag lists serving size, calories, and fat for the size you buy.",
  },
  "premium-jumbo-106": {
    title: "Jumbo Original Salted Sunflower Seeds, 3.75 oz",
    story: "Jumbo Original salted sunflower seeds by Mr. Martin. Roasted in-shell striped seeds, 3.75 oz. Non-GMO, KSA Kosher. Single bags and multi-packs.",
    more: "Mr. Martin Jumbo Original is roasted and salted in-shell sunflower seeds in the small pouch. 3.75 oz (106 g), striped bigger, labeled salted. Buy one bag or a 3 pack, 6 pack, or 12 pack. Non-GMO Project Verified and KSA Kosher.",
    notes: ["3.75 oz / 106 g jumbo sunflower seeds", "Salted and roasted, in-shell", "Striped bigger", "Single, 3, 6, and 12 packs", "Non-GMO Project Verified", "KSA Kosher"],
    inBag: "The front is labeled salted. Read the ingredient line and the nutrition panel on the 3.75 oz bag for the exact list, serving size, calories, fat, and sodium.",
  },
  "dill-pickle": {
    ...SEASONED_COPY,
    title: "Dill Pickle Sunflower Seeds",
    story: "Dill pickle sunflower seeds by Mr. Martin. Roasted in-shell seeds, seasoned on the shell. Not on sale yet.",
    more: "Mr. Martin Dill Pickle sunflower seeds are roasted in the shell and seasoned on the shell with a tangy dill pickle flavor. In-shell snack seeds. Non-GMO Project Verified and KSA Kosher. Not on sale yet.",
  },
  "creamy-ranch": {
    ...SEASONED_COPY,
    title: "Creamy Ranch Sunflower Seeds",
    story: "Creamy ranch sunflower seeds by Mr. Martin. Roasted in-shell seeds, seasoned on the shell. Not on sale yet.",
    more: "Mr. Martin Creamy Ranch sunflower seeds are roasted in the shell and seasoned on the shell. In-shell snack seeds. Non-GMO Project Verified and KSA Kosher. Not on sale yet.",
  },
  "chili-pineapple": {
    ...SEASONED_COPY,
    title: "Chili Pineapple Sunflower Seeds",
    story: "Chili pineapple sunflower seeds by Mr. Martin. Roasted in-shell seeds, sweet and spicy seasoning on the shell. Not on sale yet.",
    more: "Mr. Martin Chili Pineapple sunflower seeds are roasted in the shell and seasoned on the shell, sweet heat on an in-shell snack. Non-GMO Project Verified and KSA Kosher. Not on sale yet.",
  },
  "chili-lime": {
    ...SEASONED_COPY,
    title: "Chili Lime Sunflower Seeds",
    story: "Chili lime sunflower seeds by Mr. Martin. Roasted in-shell seeds, spicy citrus seasoning on the shell. Not on sale yet.",
    more: "Mr. Martin Chili Lime sunflower seeds are roasted in the shell and seasoned on the shell. Spicy, citrusy, in-shell snack seeds. Non-GMO Project Verified and KSA Kosher. Not on sale yet.",
  },
  "alfredo-garlic": {
    ...SEASONED_COPY,
    title: "Garlic Alfredo Sunflower Seeds",
    story: "Garlic alfredo sunflower seeds by Mr. Martin. Roasted in-shell seeds, seasoned on the shell. Not on sale yet.",
    more: "Mr. Martin Garlic Alfredo sunflower seeds are roasted in the shell and seasoned on the shell. Savory garlic on an in-shell snack. Non-GMO Project Verified and KSA Kosher. Not on sale yet.",
  },
  pumpkin: {
    title: "Roasted Salted Pumpkin Seeds, 7.05 oz",
    story: "Roasted salted pumpkin seeds by Mr. Martin. 7.05 oz pepitas, not sunflower seeds. Non-GMO, KSA Kosher. Single bags and multi-packs.",
    more: "Mr. Martin Golden Pumpkin is roasted and salted pumpkin seeds. The front of the bag says salted and roasted, 7.05 oz (200 g). These are pumpkin seeds, not sunflower seeds. Buy one bag or a 3 pack, 6 pack, or 12 pack. Non-GMO Project Verified and KSA Kosher.",
    notes: ["7.05 oz / 200 g roasted pumpkin seeds", "Salted pepitas", "Not sunflower seeds", "Single, 3, 6, and 12 packs", "Non-GMO Project Verified", "KSA Kosher"],
    inBag: "The English ingredients line prints pumpkin seeds. The front is labeled salted and roasted. Read the nutrition panel on the bag for serving size, calories, fat, and sodium.",
  },
};

