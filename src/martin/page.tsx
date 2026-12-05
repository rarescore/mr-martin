import { useEffect, useRef, useState, type CSSProperties } from "react";
import {
  ASPECT,
  AUTOPLAY_MS,
  BAG_CALLS,
  FLAVORS,
  REELS,
  SEEDS,
  STEP_TURNS,
  STEPS,
  money,
  mod,
  sizedPrice,
  bagSizes,
} from "./data";
import { SiteMenu, CartIcon } from "./menu";
import { SiteFooter } from "@/site/footer";
import { TradeSection } from "@/site/trade";
import "@/site/site.css";
import { SHELF_REVIEWS } from "./product-social";
import { ReelCylinder } from "./reel-cylinder";
import "./page.css";

let bagTick = () => {};

import { readCart, withLine, writeCart, type Line } from "./cart";

type Anim = { from: number; to: number; start: number; dur: number };

const PIECES = Array.from({ length: 16 }, (_, i) => ({
  src: SEEDS[i % SEEDS.length],
  ang: (i / 16) * Math.PI * 2 + (i % 3) * 0.17,
  spin: (i % 2 === 0 ? 1 : -1) * (180 + (i % 5) * 30),
  size: 54 + (i % 5) * 14,
  phase: i / 16,
}));

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function glide(t: number) {
  const x1 = 0.25;
  const y1 = 0.75;
  const x2 = 0.2;
  const y2 = 1;
  let u = t;
  for (let i = 0; i < 5; i++) {
    const x = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
    const dx = 3 * (1 - u) * (1 - u) * x1 + 6 * (1 - u) * u * (x2 - x1) + 3 * u * u * (1 - x2);
    if (Math.abs(dx) < 1e-4) break;
    u = clamp(u - (x - t) / dx, 0, 1);
  }
  return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
}

function easeIO(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
}

function sine(t: number) {
  return -(Math.cos(Math.PI * t) - 1) / 2;
}

function wrapK(delta: number, n = FLAVORS.length) {
  let k = ((delta % n) + n) % n;
  if (k > n / 2) k -= n;
  return k;
}

