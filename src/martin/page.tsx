import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import {
  ASPECT,
  AUTOPLAY_MS,
  BAG_CALLS,
  FLAVORS,
  REELS,
  SEEDS,
  STEPS,
  mod,
  bagPoster,
  bagSizes,
  sizeToken,
} from "./data";
import { SiteMenu, CartIcon, DesktopLinks } from "./menu";
import { SiteFooter } from "@/site/footer";
import { TradeSection } from "@/site/trade";
import { SoonNote } from "./soon";
import { SHELF_REVIEWS } from "./product-social";
import { ReelCylinder } from "./reel-cylinder";

import { withLine, type Line } from "./cart";
import { CartDrawer, useCart } from "./cart-ui";
import { useCatalog, displayPrice, variantPrice } from "./catalog";
import { variantKey } from "./shopify";
import { railDockProgress, railPosition } from "./rail-motion";
import { noteAdd, useTrack } from "./track-ui";

const START = Math.max(0, FLAVORS.findIndex((flavor) => flavor.id === "salted-jumbo"));

let bagTick = () => {};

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

function wrapK(delta: number, n = FLAVORS.length) {
  let k = ((delta % n) + n) % n;
  if (k > n / 2) k -= n;
  return k;
}

function SiteLoader({ ready, onDone }: { ready: boolean; onDone: () => void }) {
  const countRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const readyRef = useRef(ready);
  const doneRef = useRef(onDone);
  readyRef.current = ready;
  doneRef.current = onDone;

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const minHold = reduce ? 0 : 1100;
    let value = 0;
    let frame = 0;
    let closed = false;
    const start = performance.now();
    const tick = (now: number) => {
      if (closed) return;
      const elapsed = now - start;
      const crept = Math.min(1, elapsed / 2800);
      const coast = 92 * (1 - (1 - crept) ** 1.35);
      const held = readyRef.current && elapsed >= minHold;
      value = held ? value + (100 - value) * 0.35 : coast;
      if (held && value > 99.2) value = 100;
      const shown = Math.floor(value);
      if (countRef.current) countRef.current.textContent = String(shown);
      rootRef.current?.setAttribute("aria-valuenow", String(shown));
      if (value >= 100) {
        rootRef.current?.classList.add("done");
        window.setTimeout(() => doneRef.current(), reduce ? 0 : 760);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      closed = true;
      cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      id="loader"
      ref={rootRef}
      role="progressbar"
      aria-label="Loading Mr. Martin"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={0}
    >
      <h2 className="welcome">Welcome to Mrmartin.com</h2>
      <div className="number">
        <span ref={countRef}>0</span>
        <span className="percent">%</span>
      </div>
    </div>
  );
}

export function MartinPage() {
  const [shown, setShown] = useState(START);
  const [step, setStep] = useState(0);
  const [auto, setAuto] = useState(true);
  const [nav, setNav] = useState("flavors");
  const [tone, setTone] = useState<"light" | "ink">("light");
  const [pick, setPick] = useState(() => FLAVORS.map(() => 0));
  const [oz, setOz] = useState(() => FLAVORS.map(() => 0));
  const [lines, setLines] = useCart();
  const track = useTrack();
  const { catalog, status } = useCatalog();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [boot, setBoot] = useState(true);
  const [modelReady, setModelReady] = useState(false);

  useLayoutEffect(() => {
    try {
      if (localStorage.getItem("mm-entered") === "1" || sessionStorage.getItem("mm-entered") === "1") {
        localStorage.setItem("mm-entered", "1");
        document.documentElement.classList.add("mm-seen");
        setBoot(false);
      }
    } catch {
      /* storage blocked */
    }
  }, []);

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
  const shownRef = useRef(START);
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

    let pos = START;
    let target = START;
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
    let running = true;
    let scrolled = false;
    let flip = { cur: 0, start: 0, seed: 0, lean: 0 };
    let dock = { cur: 0, at: 0 };
    let flipGoal = 0;
    let lastStep = 0;
    let reveal: { color: string; ink: string; surface: string; type: string; start: number; dur: number } | null = null;
    let poke: { index: number; start: number } | null = null;
    let shopAligned = -1;
    let railHasControl = false;
    let expectedScrollLeft: number | null = null;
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

    const opening = FLAVORS[START];
    page.style.setProperty("--flav", opening.color);
    page.style.setProperty("--paper", opening.paper);
    page.style.setProperty("--ink", opening.ink);
    page.style.setProperty("--accent", opening.accent);
    page.style.setProperty("--surface", opening.tone === "ink" ? opening.ink : opening.paper);
    page.style.setProperty("--type", opening.tone === "ink" ? opening.paper : opening.ink);

    function surfaceOf(f: (typeof FLAVORS)[number]) {
      return f.tone === "ink" ? f.ink : f.paper;
    }
    function typeOf(f: (typeof FLAVORS)[number]) {
      return f.tone === "ink" ? f.paper : f.ink;
    }

    function paintFlavor(next: (typeof FLAVORS)[number]) {
      page!.style.setProperty("--flav", next.color);
      page!.style.setProperty("--paper", next.paper);
      page!.style.setProperty("--ink", next.ink);
      page!.style.setProperty("--accent", next.accent);
      page!.style.setProperty("--surface", surfaceOf(next));
      page!.style.setProperty("--type", typeOf(next));
    }

    function publish(index: number) {
      const i = mod(Math.round(index));
      if (i === shownRef.current) return;
      const prev = FLAVORS[shownRef.current];
      shownRef.current = i;
      api.current.setShown(i);
      const next = FLAVORS[i];
      const heroGone = hero!.getBoundingClientRect().bottom < window.innerHeight * 0.35;
      if (reduce || heroGone) {
        paintFlavor(next);
        reveal = null;
        revealEl!.style.clipPath = "circle(0px at 50% 42%)";
        return;
      }
      reveal = { color: next.paper, ink: next.ink, surface: surfaceOf(next), type: typeOf(next), start: performance.now(), dur: 420 };
      revealEl!.style.background = surfaceOf(next);
      page!.style.setProperty("--flav", prev.color);
      page!.style.setProperty("--paper", prev.paper);
      page!.style.setProperty("--ink", prev.ink);
      page!.style.setProperty("--surface", surfaceOf(prev));
      page!.style.setProperty("--type", typeOf(prev));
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
    let startY = 0;
    function onDown(e: PointerEvent) {
      if (e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastT = performance.now();
      pos0 = pos;
      vel = 0;
      settledAt = performance.now() + AUTOPLAY_MS;
    }
    function onMove(e: PointerEvent) {
      if (!dragging) return;
      const dx = e.clientX - startX;
      if (!moved && Math.abs(e.clientY - startY) > Math.max(8, Math.abs(dx))) {
        dragging = false;
        return;
      }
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
      if (e.type === "pointercancel") {
        goTo(Math.round(pos));
        return;
      }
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
    // The horizontal rail owns its own scroll position. Only the offscreen
    // rail may be pre-aligned to the selected hero flavor.
    const rail = cardsRef.current;
    const railVisible = () => {
      const rect = rail?.getBoundingClientRect();
      return !!rect && rect.top < window.innerHeight && rect.bottom > 0;
    };
    const readRail = () => {
      if (!rail) return;
      const rect = rail.getBoundingClientRect();
      const centers = cardRefs.current.flatMap((card, index) => {
        if (!card) return [];
        const bounds = card.getBoundingClientRect();
        return [{ index, center: rail.scrollLeft + bounds.left - rect.left + bounds.width / 2 }];
      });
      const frac = railPosition(centers, rail.scrollLeft + rect.width / 2);
      if (frac === null) return;
      pos = target = frac;
      anim = null;
      shopAligned = mod(Math.round(frac));
      publish(frac);
    };
    const claimRail = () => {
      if (!railVisible()) return;
      railHasControl = true;
      poke = null;
      readRail();
      onWake();
    };
    const onCardsScroll = () => {
      if (!rail) return;
      if (expectedScrollLeft !== null && Math.abs(rail.scrollLeft - expectedScrollLeft) < 1.5) {
        expectedScrollLeft = null;
        return;
      }
      expectedScrollLeft = null;
      claimRail();
    };
    rail?.addEventListener("scroll", onCardsScroll, { passive: true });
    rail?.addEventListener("pointerdown", claimRail, { passive: true });

    const stills = new Map<string, HTMLElement[]>();
    document.querySelectorAll<HTMLElement>("[data-bag-still]").forEach((el) => {
      const id = el.dataset.bagStill || "";
      const list = stills.get(id);
      if (list) list.push(el);
      else stills.set(id, [el]);
    });
    const loop = (now: number) => {
      if (document.visibilityState === "hidden") {
        running = false;
        return;
      }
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
        revealEl.style.clipPath = `circle(${r}px at ${cx}px ${cy}px)`;
        if (t >= 1) {
          page.style.setProperty("--paper", reveal.color);
          page.style.setProperty("--ink", reveal.ink);
          page.style.setProperty("--surface", reveal.surface);
          page.style.setProperty("--type", reveal.type);
          revealEl.style.clipPath = "circle(0px at 50% 42%)";
          reveal = null;
        }
      }

      const titleSpace = narrow ? 120 : 88;
      const topRoom = narrow ? 140 : 168;
      const maxH = vh - titleSpace - topRoom;
      const h0 = Math.min(
        vh * (narrow ? 0.48 : 0.7),
        narrow ? 440 : 740,
        Math.max(narrow ? 250 : 280, maxH),
      );
      const hSide = h0 * (narrow ? 0.38 : 0.58);
      const gap = Math.max(narrow ? 36 : 36, vw * (narrow ? 0.12 : 0.04));
      slotPx = (h0 * ASPECT) / 2 + (hSide * ASPECT) / 2 + gap;
      if (narrow) slotPx = Math.max(slotPx, vw * 0.86);
      const cy = vh * (narrow ? 0.46 : 0.46);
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
      const seedT = clamp((pScroll - 0.56) / 0.38, 0, 1);
      const stepIndex = clamp(Math.floor(Math.min(pScroll, 0.78) / 0.195), 0, 3);
      const zoomIn = easeIO(clamp((pScroll - 0.1) / 0.1, 0, 1));
      const zoomOut = easeIO(clamp((pScroll - 0.64) / 0.12, 0, 1));
      const ingredientZoom = reduce ? 0 : zoomIn * (1 - zoomOut);

      if (stepIndex !== lastStep) {
        lastStep = stepIndex;
        stepRef.current = stepIndex;
        api.current.setStep(stepIndex);
      }
      {
        const spinP = clamp(Math.min(pScroll, 0.78) / 0.78, 0, 1);
        const stops: [number, number][] = [
          [0, 0], [0.16, -20], [0.32, 28], [0.52, 150],
          [0.68, 205], [0.88, 338], [1, 360],
        ];
        let at = 1;
        while (at < stops.length && spinP > stops[at][0]) at += 1;
        const from = stops[at - 1];
        const to = stops[Math.min(at, stops.length - 1)];
        const span = to[0] - from[0] || 1;
        const targetAng = reduce ? 0 : lerp(from[1], to[1], glide((spinP - from[0]) / span));
        const dt = Math.min(34, now - (flip.start || now));
        flip.start = now;
        const follow = reduce ? 1 : 1 - Math.exp(-dt / 110);
        flip.cur += (targetAng - flip.cur) * follow;
        if (Math.abs(targetAng - flip.cur) < 0.35) flip.cur = targetAng;
        flipGoal = targetAng;
        flip.lean = Math.max(-6, Math.min(6, (targetAng - flip.cur) * 0.05));
        flip.seed = 0;
        const mark = markRef.current;
        const dark = darkRef.current;
        if (dark) dark.style.opacity = "0";
        if (mark) {
          const lines = mark.querySelectorAll<HTMLElement>(".call");
          lines.forEach((line, i) => {
            const enter = reduce ? 1 : easeIO(clamp((pScroll - (0.14 + i * 0.09)) / 0.1, 0, 1));
            const leave = reduce ? 1 : 1 - easeIO(clamp((pScroll - 0.8) / 0.1, 0, 1));
            const visible = enter * leave;
            line.dataset.on = visible > 0.01 ? "true" : "false";
            line.style.opacity = String(visible);
            line.style.visibility = visible > 0.01 ? "visible" : "hidden";
            line.style.transform = reduce ? "none" : `translate3d(${(1 - enter) * (i < 2 ? -24 : 24)}px, ${(1 - enter) * 18}px, 0)`;
          });
        }
      }

      const scroller = cardsRef.current;
      const railRect = scroller?.getBoundingClientRect();
      const railBelow = !!railRect && railRect.top >= vh;
      if (railBelow) railHasControl = false;
      // A fast vertical scroll can expose the rail while a hero animation is
      // still running. Stop it before it can change the visible rail selection.
      if (!railBelow && anim) readRail();
      const active = intro ? 0 : mod(Math.round(pos));
      const activeCard = cardRefs.current[active];
      if (scroller && activeCard && activeCard.offsetWidth > 2 && railBelow && shopAligned !== active) {
        const scRect = scroller.getBoundingClientRect();
        const cardRect = activeCard.getBoundingClientRect();
        const nextLeft = Math.max(0, Math.min(scroller.scrollWidth - scroller.clientWidth,
          scroller.scrollLeft + cardRect.left - scRect.left - (scRect.width - cardRect.width) / 2));
        if (Math.abs(scroller.scrollLeft - nextLeft) > 1) {
          scroller.scrollLeft = nextLeft;
          expectedScrollLeft = scroller.scrollLeft;
        }
        shopAligned = active;
      }

      const pkActive = pkRefs.current[active]?.getBoundingClientRect();
      const inBar = inBarRef.current?.getBoundingClientRect();
      const exit = Math.max(0, vh - ir.bottom);
      const dropT = railDockProgress(vh, ir.bottom, pkActive && pkActive.height > 2 ? pkActive.top : undefined);
      const dockDt = Math.min(34, now - (dock.at || now));
      dock.at = now;
      if (reduce) dock.cur = dropT;
      else {
        dock.cur += (dropT - dock.cur) * (1 - Math.exp(-dockDt / 90));
        if (Math.abs(dropT - dock.cur) < 0.003) dock.cur = dropT;
      }
      const p3 = dock.cur;
      const docked = railHasControl || p3 >= 0.997;

      const fadeOthers = 1 - clamp(p1 * 1.6, 0, 1);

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
      const moodDark = FLAVORS[active].tone === "ink" && (section === "flavors" || section === "inside" || section === "shop");
      const ink = !moodDark && (flavDark || section === "shop" || section === "reviews" || section === "reels" || (section === "trade" && !tradeOpen));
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
          const hand = clamp((ak - (narrow ? 0.22 : 0.4)) / (narrow ? 0.5 : 0.2), 0, 1);
          const presence = 1 - hand * hand * (3 - 2 * hand);
          ah = lerp(hSide, h0, presence);
          if (ak > 1) ah *= lerp(1, narrow ? 1 : 0.7, clamp(ak - 1, 0, 1));
        }
        let arz = 0;
        const travel = k - Math.round(k);
        const lean = [-8, 7, -5, 11, -9, 6, -7, 10, -4, 8][j % 10];
        const roll = [5, -7, 8, -4, 6, -9, 4, -6, 7, -3][j % 10];
        const yawRest = [-16, 13, -20, 11, -9, 18, -14, 10, -18, 12][j % 10];
        let ary = (reduce ? 0 : -travel * (narrow ? 46 : 58)) + lerp(narrow ? 0 : -6, narrow ? 0 : yawRest, side);
        let arx = lerp(-7, lean, side);
        arz = lerp(2, roll, side);
        const reach = narrow ? 0.55 : 2.05;
        const gone = narrow ? 1.05 : 2.6;
        let aop = ak > reach ? clamp(1 - (ak - reach) / (gone - reach), 0, 1) : 1;
        if (ak > gone) aop = 0;
        if (shelfT < 1 && ak > 0.35) {
          const slide = 1 - shelfT;
          ax += Math.sign(k || 1) * slide * slotPx * 0.9;
          ay += slide * 36;
          aop *= shelfT;
        }

        const card = cardRefs.current[j];
        const pr = j === active ? pkActive : null;
        let bx = ax;
        let by = ay;
        let bh = ah;
        const settle = reduce ? 0 : Math.sin(clamp(pScroll / 0.16, 0, 1) * Math.PI * 2) * Math.exp(-pScroll * 18);
        let brz = reduce ? 0 : Math.sin(pScroll * Math.PI * 3) * 5 + settle * 7;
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
            // Keep the zoom within the bag's reserved space, clear of the headings.
            bh *= 1 + ingredientZoom * 0.1;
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
          ch = Math.min(pr.height, pr.width / ASPECT);
          const tx = Number(card?.dataset.tx ?? 0);
          const ty = Number(card?.dataset.ty ?? 0);
          cry = Math.round(bry / 360) * 360 + tx * 12;
          crx = -ty * 12;
        }

        const e1 = reduce ? easeIO(p1) : p1 * p1 * (3 - 2 * p1);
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
          if (!reduce) {
            const entryArc = Math.sin(p1 * Math.PI);
            x += entryArc * (narrow ? 18 : 48);
            y += (-entryArc * vh * 0.12 + settle * 16 * e1) * (1 - e3);
          }
          rz = lerp(lerp(arz, brz, e1), crz, e3);
          ry = lerp(lerp(ary, bry, e1), cry, e3);
          rx = lerp(lerp(arx, brx, e1), crx, e3);
          if (!reduce) rz += Math.sin(p1 * Math.PI) * 16;
          op = 1;
          if (poke && poke.index === j) {
            const pt = clamp((now - poke.start) / 500, 0, 1);
            const sx = pt < 0.3 ? lerp(1, 1.06, pt / 0.3) : pt < 0.6 ? lerp(1.06, 0.97, (pt - 0.3) / 0.3) : lerp(0.97, 1, (pt - 0.6) / 0.4);
            const sy = pt < 0.3 ? lerp(1, 0.93, pt / 0.3) : pt < 0.6 ? lerp(0.93, 1.04, (pt - 0.3) / 0.3) : lerp(1.04, 1, (pt - 0.6) / 0.4);
            h *= sy;
            el.style.width = `${h * ASPECT * sx}px`;
            if (pt >= 1) poke = null;
          }
          if (p3 > 0.02 && !docked) card?.classList.add("live");
          else card?.classList.remove("live");
        } else {
          op = aop * fadeOthers;
          card?.classList.remove("live");
        }

        const layer = j === active ? 12 : 8 + Math.round((1.5 - ak) * 2);
        // Once docked, the card owns the visual and hit target. Never place a
        // second floating bag over a card while the horizontal rail is moving.
        if (docked) {
          op = 0;
          card?.classList.remove("live");
        }

        el.dataset.bagPri = Math.abs(wrapK(j - pos)).toFixed(3);

        const rawW = j === active && poke && !docked ? Number.parseFloat(el.style.width) || h * ASPECT : h * ASPECT;
        const rw = j === active ? rawW : Math.round(rawW);
        const rh = j === active ? h : Math.round(h);
        const tx = j === active ? x - rw / 2 : Math.round(x - rw / 2);
        const ty = j === active ? y - rh / 2 : Math.round(y - rh / 2);
        el.style.width = `${rw}px`;
        el.style.height = `${rh}px`;
        el.style.opacity = op < 0.01 ? "0" : op.toFixed(3);
        el.style.transform = `perspective(1400px) translate3d(${tx}px, ${ty}px, 0)`;
        el.style.zIndex = String(layer);
        const interactive = op > 0.45 && dropT === 0 && !docked;
        el.style.pointerEvents = interactive ? "auto" : "none";
        el.tabIndex = interactive ? 0 : -1;
        el.style.cursor = interactive ? "pointer" : "default";
        const model = FLAVORS[j].model;
        inner.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`;
        if (model) {
          el.dataset.rx = rx.toFixed(2);
          el.dataset.ry = ry.toFixed(2);
          el.dataset.rz = rz.toFixed(2);
          el.dataset.bagOpacity = op < 0.03 ? "0" : op.toFixed(3);
          const list = stills.get(FLAVORS[j].id);
          if (list) for (const still of list) {
            still.dataset.bagOpacity = "1";
            still.dataset.rx = (-(Number(card?.dataset.ty ?? 0) * 8)).toFixed(2);
            still.dataset.ry = (Number(card?.dataset.tx ?? 0) * 8).toFixed(2);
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
        const flavorId = FLAVORS[active].id;
        const pumpkin = flavorId === "pumpkin";
        const alpine = flavorId === "alpine";
        const src = pumpkin
          ? `/bags/bits/pumpkin-${i % 4}.png`
          : alpine
            ? `/bags/bits/alpine-${i % 4}.webp?v=shell`
            : piece.src;
        if (bit.dataset.bit !== src) {
          bit.dataset.bit = src;
          bit.style.backgroundImage = `url(${src})`;
        }
        const delay = piece.phase * (pumpkin ? 0.1 : 0.16);
        const life = clamp((seedT - delay) / (0.9 - delay), 0, 1);
        if (life <= 0) {
          bit.style.opacity = "0";
          return;
        }
        const travel = 1 - (1 - life) ** (pumpkin ? 1.6 : 2);
        const R = narrow ? Math.min(vw, vh) * 0.4 : Math.hypot(vw, vh) * 0.34;
        const radius = (0.07 + travel * 0.9) * R * (pumpkin ? 0.92 + (i % 4) * 0.04 : 1);
        const flutter = pumpkin ? Math.sin(life * 10 + piece.ang * 3) * 22 * life : 0;
        const x = origin.x + Math.cos(piece.ang) * radius * (narrow ? 0.9 : 1) + Math.cos(piece.ang + Math.PI / 2) * flutter;
        const y = origin.y + Math.sin(piece.ang) * radius * (pumpkin ? 0.62 : 0.7) + life * life * R * (pumpkin ? 0.42 : 0.22);
        const env = Math.sin(Math.PI * clamp(seedT, 0, 1)) ** 0.85;
        const sc = (narrow ? 0.52 : 0.82) * (0.42 + 0.8 * travel) * (piece.size / 88);
        const tumble = pumpkin ? Math.cos(life * Math.PI * (2.4 + (i % 3) * 0.7) + i) : 0.65 + Math.abs(Math.cos(life * Math.PI * 2 + i)) * 0.35;
        const flip = pumpkin ? Math.max(0.14, Math.abs(tumble)) : tumble;
        const box = pumpkin ? Math.round(piece.size * 1.2) : alpine ? Math.round(piece.size * 1.45) : piece.size;
        bit.style.width = `${box}px`;
        bit.style.height = `${box}px`;
        bit.style.opacity = String(env * clamp(life * 4.5, 0, 1));
        bit.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) rotate(${piece.spin * travel * (pumpkin ? 1.35 : 1)}deg) scale(${sc * flip}, ${sc})`;
      });

      const heroOn = hr.bottom > 0 && hr.top < vh;
      const flipSettled = Math.abs(flip.cur - flipGoal) < 0.35;
      const moving = Boolean(anim || shelfAnim || reveal || dragging || poke) || !flipSettled;
      if (moving || heroOn || scrolled) {
        scrolled = false;
        raf = requestAnimationFrame(loop);
      } else {
        running = false;
      }
    };
    raf = requestAnimationFrame(loop);
    const onWake = () => {
      scrolled = true;
      if (running) return;
      settledAt = performance.now();
      running = true;
      raf = requestAnimationFrame(loop);
    };
    window.addEventListener("scroll", onWake, { passive: true });
    window.addEventListener("resize", onWake);
    window.addEventListener("pointerdown", onWake);
    window.addEventListener("keydown", onWake);
    document.addEventListener("visibilitychange", onWake);
    rail?.addEventListener("pointermove", onWake, { passive: true });
    rail?.addEventListener("pointerleave", onWake, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onWake);
      window.removeEventListener("resize", onWake);
      window.removeEventListener("pointerdown", onWake);
      window.removeEventListener("keydown", onWake);
      document.removeEventListener("visibilitychange", onWake);
      rail?.removeEventListener("pointermove", onWake);
      rail?.removeEventListener("pointerleave", onWake);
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
      rail?.removeEventListener("pointerdown", claimRail);
      rail?.removeEventListener("scroll", onCardsScroll);
      document.body.classList.remove("dragging");
    };
  }, []);

  useEffect(() => {
    const urls = FLAVORS.flatMap((flavor) => (flavor.model ? [flavor.model] : []));
    if (!urls.length) return;
    const near = [0, 1, -1, 2, -2].map((delta) => urls[(shown + delta + urls.length) % urls.length]);
    let cancel = false;
    import("./bags3d").then(({ ensureBagStage, tickBags }) => {
      if (cancel) return;
      bagTick = tickBags;
      void ensureBagStage(near).then(() => {
        const rest = urls.filter((url) => !near.includes(url));
        void ensureBagStage(rest);
      });
    });
    return () => {
      cancel = true;
    };
  }, [shown]);

  useEffect(() => {
    const extras = FLAVORS.flatMap((flavor, index) => {
      const model = bagSizes(flavor.id)?.[oz[index]]?.model;
      return model ? [model] : [];
    });
    if (!extras.length) return;
    void import("./bags3d").then(({ ensureBagStage }) => ensureBagStage(extras));
  }, [oz]);

  useEffect(() => {
    const cap = window.setTimeout(() => setModelReady(true), 4500);
    const first = FLAVORS[START].model ?? FLAVORS.find((flavor) => flavor.model)?.model;
    if (!first) setModelReady(true);
    else {
      import("./bags3d").then(({ ensureBagStage }) => {
        Promise.resolve(ensureBagStage([first])).then(
          () => requestAnimationFrame(() => setModelReady(true)),
          () => setModelReady(true),
        );
      });
    }
    return () => window.clearTimeout(cap);
  }, []);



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
    if (f.soon) return;
    const pack = f.packs[pick[index]] ?? f.packs[0];
    const size = bagSizes(f.id)?.[oz[index]] ?? bagSizes(f.id)?.[0] ?? null;
    const key = variantKey(f.id, sizeToken(size), pack.count);
    const price = variantPrice(catalog, key);
    if (price === null || !catalog[key]?.availableForSale) return;
    const from = pkRefs.current[index];
    if (from) fly(from, bagPoster(f));
    addLine({
      key,
      name: f.name,
      detail: `${pack.count === 1 ? "1 bag" : `${pack.count} bags`}${size ? ` · ${size.label}` : ""}`,
      price,
      img: bagPoster(f),
      group: track.profile?.group,
      signals: track.profile ? JSON.stringify(track.profile.signals) : undefined,
    });
    noteAdd(pack.count);
  }

  return (
    <div className="page" ref={pageRef}>
      {boot ? (
        <SiteLoader
          ready={modelReady}
          onDone={() => {
            try {
              localStorage.setItem("mm-entered", "1");
              document.documentElement.classList.add("mm-seen");
            } catch {
              /* storage blocked */
            }
            setBoot(false);
          }}
        />
      ) : null}
      <header className="nav" data-tone={tone}>
        <a className="brand" href="#main">
          <img className="logo" src="/logo.webp" alt="Mr. Martin" />
        </a>
        <button type="button" className="menu-btn" aria-expanded={menu} onClick={() => setMenu((v) => !v)}>
          Menu
        </button>
        <DesktopLinks homeHref="#main" homeOn={nav === "flavors" || nav === "inside" || nav === "shop"} />
        <div className="nav-right">
          <a className="store-link" href="/shop">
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
          <p className="kicker">{flavor.line}</p>
          <h1 className="hero-name">
            <a href={flavor.soon ? `#${flavor.id}` : `/product/${flavor.id}`}>
              <span>{flavor.name}</span>
            </a>
          </h1>
        </div>
      </section>

      <div className="arc" ref={arcRef} />
      <div className="hero-controls" ref={controlsRef}>
        <button className="prev" aria-label="Previous flavour" onClick={() => goToRef.current(shown - 1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M19 12H7" />
            <path d="M11 6l-6 6 6 6" />
          </svg>
        </button>
        <button className="next" aria-label="Next flavour" onClick={() => goToRef.current(shown + 1)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M5 12h12" />
            <path d="M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>

      {FLAVORS.map((f, i) => (
        <a className="bag" href={f.soon ? `#${f.id}` : `/product/${f.id}`} key={f.id} data-bag-view={f.model} ref={(n) => { bagRefs.current[i] = n; }}>
          <div className="bag-inner" ref={(n) => { innerRefs.current[i] = n; }} />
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
        <div className="fact-board" ref={markRef} role="list" aria-label={`${flavor.name} attributes`}>
          {(BAG_CALLS[flavor.id] ?? BAG_CALLS["dill-pickle"]).map((call, index) => (
            <div
              key={call.title}
              className={`call attribute attribute-${index}`}
              role="listitem"
              data-on="false"
            >
              <svg className="attribute-icon" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                {index === 0 ? <><path d="M23 4C10 5 4 13 8 23c10 4 18-2 15-19Z" /><path d="m10 22 10-14" /></> :
                  index === 1 ? <><circle cx="16" cy="16" r="6" /><path d="M16 2v4m0 20v4M2 16h4m20 0h4M6 6l3 3m14 14 3 3M6 26l3-3M23 9l3-3" /></> :
                  index === 2 ? <><path d="M25 5C11 3 4 11 8 22c11 4 19-3 17-17Z" /><path d="M5 28 21 12m-8 8v-7m0 7h7" /></> :
                  <><circle cx="16" cy="16" r="12" /><path d="m10 16 4 4 8-9" /></>}
              </svg>
              <div className="attribute-copy"><b>{call.title}</b><span>{call.body}</span></div>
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
        data-tone={flavor.tone}
        style={{
          background: FLAVORS[shown].tone === "ink" ? FLAVORS[shown].ink : FLAVORS[shown].paper,
          color: FLAVORS[shown].tone === "ink" ? FLAVORS[shown].paper : FLAVORS[shown].ink,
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
            const size = sizes?.[oz[i]] ?? sizes?.[0] ?? null;
            const model = size?.model ?? f.model;
            const key = variantKey(f.id, sizeToken(size), pack.count);
            const price = variantPrice(catalog, key);
            return (
              <article
                key={f.id}
                id={f.id}
                className="card"
                data-tone={f.tone}
                data-paper="true"
                ref={(n) => { cardRefs.current[i] = n; }}
                style={{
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
                  if (img && img.dataset.model !== "on") img.style.transform = `rotateX(${(-y * 8).toFixed(2)}deg) rotateY(${(x * 8).toFixed(2)}deg)`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.dataset.tx = "0";
                  e.currentTarget.dataset.ty = "0";
                  const img = e.currentTarget.querySelector<HTMLImageElement>(".pk img");
                  if (img) img.style.transform = "";
                }}
              >
                <h3>
                  {f.soon ? f.name : <a href={`/product/${f.id}`}>{f.name}</a>}
                  <span>{f.line}</span>
                </h3>
                <div className="pk">
                  <a href={f.soon ? `#${f.id}` : `/product/${f.id}`} ref={(n) => { pkRefs.current[i] = n; }}>
                    <img src={bagPoster(f)} alt="" data-bag-view={model} data-bag-still={f.id} data-card-render="on" />
                  </a>
                </div>
                {f.soon ? (
                  <SoonNote id={`home-${f.id}`} name={f.name} />
                ) : (
                  <>
                
                {sizes && sizes.length > 1 ? (
                  <div className="oz" role="group" aria-label={`${f.name} bag size`}>
                    {sizes.map((item, sizeIndex) => (
                      <button
                        key={item.label}
                        type="button"
                        data-on={oz[i] === sizeIndex}
                        aria-pressed={oz[i] === sizeIndex}
                        onClick={() => setOz((prev) => prev.map((v, idx) => (idx === i ? sizeIndex : v)))}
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
                    {displayPrice(price)}
                    <small>
                      {pack.label}
                      {size ? ` · ${size.label} / ${size.grams}` : ""}
                      {!catalog[key]?.availableForSale ? (status === "loading" ? " · Loading…" : " · Unavailable") : pack.best ? " · Best value" : ""}
                    </small>
                  </div>
                  <button className="add" aria-label={`Add ${pack.count === 1 ? "1 bag" : `${pack.count} bags`} of ${f.name}`} disabled={!catalog[key]?.availableForSale} title={status === "loading" ? "Loading price" : "Availability from Shopify"} onClick={() => addBag(i)}>
                    +
                  </button>
                </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      </section>

      <section className="reviews" id="reviews" aria-labelledby="reviews-title">
        <div className="reviews-head">
          <p className="reviews-pill">Testimonials</p>
          <h2 id="reviews-title">Don't take our word.<br />Take theirs.</h2>
        </div>
        <div className="review-marquee">
          {[0, 1].map((row) => {
            const items = SHELF_REVIEWS.filter((_, index) => index % 2 === row);
            const track = [...items, ...items];
            return (
              <div className={row === 1 ? "review-row review-row-offset" : "review-row"} key={row}>
                <div className="review-track">
                  {track.map((review, index) => (
                    <figure className="review-card" key={`${row}-${review.quote}-${index}`} data-clone={index >= items.length ? "true" : undefined}>
                      <figcaption className="review-verified">
                        <svg viewBox="0 0 22 22" aria-hidden="true">
                          <circle cx="11" cy="11" r="11" />
                          <path d="M6.2 11.4 9.4 14.6 15.8 7.7" />
                        </svg>
                        Verified customer
                      </figcaption>
                      <blockquote>
                        <p className={review.quote.length < 48 ? "is-short" : undefined}>{review.quote}</p>
                      </blockquote>
                    </figure>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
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

      {open ? <CartDrawer lines={lines} setLines={setLines} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