export function MartinPage() {
  const [shown, setShown] = useState(0);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const [nav, setNav] = useState("flavors");
  const [tone, setTone] = useState<"light" | "ink">("light");
  const [pick, setPick] = useState(() => FLAVORS.map((f) => f.packs.length - 1));
  const [oz, setOz] = useState<number[]>(() => FLAVORS.map((f) => (f.id === "salted" ? 1 : 0)));
  const [lines, setLines] = useState<Line[]>([]);
  const cartHydrated = useRef(false);
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);

  const pageRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const insideRef = useRef<HTMLElement>(null);
  const shopRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<HTMLDivElement>(null);
  const reelsRef = useRef<HTMLElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const arcRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const inFrontRef = useRef<HTMLDivElement>(null);
  const inBarRef = useRef<HTMLDivElement>(null);
  const darkRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLButtonElement>(null);
  const bagRefs = useRef<(HTMLElement | null)[]>([]);
  const innerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);
  const pkRefs = useRef<(HTMLElement | null)[]>([]);
  const bitRefs = useRef<(HTMLElement | null)[]>([]);
  const shownRef = useRef(0);
  const stepRef = useRef(0);
  const autoRef = useRef(true);
  const goToRef = useRef<(n: number) => void>(() => {});
  const api = useRef({ setShown, setStep, setNav, setTone });
  api.current = { setShown, setStep, setNav, setTone };

  const count = lines.reduce((s, l) => s + l.qty, 0);
  const flavor = FLAVORS[shown];

  useEffect(() => {
    autoRef.current = auto;
  }, [auto]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) setAuto(false);

    let pos = 0;
    let target = 0;
    let anim: Anim | null = null;
    let shelfAnim: { start: number; delay: number; dur: number } | null = reduce
      ? null
      : { start: performance.now(), delay: 720, dur: 980 };
    let settledAt = performance.now();
    let dragging = false;
    let moved = false;
    let vel = 0;
    let lastX = 0;
    let lastT = 0;
    let pos0 = 0;
    let startX = 0;
    let slotPx = 320;
    let raf = 0;
    let flip = { cur: 0, start: 0, seed: 0, lean: 0 };
    let lastStep = 0;
    let reveal: { color: string; ink: string; start: number; dur: number } | null = null;
    let poke: { index: number; start: number } | null = null;
    let shopAligned = -1;
    let shopGate = -1;
    let cardsHold = false;
    let heldInside: { x: number; y: number; h: number } | null = null;

    const page = pageRef.current;
    const hero = heroRef.current;
    const inside = insideRef.current;
    const shop = shopRef.current;
    const reels = reelsRef.current;
    const revealEl = revealRef.current;
    const arc = arcRef.current;
    const controls = controlsRef.current;
    const front = inFrontRef.current;
    if (!page || !hero || !inside || !shop || !revealEl || !arc || !controls || !front) {
      return;
    }

    page.style.setProperty("--flav", FLAVORS[0].color);
    page.style.setProperty("--paper", FLAVORS[0].paper);
    page.style.setProperty("--ink", FLAVORS[0].ink);
    page.style.setProperty("--accent", FLAVORS[0].accent);

    function publish(index: number) {
      const i = mod(Math.round(index));
      if (i === shownRef.current) return;
      const prev = FLAVORS[shownRef.current];
      shownRef.current = i;
      api.current.setShown(i);
      const next = FLAVORS[i];
      if (reduce) {
        page!.style.setProperty("--flav", next.color);
        page!.style.setProperty("--paper", next.paper);
        page!.style.setProperty("--ink", next.ink);
        page!.style.setProperty("--accent", next.accent);
        return;
      }
      reveal = { color: next.paper, ink: next.ink, start: performance.now(), dur: 420 };
      revealEl!.style.background = next.paper;
      page!.style.setProperty("--flav", prev.color);
      page!.style.setProperty("--paper", prev.paper);
      page!.style.setProperty("--ink", prev.ink);
      page!.style.setProperty("--accent", next.accent);
    }

    function goTo(n: number) {
      target = n;
      const from = pos;
      const dist = Math.abs(n - from);
      if (reduce || dist < 0.001) {
        pos = n;
        anim = null;
        settledAt = performance.now();
      } else {
        anim = {
          from,
          to: n,
          start: performance.now(),
          dur: 650 + Math.max(0, dist - 1) * 160,
        };
      }
    }
    goToRef.current = (n: number) => {
      settledAt = performance.now() + AUTOPLAY_MS;
      goTo(n);
    };

    let blockClick = false;
    function onDown(e: PointerEvent) {
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      lastX = e.clientX;
      lastT = performance.now();
      pos0 = pos;
      vel = 0;
      settledAt = performance.now() + AUTOPLAY_MS;
    }
    function onMove(e: PointerEvent) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(dx) < 6) return;
      if (!moved) {
        moved = true;
        anim = null;
        document.body.classList.add("dragging");
        const cap = e.currentTarget as HTMLElement;
        try {
          cap.setPointerCapture(e.pointerId);
        } catch {
          /* the pointer may already be captured */
        }
      }
      const now = performance.now();
      const inst = (e.clientX - lastX) / Math.max(16, now - lastT);
      vel = vel * 0.6 + inst * 0.4;
      lastX = e.clientX;
      lastT = now;
      pos = pos0 - dx / slotPx;
    }
    function finish(e: PointerEvent) {
      if (!dragging) return;
      dragging = false;
      document.body.classList.remove("dragging");
      blockClick = moved;
      const cap = e.currentTarget as HTMLElement;
      if (cap?.hasPointerCapture?.(e.pointerId)) cap.releasePointerCapture(e.pointerId);
      if (!moved) {
        const bag = (e.target as Node | null) && bagRefs.current.find((node) => node?.contains(e.target as Node));
        if (bag) {
          settledAt = performance.now() + AUTOPLAY_MS;
          return;
        }
        const rel = e.clientX - window.innerWidth / 2;
        if (Math.abs(rel) > slotPx * 0.28) goTo(target + (rel > 0 ? 1 : -1));
        else poke = { index: mod(target), start: performance.now() };
        settledAt = performance.now() + AUTOPLAY_MS;
        return;
      }
      const vSlots = -vel / slotPx;
      const to = Math.round(pos + clamp(vSlots * 220, -2, 2));
      goTo(to);
      settledAt = performance.now() + AUTOPLAY_MS;
    }
    arc.addEventListener("pointerdown", onDown);
    arc.addEventListener("pointermove", onMove);
    arc.addEventListener("pointerup", finish);
    arc.addEventListener("pointercancel", finish);
    const onBagClick = (event: Event) => {
      if (!blockClick) return;
      event.preventDefault();
      blockClick = false;
    };
    const bags = bagRefs.current.filter((bag): bag is HTMLElement => Boolean(bag));
    bags.forEach((bag) => {
      bag.addEventListener("pointerdown", onDown);
      bag.addEventListener("pointermove", onMove);
      bag.addEventListener("pointerup", finish);
      bag.addEventListener("pointercancel", finish);
      bag.addEventListener("click", onBagClick);
    });

    function onKey(e: KeyboardEvent) {
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      const r = hero!.getBoundingClientRect();
      const vis = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, 0);
      if (vis < window.innerHeight * 0.5) return;
      e.preventDefault();
      settledAt = performance.now() + AUTOPLAY_MS;
      goTo(target + (e.key === "ArrowRight" ? 1 : -1));
    }
    window.addEventListener("keydown", onKey);
    let followCards = false;
    const onCardsScroll = () => {
      const scroller = cardsRef.current;
      if (!followCards || !scroller) return;
      const mid = scroller.scrollLeft + scroller.clientWidth / 2;
      let best = 0;
      let bestDist = Infinity;
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const center = card.offsetLeft + card.offsetWidth / 2;
        const dist = Math.abs(center - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = i;
        }
      });
      pos = best;
      target = best;
      anim = null;
      publish(best);
    };
    const onCardsDown = (e: PointerEvent) => {
      if (cardsRef.current?.contains(e.target as Node)) {
        cardsHold = true;
        followCards = true;
      }
    };
    const onCardsUp = () => {
      cardsHold = false;
      window.setTimeout(() => {
        followCards = false;
      }, 220);
    };
    cardsRef.current?.addEventListener("scroll", onCardsScroll, { passive: true });
    window.addEventListener("pointerdown", onCardsDown);
    window.addEventListener("pointerup", onCardsUp);
    window.addEventListener("pointercancel", onCardsUp);

    const stills = new Map<string, HTMLElement[]>();
    document.querySelectorAll<HTMLElement>("[data-bag-still]").forEach((el) => {
      const id = el.dataset.bagStill || "";
      const list = stills.get(id);
      if (list) list.push(el);
      else stills.set(id, [el]);
    });
    const loop = (now: number) => {
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const narrow = vw < 820;

      if (anim) {
        const t = clamp((now - anim.start) / anim.dur, 0, 1);
        pos = lerp(anim.from, anim.to, reduce ? 1 : glide(t));
        if (t >= 1) {
          pos = anim.to;
          anim = null;
          settledAt = now;
        }
      }

      const intro = Boolean(anim && anim.from < -1 && anim.to === 0);
      if (!intro) publish(pos);

      let shelfT = 1;
      if (shelfAnim) {
        const t = clamp((now - shelfAnim.start - shelfAnim.delay) / shelfAnim.dur, 0, 1);
        shelfT = glide(t);
        if (t >= 1) shelfAnim = null;
      }

      const hr = hero.getBoundingClientRect();
      const heroVis =
        (Math.min(hr.bottom, vh) - Math.max(hr.top, 0)) / Math.max(1, hr.height) >= 0.6;
      if (
        autoRef.current &&
        !reduce &&
        !dragging &&
        !anim &&
        heroVis &&
        document.visibilityState === "visible" &&
        now - settledAt > AUTOPLAY_MS
      ) {
        goTo(target + 1);
        settledAt = now + AUTOPLAY_MS;
      }

      if (reveal) {
        const t = clamp((now - reveal.start) / reveal.dur, 0, 1);
        const cx = vw / 2;
        const cy = vh * 0.4;
        const R =
          1.45 *
          Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy));
        const r = R * glide(t);
        const f = Math.max(60, r * 0.35);
        revealEl.style.clipPath = `circle(${r}px at ${cx}px ${cy}px)`;
        if (t >= 1) {
          page.style.setProperty("--paper", reveal.color);
          page.style.setProperty("--ink", reveal.ink);
          revealEl.style.clipPath = "circle(0px at 50% 42%)";
          reveal = null;
        }
      }

      const titleSpace = narrow ? 132 : 100;
      const topRoom = narrow ? 168 : 248;
      const maxH = vh - titleSpace - topRoom;
      const h0 = Math.min(
        vh * (narrow ? 0.42 : 0.6),
        narrow ? 380 : 620,
        Math.max(narrow ? 230 : 220, maxH),
      );
      const hSide = h0 * (narrow ? 0.52 : 0.58);
      const gap = Math.max(narrow ? 14 : 36, vw * (narrow ? 0.016 : 0.04));
      slotPx = (h0 * ASPECT) / 2 + (hSide * ASPECT) / 2 + gap;
      const cy = vh * (narrow ? 0.48 : 0.5);
      const cx = vw / 2;

      const ir = inside.getBoundingClientRect();
      const insideH = inside.offsetHeight;
      const pScroll = clamp(-ir.top / Math.max(1, insideH - vh), 0, 1);
      const p1 = clamp(1 - ir.top / vh, 0, 1);
      if (shop.dataset.shift) {
        shop.style.transform = "";
        delete shop.dataset.shift;
        inside.querySelector<HTMLElement>(".pin")?.style.removeProperty("transform");
      }
      const sr = shop.getBoundingClientRect();
      const shopTop = sr.top;
      const seedT = clamp((pScroll - 0.56) / 0.38, 0, 1);
      const stepIndex = clamp(Math.floor(Math.min(pScroll, 0.78) / 0.195), 0, 3);
      const zoomIn = easeIO(clamp((pScroll - 0.1) / 0.1, 0, 1));
      const zoomOut = easeIO(clamp((pScroll - 0.64) / 0.12, 0, 1));
      const ingredientZoom = reduce ? 0 : zoomIn * (1 - zoomOut);
      let markHot = 0;

      if (stepIndex !== lastStep) {
        lastStep = stepIndex;
        stepRef.current = stepIndex;
        api.current.setStep(stepIndex);
      }
      {
        const spinP = clamp(Math.min(pScroll, 0.78) / 0.78, 0, 1);
        const stops: [number, number][] = [
          [0, 0],
          [0.12, 14],
          [0.3, 24],
          [0.44, 148],
          [0.58, 166],
          [0.7, 188],
          [0.84, 208],
          [1, 360],
        ];
        let at = 1;
        while (at < stops.length && spinP > stops[at][0]) at += 1;
        const from = stops[at - 1];
        const to = stops[Math.min(at, stops.length - 1)];
        const span = to[0] - from[0] || 1;
        let targetAng = reduce ? 0 : lerp(from[1], to[1], glide((spinP - from[0]) / span));
        if (!reduce) {
          const face = clamp((ingredientZoom - 0.18) / 0.32, 0, 1);
          targetAng = lerp(targetAng, 0, face);
        }
        const dt = Math.min(34, now - (flip.start || now));
        flip.start = now;
        const follow = reduce ? 1 : 1 - Math.exp(-dt / 110);
        flip.cur += (targetAng - flip.cur) * follow;
        if (Math.abs(targetAng - flip.cur) < 0.35) flip.cur = targetAng;
        flip.lean = Math.max(-6, Math.min(6, (targetAng - flip.cur) * 0.05));
        flip.seed = 0;
        markHot = ingredientZoom > 0.45 ? 1 : 0;
        const mark = markRef.current;
        const dark = darkRef.current;
        if (dark) dark.style.opacity = "0";
        if (mark) {
          const lines = mark.querySelectorAll<HTMLElement>(".call");
          const at = Math.min(lines.length - 1, Math.floor(clamp((pScroll - 0.14) / 0.56, 0, 0.999) * lines.length));
          lines.forEach((line, i) => {
            const show = markHot > 0.08 && i <= at;
            if (line.dataset.on !== (show ? "true" : "false")) line.dataset.on = show ? "true" : "false";
          });
        }
      }

      const active = intro ? 0 : mod(Math.round(pos));
      const scroller = cardsRef.current;
      const activeCard = cardRefs.current[active];
      const shopBottom = sr.bottom;
      const shopNear = shopTop < vh * 1.15 && shopBottom > vh * 0.15;
      if (
        scroller &&
        activeCard &&
        activeCard.offsetWidth > 2 &&
        !cardsHold &&
        !followCards &&
        (shopAligned !== active || (shopNear && shopGate !== active))
      ) {
        const scRect = scroller.getBoundingClientRect();
        const cardRect = activeCard.getBoundingClientRect();
        const delta = cardRect.left - scRect.left;
        const nextLeft = scroller.scrollLeft + delta - (scRect.width - cardRect.width) / 2;
        scroller.scrollLeft = Math.max(0, nextLeft);
        shopAligned = active;
        if (shopNear) shopGate = active;
      }
      if (!shopNear) shopGate = -1;

      const pkActive = pkRefs.current[active]?.getBoundingClientRect();
      const inBar = inBarRef.current?.getBoundingClientRect();
      const exit = Math.max(0, vh - ir.bottom);
      const dropT = clamp(exit / (vh * 1.15), 0, 1);
      const p3 = easeIO(dropT);

      const fadeOthers = 1 - clamp(p1 * 1.6, 0, 1);
      const open = easeIO(clamp((seedT - 0.08) / 0.28, 0, 1));
      const shut = Math.max(
        easeIO(clamp((pScroll - 0.88) / 0.1, 0, 1)),
        easeIO(clamp((p3 - 0.55) / 0.38, 0, 1)),
      );
      const unzip = open * (1 - shut);

      controls.style.transform = `translateY(${hr.top}px)`;
      controls.style.visibility = hr.bottom > 40 && hr.top < vh ? "visible" : "hidden";
      arc.style.transform = `translateY(${hr.top}px)`;
      arc.style.visibility = controls.style.visibility;

      let pinY = 0;
      if (ir.top > 0) pinY = ir.top;
      front.style.transform = `translateY(${pinY}px)`;
      front.style.visibility = ir.bottom > 40 && ir.top < vh && exit < 28 ? "visible" : "hidden";

      const reviews = page.querySelector<HTMLElement>("#reviews");
      const trade = page.querySelector<HTMLElement>("#trade");
      const foot = page.querySelector<HTMLElement>("#foot");
      const sections: [string, DOMRect | undefined][] = [
        ["flavors", hr],
        ["inside", ir],
        ["shop", sr],
        ["reviews", reviews?.getBoundingClientRect()],
        ["reels", reels?.getBoundingClientRect()],
        ["trade", trade?.getBoundingClientRect()],
        ["foot", foot?.getBoundingClientRect()],
      ];
      let section = "flavors";
      for (const [id, rect] of sections) {
        if (rect && rect.top < vh * 0.35) section = id;
      }
      const tradeOpen = trade?.dataset.invert === "true";
      const flavDark = section === "flavors" || section === "inside";
      page.dataset.flavTone = FLAVORS[active].tone;
      const ink = flavDark || section === "shop" || section === "reviews" || (section === "trade" && !tradeOpen);
      const tone = ink ? "ink" : "light";
      if (section !== (page.dataset.nav ?? "flavors") || page.dataset.tone !== tone) {
        page.dataset.nav = section;
        page.dataset.tone = tone;
        api.current.setNav(section);
        api.current.setTone(tone);
      }

      for (let j = 0; j < FLAVORS.length; j++) {
        const el = bagRefs.current[j];
        const inner = innerRefs.current[j];
        if (!el || !inner) continue;
        const k = wrapK(j - pos);
        const ak = Math.abs(k);
        let ax = cx + k * slotPx;
        if (!narrow && ak > 1) {
          ax = cx + Math.sign(k) * (slotPx + (ak - 1) * slotPx * 0.76);
        }
        const side = clamp((ak - 0.12) / 0.55, 0, 1);
        const hover = ((j * 5) % 7) - 3;
        let ay = cy + side * hover * 16;
        let ah = hSide;
        {
          const hand = clamp((ak - 0.4) / 0.2, 0, 1);
          const presence = 1 - hand * hand * (3 - 2 * hand);
          ah = lerp(hSide, h0, presence);
          if (ak > 1) ah *= lerp(1, narrow ? 1 : 0.7, clamp(ak - 1, 0, 1));
        }
        let arz = 0;
        const travel = k - Math.round(k);
        const lean = [-8, 7, -5, 11, -9, 6, -7, 10, -4, 8][j % 10];
        const roll = [5, -7, 8, -4, 6, -9, 4, -6, 7, -3][j % 10];
        const yawRest = [-16, 13, -20, 11, -9, 18, -14, 10, -18, 12][j % 10];
        let ary = (reduce ? 0 : -travel * 58) + lerp(-6, yawRest, side);
        let arx = lerp(-7, lean, side);
        arz = lerp(2, roll, side);
        const reach = narrow ? 1.15 : 2.05;
        const gone = narrow ? 1.85 : 2.6;
        let aop = ak > reach ? clamp(1 - (ak - reach) / (gone - reach), 0, 1) : 1;
        if (ak > gone) aop = 0;
        if (shelfT < 1 && ak > 0.35) {
          const slide = 1 - shelfT;
          ax += Math.sign(k || 1) * slide * slotPx * 0.9;
          ay += slide * 36;
          aop *= shelfT;
        }
        const shade = ak < 1.05 ? side * 0.5 : clamp(0.5 + (ak - 1.05) * 0.28, 0, 0.78);
        const lit = j === active && markHot > 0.08 ? 1 + markHot * 0.16 : 1 - shade;
        const nextFilter = lit > 0.97 ? "none" : `brightness(${lit.toFixed(3)})`;
        if (el.style.filter !== nextFilter) el.style.filter = nextFilter;

        const card = cardRefs.current[j];
        const pr = j === active ? pkActive : null;
        let bx = ax;
        let by = ay;
        let bh = ah;
        let brz = 0;
        let brx = flip.lean;
        let bry = flip.cur;
        if (inBar && inBar.height > 2) {
          const pinned = ir.top <= 1 && ir.bottom >= vh - 1;
          const spot = {
            x: inBar.left + inBar.width / 2,
            y: inBar.top + inBar.height / 2,
            h: inBar.height,
          };
          if (pinned) {
            if (
              !heldInside ||
              Math.abs(heldInside.x - spot.x) > 1 ||
              Math.abs(heldInside.y - spot.y) > 1 ||
              Math.abs(heldInside.h - spot.h) > 1
            ) {
              heldInside = spot;
            }
            bx = heldInside.x;
            by = heldInside.y;
            bh = heldInside.h;
          } else if (!heldInside) {
            if (ir.top <= 1) {
              heldInside = { x: vw / 2, y: vh * 0.5, h: Math.min(spot.h, vh * 0.64) };
              bx = heldInside.x;
              by = heldInside.y;
              bh = heldInside.h;
            } else {
              bx = spot.x;
              by = spot.y;
              bh = spot.h;
            }
          } else {
            bx = heldInside.x;
            by = heldInside.y;
            bh = heldInside.h;
          }
          if (ingredientZoom > 0.001) {
            const scale = 1 + ingredientZoom * (narrow ? 0.28 : 0.38);
            const destX = lerp(bx, vw * 0.5, ingredientZoom);
            const destY = lerp(by, vh * 0.47, ingredientZoom);
            bh *= scale;
            bx = destX;
            by = destY - (0.46 - 0.5) * bh * ingredientZoom;
          }
        }
        let cxp = bx;
        let cyp = by;
        let ch = bh;
        let crz = 0;
        let cry = bry;
        let crx = 0;
        if (pr && pr.width > 2) {
          cxp = pr.left + pr.width / 2;
          cyp = pr.top + pr.height / 2;
          ch = pr.height;
          const tx = Number(card?.dataset.tx ?? 0);
          const ty = Number(card?.dataset.ty ?? 0);
          cry = Math.round(bry / 360) * 360 + tx * 12;
          crx = -ty * 12;
        }

        const e1 = easeIO(p1);
        const e3 = p3;
        let x = ax;
        let y = ay;
        let h = ah;
        let rz = arz;
        let ry = ary;
        let rx = arx;
        let op = aop;
        if (j === active) {
          x = lerp(lerp(ax, bx, e1), cxp, e3);
          y = lerp(lerp(ay, by, e1), cyp, e3);
          h = lerp(lerp(ah, bh, e1), ch, e3);
          if (exit > 0 && heldInside && pr && pr.width > 2) {
            const cardY = pr.top + pr.height / 2;
            const maxDrop = vh * 0.16;
            const target = heldInside.y + maxDrop;
            if (cardY >= target) {
              const t = clamp(1 - (cardY - target) / (vh * 0.85), 0, 1);
              y = heldInside.y + maxDrop * easeIO(t);
              h = heldInside.h;
            } else {
              y = cardY;
              const dock = clamp((target - cardY) / (vh * 0.22), 0, 1);
              h = lerp(heldInside.h, pr.height, easeIO(dock));
            }
          }
          rz = lerp(lerp(arz, brz, e1), crz, e3);
          ry = lerp(lerp(ary, bry, e1), cry, e3);
          rx = lerp(lerp(arx, brx, e1), crx, e3);
          op = 1;
          if (poke && poke.index === j) {
            const pt = clamp((now - poke.start) / 500, 0, 1);
            const sx = pt < 0.3 ? lerp(1, 1.06, pt / 0.3) : pt < 0.6 ? lerp(1.06, 0.97, (pt - 0.3) / 0.3) : lerp(0.97, 1, (pt - 0.6) / 0.4);
            const sy = pt < 0.3 ? lerp(1, 0.93, pt / 0.3) : pt < 0.6 ? lerp(0.93, 1.04, (pt - 0.3) / 0.3) : lerp(1.04, 1, (pt - 0.6) / 0.4);
            h *= sy;
            el.style.width = `${h * ASPECT * sx}px`;
            if (pt >= 1) poke = null;
          }
          card?.classList.toggle("live", p3 > 0.98);
        } else {
          op = aop * fadeOthers;
          card?.classList.remove("live");
        }

        const landed = j === active && p3 >= 1 && pr && pr.width > 2;
        const rawW = landed ? pr.width : j === active && poke ? Number.parseFloat(el.style.width) || h * ASPECT : h * ASPECT;
        const rw = Math.round(rawW);
        const rh = Math.round(h);
        const tx = Math.round(x - rw / 2);
        const ty = Math.round(y - rh / 2);
        if (el.style.width !== `${rw}px`) el.style.width = `${rw}px`;
        if (el.style.height !== `${rh}px`) el.style.height = `${rh}px`;
        const nextOpacity = op < 0.01 ? "0" : op.toFixed(3);
        if (el.style.opacity !== nextOpacity) el.style.opacity = nextOpacity;
        const nextTransform = `perspective(1400px) translate3d(${tx}px, ${ty}px, 0)`;
        if (el.style.transform !== nextTransform) el.style.transform = nextTransform;
        el.style.zIndex = String(j === active ? 12 : 8 + Math.round((1.5 - ak) * 2));
        el.style.pointerEvents = op > 0.45 ? "auto" : "none";
        el.style.cursor = op > 0.45 ? "pointer" : "default";
        const model = FLAVORS[j].model;
        inner.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
        if (model) {
          el.dataset.rx = rx.toFixed(2);
          el.dataset.ry = ry.toFixed(2);
          el.dataset.rz = rz.toFixed(2);
          el.dataset.bagOpacity = op < 0.03 ? "0" : op.toFixed(3);
          const hide = op > 0.08 ? "0" : "1";
          const list = stills.get(FLAVORS[j].id);
          if (list) {
            for (const still of list) {
              if (still.dataset.bagOpacity !== hide) still.dataset.bagOpacity = hide;
            }
          }
        }
      }

      const head = shop.querySelector<HTMLElement>(".shop-head");
      if (head) {
        head.style.opacity = "1";
        head.style.transform = "";
        head.dataset.shift = "0";
      }

      const origin = { x: cx, y: cy };
      const activeEl = bagRefs.current[active];
      if (activeEl && markRef.current && vw >= 900) {
        const br = activeEl.getBoundingClientRect();
        const id = FLAVORS[active]?.id ?? "salted";
        const seasoned = ["dill-pickle", "creamy-ranch", "chili-lime", "chili-pineapple", "alfredo-garlic"].includes(id);
        const spots = id === "pumpkin"
          ? [[0.5, 0.58], [0.48, 0.38], [0.3, 0.8], [0.4, 0.84]]
          : id === "premium-jumbo"
            ? [[0.5, 0.42], [0.55, 0.7], [0.26, 0.84], [0.36, 0.85]]
          : seasoned
            ? [[0.48, 0.5], [0.56, 0.66], [0.28, 0.83], [0.37, 0.845]]
            : [[0.55, 0.66], [0.4, 0.46], [0.31, 0.785], [0.41, 0.825]];
        const notes = markRef.current.querySelectorAll<HTMLElement>(".call");
        const groups = markRef.current.querySelectorAll<SVGGElement>(".call-lines g");
        notes.forEach((note, i) => {
          const group = groups[i];
          const line = group?.querySelector("line");
          const dot = group?.querySelector("circle");
          const on = note.dataset.on === "true" && br.width > 80;
          if (group) group.style.opacity = on ? "1" : "0";
          if (!on || !line || !dot) return;
          const [fx, fy] = spots[i] ?? spots[0];
          const tx = br.left + br.width * fx;
          const ty = br.top + br.height * fy;
          const w = Math.min(210, vw * 0.2);
          const side = i < 2 ? "r" : "l";
          let left = side === "r" ? br.right + 20 : br.left - 20 - w;
          let top = side === "r" ? ty - (i === 1 ? 6 : 22) : ty + (i === 2 ? -52 : 10);
          left = clamp(left, 20, vw - w - 20);
          top = clamp(top, 96, vh - 110);
          note.style.left = `${left}px`;
          note.style.top = `${top}px`;
          note.style.right = "auto";
          note.style.width = `${w}px`;
          const x1 = side === "r" ? left : left + w;
          const y1 = top + 8;
          line.setAttribute("x1", String(x1));
          line.setAttribute("y1", String(y1));
          line.setAttribute("x2", String(tx));
          line.setAttribute("y2", String(ty));
          dot.setAttribute("cx", String(tx));
          dot.setAttribute("cy", String(ty));
        });
      }
      if (activeEl) {
        const mx = /translate3d\(([-\d.]+)px,\s*([-\d.]+)px/.exec(activeEl.style.transform);
        if (mx) {
          origin.x = Number(mx[1]) + activeEl.offsetWidth / 2;
          origin.y = Number(mx[2]) + activeEl.offsetHeight / 2;
        }
      }
      if (copyRef.current) {
        const y = ir.top > 0 ? ir.top : exit > 0 ? -exit * 1.85 : 0;
        copyRef.current.style.transform = `translateY(${y}px)`;
        copyRef.current.style.opacity = "1";
        const on = y > -vh && y < vh && ir.top < vh;
        copyRef.current.style.visibility = on ? "visible" : "hidden";
        copyRef.current.style.color = "";
        copyRef.current.querySelectorAll<HTMLElement>(".in-top, .in-bottom").forEach((line) => {
          line.dataset.on = on ? "true" : "false";
          line.style.top = "";
        });
      }
      try {
        bagTick();
      } catch {
        /* a bad frame should not stop the page */
      }

      bitRefs.current.forEach((bit, i) => {
        if (!bit) return;
        if (reduce || seedT <= 0.004) {
          bit.style.opacity = "0";
          return;
        }
        const piece = PIECES[i];
        const src = FLAVORS[active].id === "pumpkin" ? `/bags/bits/p${i % 4}.webp?v=2` : piece.src;
        if (bit.dataset.bit !== src) {
          bit.dataset.bit = src;
          bit.style.backgroundImage = `url(${src})`;
        }
        const delay = piece.phase * 0.16;
        const life = clamp((seedT - delay) / (0.9 - delay), 0, 1);
        if (life <= 0) {
          bit.style.opacity = "0";
          return;
        }
        const travel = 1 - (1 - life) ** 2;
        const R = narrow ? Math.min(vw, vh) * 0.4 : Math.hypot(vw, vh) * 0.34;
        const radius = (0.07 + travel * 0.9) * R;
        const x = origin.x + Math.cos(piece.ang) * radius * (narrow ? 0.9 : 1);
        const y = origin.y + Math.sin(piece.ang) * radius * 0.7;
        const env = Math.sin(Math.PI * clamp(seedT, 0, 1)) ** 0.85;
        const sc = (narrow ? 0.52 : 0.82) * (0.42 + 0.8 * travel) * (piece.size / 88);
        bit.style.opacity = String(env * clamp(life * 4.5, 0, 1));
        bit.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${sc}) rotate(${piece.spin * travel * 0.5}deg)`;
      });

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      arc.removeEventListener("pointerdown", onDown);
      arc.removeEventListener("pointermove", onMove);
      arc.removeEventListener("pointerup", finish);
      arc.removeEventListener("pointercancel", finish);
      bags.forEach((bag) => {
        bag.removeEventListener("pointerdown", onDown);
        bag.removeEventListener("pointermove", onMove);
        bag.removeEventListener("pointerup", finish);
        bag.removeEventListener("pointercancel", finish);
        bag.removeEventListener("click", onBagClick);
      });
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onCardsDown);
      window.removeEventListener("pointerup", onCardsUp);
      window.removeEventListener("pointercancel", onCardsUp);
      cardsRef.current?.removeEventListener("scroll", onCardsScroll);
      document.body.classList.remove("dragging");
    };
  }, []);

  useEffect(() => {
    const urls = FLAVORS.flatMap((flavor) => (flavor.model ? [flavor.model] : []));
    if (!urls.length) return;
    const near = [-1, 0, 1].map((delta) => urls[(shown + delta + urls.length) % urls.length]);
    let cancel = false;
    import("./bags3d").then(({ ensureBagStage, tickBags }) => {
      if (cancel) return;
      ensureBagStage(near);
      bagTick = tickBags;
    });
    return () => {
      cancel = true;
    };
  }, [shown]);

  useEffect(() => {
    const urls = FLAVORS.flatMap((flavor) => (flavor.model ? [flavor.model] : []));
    const id = window.setTimeout(() => {
      import("./bags3d").then(({ ensureBagStage }) => ensureBagStage(urls));
    }, 1800);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    setLines(readCart());
  }, []);

  useEffect(() => {
    if (!cartHydrated.current) {
      cartHydrated.current = true;
      return;
    }
    writeCart(lines);
  }, [lines]);

  function addLine(line: Omit<Line, "qty">) {
    setLines((prev) => withLine(prev, line));
  }

  function fly(from: HTMLElement, src: string) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cart = cartRef.current;
    if (reduce || !cart) return;
    const r = from.getBoundingClientRect();
    const c = cart.getBoundingClientRect();
    const node = document.createElement("img");
    node.src = src;
    node.alt = "";
    const dx = c.left + c.width / 2 - (r.left + r.width / 2);
    const dy = c.top + c.height / 2 - (r.top + r.height / 2);
    node.style.cssText = `position:fixed;z-index:70;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;object-fit:contain;pointer-events:none;`;
    document.body.appendChild(node);
    const anim = node.animate(
      [
        { transform: "translate(0,0) scale(1) rotate(0deg)", opacity: 1 },
        {
          transform: `translate(${dx * 0.4}px, ${dy * 0.4 - Math.min(140, Math.abs(dy) * 0.3 + 40)}px) scale(0.5) rotate(-10deg)`,
          opacity: 1,
          offset: 0.45,
        },
        { transform: `translate(${dx}px, ${dy}px) scale(0.16) rotate(-18deg)`, opacity: 0.15 },
      ],
      { duration: 900, easing: "cubic-bezier(.5,0,.2,1)", fill: "forwards" },
    );
    anim.onfinish = () => node.remove();
  }

  function addBag(index: number) {
    const f = FLAVORS[index];
    const pack = f.packs[pick[index]] ?? f.packs[0];
    const size = bagSizes(f.id)?.[oz[index]] ?? null;
    const price = size ? sizedPrice(f.packs[0].price, pack.price, size.unit) : pack.price;
    const from = pkRefs.current[index];
    if (from) fly(from, f.front);
    addLine({
      key: `${f.id}-${size?.label ?? "bag"}-${pack.count}`,
      name: f.name,
      detail: `${pack.count === 1 ? "1 bag" : `${pack.count} bags`}${size ? ` · ${size.label}` : ""}`,
      price,
      img: f.front,
    });
  }

  function scrollToStep(i: number) {
    const section = insideRef.current;
    if (!section) return;
    const start = section.offsetTop;
    const span = section.offsetHeight - window.innerHeight;
    const p = (i + 0.45) * 0.195;
    window.scrollTo({ top: start + p * span, behavior: "smooth" });
  }

  return (
    <div className="page" ref={pageRef}>
      <header className="nav" data-tone={tone}>
        <a className="brand" href="#main">
          <img className="logo" src="/logo.webp" alt="Mr. Martin" />
        </a>
        <button type="button" className="menu-btn" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
          Menu
        </button>
        <nav className="links" aria-label="Page">
          <a href="#main" data-on={nav === "flavors" || nav === "inside" || nav === "shop"}>
            Home
          </a>
          <a href="/journal">Articles</a>
          <a href="/shop">Shop</a>
          <a href="/about">About</a>
          <a href="/contact">Contact us</a>
        </nav>
        <div className="nav-right">
          <a className="store-link" href="https://mrmartin.com/collections/non-gmo-sunflower-seeds">
            Store
          </a>
          <button className="cart-btn" ref={cartRef} onClick={() => setOpen(true)} aria-label="Shopping cart">
            <CartIcon />
            {count > 0 ? <span className="badge">{count}</span> : null}
          </button>
        </div>
      </header>
      {menu ? <SiteMenu onClose={() => setMenu(false)} /> : null}

      <section className="hero" id="main" ref={heroRef}>
        <div className="reveal" ref={revealRef} />
        <div className="hero-copy" key={flavor.id}>
          <h1 className="hero-name">
            <a href={`/product/${flavor.id}`}>
              <span>{flavor.name}</span>
            </a>
          </h1>
        </div>
      </section>

      <div className="arc" ref={arcRef} />
      <div className="hero-controls" ref={controlsRef}>
        <button className="next" aria-label="Next flavour" onClick={() => goToRef.current(shown + 1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M5 12h12" />
            <path d="M13 6l6 6-6 6" />
          </svg>
        </button>
        <button
          className="auto"
          aria-pressed={auto}
          onClick={() => setAuto((v) => !v)}
        >
          <i>{auto ? (<><b /><b /></>) : (<><b /></>)}</i>
          AUTOPLAY
        </button>
      </div>

      {FLAVORS.map((f, i) => (
        <a className="bag" href={`/product/${f.id}`} key={f.id} data-bag-view={f.model} ref={(n) => { bagRefs.current[i] = n; }}>
          <div className="bag-inner" ref={(n) => { innerRefs.current[i] = n; }}>
            {f.model ? null : (
              <>
                <img
                  className="face front"
                  src={f.front}
                  alt={`${f.name} sunflower seeds`}
                  decoding="async"
                  loading={i === 0 ? "eager" : "lazy"}
                />
                <img className="face back" src={f.back} alt={`${f.name}, back of the bag`} loading="lazy" decoding="async" />
              </>
            )}
          </div>
          <span className="zip" aria-hidden="true">
            <i className="zip-mouth" />
            <i className="zip-seam" />
            <i className="zip-pull" />
          </span>
        </a>
      ))}

      <section className="inside" id="inside" ref={insideRef}>
        <div className="pin">
          <div className="in-dark" ref={darkRef} />
          <div className="in-bar" ref={inBarRef} />
        </div>
      </section>
      <div className="in-back" ref={copyRef}>
        <p className="in-top" data-on="false">
          <span className="in-meet">MEET</span>
          <br />
          {flavor.name.toUpperCase()}
        </p>
        <p className="in-bottom" data-on="false">
          GOOD LUCK
          <br />
          PUTTING IT DOWN.
        </p>
      </div>
      <div className="in-front" ref={inFrontRef}>
        <div className="fact-board" ref={markRef}>
          <svg className="call-lines" aria-hidden="true">
            {BAG_CALLS.salted.map((_, index) => (
              <g key={index} data-i={index}>
                <line x1="0" y1="0" x2="0" y2="0" />
                <circle r="3" cx="0" cy="0" />
              </g>
            ))}
          </svg>
          {(BAG_CALLS[flavor.id] ?? BAG_CALLS["dill-pickle"]).map((call, index) => (
            <div
              key={call.title}
              className={`call note note-${"abcd"[index] ?? "d"}`}
              data-side={index < 2 ? "r" : "l"}
              data-on="false"
            >
              <b>{call.title}</b>
              <i />
              <span>{call.body}</span>
            </div>
          ))}
        </div>
        <div className="frame">
          <p className="in-cap">{STEPS[step].cap}</p>
        </div>
      </div>
      <div className="storm" aria-hidden="true">
        {PIECES.map((p, i) => (
          <i
            key={i}
            ref={(n) => { bitRefs.current[i] = n; }}
            style={{ backgroundImage: `url(${p.src})`, width: p.size, height: p.size }}
          />
        ))}
      </div>

      <section
        className="shop"
        id="shop"
        ref={shopRef}
        style={{
          background: FLAVORS[shown].paper,
          color: FLAVORS[shown].ink,
          ["--paper" as string]: FLAVORS[shown].paper,
          ["--ink" as string]: FLAVORS[shown].ink,
          ["--accent" as string]: FLAVORS[shown].accent,
        }}
      >
        <div className="shop-head">
          <h2>GRAB A BAG</h2>
        </div>
        <div className="cards" ref={cardsRef} data-many={FLAVORS.length > 3}>
          {FLAVORS.map((f, i) => {
            const pack = f.packs[pick[i]] ?? f.packs[0];
            const sizes = bagSizes(f.id);
            const size = sizes?.[oz[i]] ?? null;
            const price = size ? sizedPrice(f.packs[0].price, pack.price, size.unit) : pack.price;
            return (
              <article
                key={f.id}
                className="card"
                data-tone={f.tone}
                data-paper="true"
                ref={(n) => { cardRefs.current[i] = n; }}
                style={{
                  color: f.ink,
                  ["--card-ink"]: f.ink,
                  ["--card-paper"]: f.paper,
                  ["--accent"]: f.accent,
                } as CSSProperties}
                onMouseMove={(e) => {
                  if (!window.matchMedia("(pointer: fine)").matches) return;
                  const r = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - r.left) / r.width - 0.5;
                  const y = (e.clientY - r.top) / r.height - 0.5;
                  e.currentTarget.dataset.tx = x.toFixed(3);
                  e.currentTarget.dataset.ty = y.toFixed(3);
                  const img = e.currentTarget.querySelector<HTMLImageElement>(".pk img");
                  if (img) img.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.dataset.tx = "0";
                  e.currentTarget.dataset.ty = "0";
                  const img = e.currentTarget.querySelector<HTMLImageElement>(".pk img");
                  if (img) img.style.transform = "";
                }}
              >
                <h3>
                  <a href={`/product/${f.id}`}>{f.name}</a>
                </h3>
                <div className="pk" ref={(n) => { pkRefs.current[i] = n; }}>
                  <a href={`/product/${f.id}`}>
                    <img src={f.front} alt={`${f.name} bag`} loading="lazy" decoding="async" data-bag-view={f.model} data-bag-still={f.id} />
                  </a>
                </div>
                {sizes ? (
                  <div className="oz" role="group" aria-label={`${f.name} bag size`}>
                    {sizes.map((item, si) => (
                      <button
                        key={item.label}
                        type="button"
                        data-on={oz[i] === si}
                        aria-label={`${item.label} bag of ${f.name}`}
                        onClick={() => setOz((prev) => prev.map((v, idx) => (idx === i ? si : v)))}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                ) : null}
                <div className="sizes" role="group" aria-label={`${f.name} pack size`}>
                  {f.packs[0]?.count === 1 ? (
                    <div className="size-one">
                      <button
                        data-on={pick[i] === 0}
                        data-one="true"
                        aria-label={`1 bag of ${f.name}`}
                        onClick={() => setPick((prev) => prev.map((v, idx) => (idx === i ? 0 : v)))}
                      >
                        1
                      </button>
                    </div>
                  ) : null}
                  <div className="size-packs">
                    {f.packs.map((p, pi) =>
                      p.count === 1 ? null : (
                        <button
                          key={p.count}
                          data-on={pick[i] === pi}
                          aria-label={`${p.count} bags of ${f.name}`}
                          onClick={() => setPick((prev) => prev.map((v, idx) => (idx === i ? pi : v)))}
                        >
                          {p.count}
                        </button>
                      ),
                    )}
                  </div>
                </div>
                <div className="buy-row">
                  <div className="price">
                    {money(price)}
                    <small>
                      {pack.label}
                      {size ? ` · ${size.label} / ${size.grams}` : ""}
                      {pack.best ? " · Best value" : ""}
                    </small>
                  </div>
                  <button className="add" aria-label={`Add ${pack.count === 1 ? "1 bag" : `${pack.count} bags`} of ${f.name}`} onClick={() => addBag(i)}>
                    +
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="reviews" id="reviews">
        <div className="reviews-head">
          <p>Five stars, from people who finish the bag.</p>
          <h2>WHAT PEOPLE SAY</h2>
        </div>
        {(() => {
          const lead = SHELF_REVIEWS.find((review) => review.quote.includes("72 bags")) ?? SHELF_REVIEWS[0];
          const rest = SHELF_REVIEWS.filter((review) => review !== lead);
          return (
            <>
              <figure className="review review-lead">
                <span className="stars" aria-label={`${lead.stars} out of 5 stars`}>
                  {"★".repeat(lead.stars)}
                </span>
                <p>{lead.quote}</p>
                {lead.name ? <figcaption>{lead.name}</figcaption> : null}
              </figure>
              <div className="review-grid">
                {rest.map((review) => (
                  <figure className="review" key={review.quote}>
                    <span className="stars" aria-label={`${review.stars} out of 5 stars`}>
                      {"★".repeat(review.stars)}
                    </span>
                    <p>{review.quote}</p>
                    {review.name ? <figcaption>{review.name}</figcaption> : null}
                  </figure>
                ))}
              </div>
            </>
          );
        })()}
      </section>

      <section className="reels" id="reels" ref={reelsRef}>
        <div className="reels-head">
          <h2>
            Thank you for the support
            <br />
            Around the world
          </h2>
        </div>
        <ReelCylinder reels={REELS} />
      </section>

      <TradeSection />
      <SiteFooter />

      {open ? (
        <>
          <button className="drawer-back" aria-label="Close cart" onClick={() => setOpen(false)} />
          <aside className="drawer" role="dialog" aria-label="Cart">
            <header>
              <h2>Cart</h2>
              <button onClick={() => setOpen(false)} aria-label="Close">
                ×
              </button>
            </header>
            {lines.length === 0 ? <p className="empty">Nothing in the bag yet.</p> : null}
            {lines.map((l) => (
              <div className="line" key={l.key}>
                <img src={l.img} alt={`${l.name} bag`} />
                <p>
                  {l.name} × {l.qty}
                  <br />
                  <small>{l.detail}</small>
                </p>
                <strong>{money(l.price * l.qty)}</strong>
              </div>
            ))}
            <div className="checkout">
              <a href="https://mrmartin.com/collections/non-gmo-sunflower-seeds">Continue on Mr. Martin</a>
              <p>This cart is the new front end. The store still takes the order.</p>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
