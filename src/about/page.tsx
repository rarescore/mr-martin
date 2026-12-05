import { useEffect, useRef, useState, type FormEvent } from "react";
import { CartIcon, SiteMenu } from "@/martin/menu";
import { SiteFooter } from "@/site/footer";
import { FormConsent } from "@/site/consent";
import "../martin/page.css";
import "../site/site.css";
import "./page.css";

const STORY =
  "We believe good snacking should be for everyone. Made with non-GMO sunflower seeds, naturally rich in nutrients and full of flavor, Mr. Martin brings simplicity back to snacking. From road trips and game nights to family gatherings and everyday moments, there's a flavor for every taste and a reason to share.";

const DIFFS = [
  {
    n: "01",
    t: "Non-GMO",
    d: "We start with non-GMO sunflower seeds. Simple, recognizable ingredients are at the heart of what we make.",
  },
  {
    n: "02",
    t: "Plant-based nutrition",
    d: "Sunflower seeds naturally contain plant protein, fiber and unsaturated fats, making them a satisfying addition to everyday snacking.",
  },
  {
    n: "03",
    t: "Naturally nutritious",
    d: "Small in size, sunflower seeds naturally contain vitamin E, magnesium and other essential nutrients.",
  },
  {
    n: "04",
    t: "Something for every taste",
    d: "Salted, unsalted or full of flavor. Enjoy your favorite seeds your way, whether you're at home, at work or sharing with friends.",
  },
];

const IMPACT = [
  {
    n: "01",
    t: "It starts with a sunflower.",
    img: "/about/flower.webp",
    alt: "A ripe sunflower head in warm light",
    d: "At the center of every sunflower are hundreds of seeds, naturally containing plant protein, unsaturated fats and essential nutrients.",
  },
  {
    n: "02",
    t: "A world of flavor.",
    img: "/about/flavor.webp",
    alt: "Sunflower seeds with salt, dill, pickle, lime, and chili",
    d: "From the simplicity of classic roasted seeds to bold seasonings, our varieties offer something for different tastes and everyday cravings.",
  },
  {
    n: "03",
    t: "Good things are worth sharing.",
    img: "/about/share.webp",
    alt: "People sharing sunflower seeds at a table with Mr. Martin bags",
    d: "Around the table, on the road or watching your favorite game. Sunflower seeds have a way of making ordinary moments more enjoyable.",
  },
];

const TABS = [
  ["story", "Story"],
  ["differentiators", "Differentiators"],
  ["mission", "Mission"],
  ["field", "Field"],
  ["grow", "Grow"],
] as const;

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function sectionProgress(el: HTMLElement) {
  const total = el.offsetHeight - window.innerHeight;
  if (total <= 0) return 1;
  return clamp(-el.getBoundingClientRect().top / total, 0, 1);
}

function smoothScrollTo(el: HTMLElement) {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) {
    el.scrollIntoView();
    return;
  }
  const startY = window.scrollY;
  const targetY = startY + el.getBoundingClientRect().top;
  const t0 = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - t0) / 900);
    const e = t < 0.5 ? 4 * t * t * t : 1 - ((-2 * t + 2) ** 3) / 2;
    window.scrollTo(0, startY + (targetY - startY) * e);
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

export function AboutPage() {
  const [tone, setTone] = useState<"light" | "ink">("light");
  const [tab, setTab] = useState<(typeof TABS)[number][0] | "">("");
  const [menu, setMenu] = useState(false);
  const [narrow, setNarrow] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLParagraphElement>(null);
  const diffRef = useRef<HTMLElement>(null);
  const growRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const whiteRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const heroVid = useRef<HTMLVideoElement>(null);
  const diffRail = useRef<HTMLElement>(null);
  const diffItems = useRef<(HTMLElement | null)[]>([]);
  const closeMenu = () => setMenu(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 819px)");
    const apply = () => setNarrow(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  useEffect(() => {
    const video = heroVid.current;
    if (!video) return;
    const play = video.play();
    if (play) play.catch(() => undefined);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.classList.add("is-live");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let lastTone = "";
    let lastTab: (typeof TABS)[number][0] | "" = "";
    let lastDiff = -1;
    let seekAt = 0;

    const update = () => {
      frame = 0;
      let nextTone: "light" | "ink" = "ink";
      root.querySelectorAll<HTMLElement>("[data-nav]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= 36 && rect.bottom >= 36) {
          nextTone = el.dataset.nav === "light" ? "light" : "ink";
        }
      });

      const storyEl = document.getElementById("story");
      const storyP = storyRef.current;
      if (storyEl && storyP) {
        const p = reduce ? 1 : sectionProgress(storyEl);
        const spans = storyP.querySelectorAll("span");
        const count = Math.round(p * spans.length);
        spans.forEach((span, index) => {
          span.classList.toggle("on", index < count);
          span.classList.toggle("caret", index === count - 1 && p < 0.992);
        });
        const rule = storyEl.querySelector<HTMLElement>(".ab-rule i");
        if (rule) rule.style.transform = `scaleX(${clamp(p * 1.35, 0, 1)})`;
      }

      if (diffRef.current) {
        const p = reduce ? 1 : sectionProgress(diffRef.current);
        const index = Math.min(DIFFS.length - 1, Math.floor(p * DIFFS.length));
        if (index !== lastDiff) {
          lastDiff = index;
          diffItems.current.forEach((el, i) => el?.classList.toggle("on", i === index));
        }
        if (diffRail.current) diffRail.current.style.transform = `scaleY(${p})`;
      }

      root.querySelectorAll<HTMLElement>(".ab-goal, .ab-impact-row").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight * 0.88) el.classList.add("in");
      });

      if (growRef.current && whiteRef.current && copyRef.current) {
        const p = reduce ? 1 : sectionProgress(growRef.current);
        const open = reduce ? 1 : clamp(p / 0.84, 0, 1);
        const scaleX = 1 - open;
        whiteRef.current.style.transform = `scaleX(${scaleX})`;
        whiteRef.current.style.opacity = scaleX < 0.012 ? "0" : "1";
        const shade = growRef.current.querySelector<HTMLElement>(".ab-shot-shade");
        if (shade) shade.style.opacity = String(lerp(0.42, 0, open));
        const invert = scaleX < 0.08;
        copyRef.current.classList.toggle("is-invert", invert);
        copyRef.current.style.opacity = "1";
        copyRef.current.style.transform = "translate(-50%, -50%)";
        const rect = growRef.current.getBoundingClientRect();
        if (rect.top <= 36 && rect.bottom >= 36) nextTone = scaleX > 0.5 ? "ink" : "light";
        const vid = videoRef.current;
        if (vid && Number.isFinite(vid.duration) && vid.duration > 0) {
          const dropStart = 0.18;
          const dropEnd = 0.72;
          const fall = 0.4;
          let vt = 0;
          if (open <= dropStart) vt = 0;
          else if (open < dropEnd) vt = ((open - dropStart) / (dropEnd - dropStart)) * fall;
          else vt = fall + ((open - dropEnd) / (1 - dropEnd)) * 0.5;
          const target = Math.min(vid.duration - 0.05, vt * vid.duration);
          const nowMs = performance.now();
          if (nowMs - seekAt > 90 && Math.abs(vid.currentTime - target) > 0.045) {
            seekAt = nowMs;
            try {
              vid.currentTime = target;
            } catch {
              /* seeking can throw before metadata */
            }
          }
        }
      }

      if (nextTone !== lastTone) {
        lastTone = nextTone;
        setTone(nextTone);
      }

      const mid = window.innerHeight * 0.42;
      let current: (typeof TABS)[number][0] | "" = "";
      for (const [id] of TABS) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= mid && rect.bottom >= mid) current = id;
      }
      if (current !== lastTab) {
        lastTab = current;
        setTab(current);
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a real email.");
      return;
    }
    if (!data.get("consent")) {
      setError("Check the box so we can write you.");
      return;
    }
    setError("");
    setSent(true);
  }

  const tabIndex = Math.max(0, TABS.findIndex(([id]) => id === tab));

  return (
    <div className="page ab" ref={rootRef}>
      <header className="nav" data-tone={tone}>
        <a className="brand" href="/">
          <img className="logo" src="/logo.webp" alt="Mr. Martin" />
        </a>
        <button
          type="button"
          className="menu-btn"
          aria-expanded={menu}
          onClick={() => setMenu((open) => !open)}
        >
          Menu
        </button>
        <nav className="links" aria-label="Page">
          <a href="/">Home</a>
          <a href="/journal">Articles</a>
          <a href="/shop">Shop</a>
          <a href="/about" data-on="true">
            About
          </a>
          <a href="/contact">Contact us</a>
        </nav>
        <div className="nav-right">
          <a className="store-link" href="https://mrmartin.com/collections/non-gmo-sunflower-seeds">
            Store
          </a>
          <a className="cart-btn" href="/shop" aria-label="Shopping cart">
            <CartIcon />
          </a>
        </div>
      </header>
      {menu ? <SiteMenu onClose={closeMenu} /> : null}

      <section className="ab-hero" id="main" data-nav="light">
        <video
          ref={heroVid}
          autoPlay
          muted
          loop
          playsInline
          poster="/about/hero.jpg"
          src="/about/hero.mp4"
        />
        <div className="ab-shade" />
        <div className="ab-hero-copy">
          <p className="ab-kicker">Mr. Martin</p>
          <h1>Grown where the light stays late.</h1>
        </div>
      </section>

      <section className="ab-story" id="story" data-nav="ink">
        <div className="ab-sticky">
          <p className="ab-kicker">The short version</p>
          <div className="ab-rule" aria-hidden="true">
            <i />
          </div>
          <p className="sr-only">{STORY}</p>
          <p className="ab-story-text" ref={storyRef} aria-hidden="true">
            {STORY.split("").map((char, index) => (
              <span key={index}>{char}</span>
            ))}
          </p>
        </div>
      </section>

      <section className="ab-diff" id="differentiators" data-nav="ink" ref={diffRef}>
        <div className="ab-sticky">
          <div className="ab-diff-lead">
            <p className="ab-kicker">What makes us different</p>
            <h2>Simple seeds. Everyday flavor.</h2>
            <div className="ab-rail" aria-hidden="true">
              <i ref={diffRail} />
            </div>
          </div>
          <div className="ab-diff-stage">
            {DIFFS.map((item, index) => (
              <article
                key={item.n}
                className={index === 0 ? "ab-diff-item on" : "ab-diff-item"}
                ref={(node) => {
                  diffItems.current[index] = node;
                }}
              >
                <span className="num">{item.n}</span>
                <h3>{item.t}</h3>
                <p>{item.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="mission">
        <div className="ab-mission-hero" data-nav="light">
          <p className="ab-kicker">Our mission</p>
          <h2>To make naturally nutritious food enjoyable, accessible and worth sharing.</h2>
        </div>
      </section>

      <section id="field">
        <div className="ab-impact" data-nav="ink">
          <div className="ab-impact-intro">
            <p className="ab-kicker">Our impact</p>
            <h2>Grown by nature. Made to be enjoyed.</h2>
            <p>
              From a familiar flower comes a remarkably versatile snack. Naturally nutritious, full of flavor and enjoyed across generations.
            </p>
          </div>
          <div>
            {IMPACT.map((item) => (
              <article key={item.n} className="ab-impact-row">
                <span className="num">{item.n}</span>
                <h3>{item.t}</h3>
                <p>{item.d}</p>
                <img src={item.img} alt={item.alt} loading="lazy" decoding="async" />
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="ab-grow" id="grow" ref={growRef}>
        <div className="ab-grow-sticky">
          <video
            ref={videoRef}
            className="ab-shot"
            muted
            playsInline
            preload="auto"
            poster="/about/seeds-poster.jpg"
            src="/about/seeds.mp4"
          />
          <div className="ab-shot-shade" />
          <div className="ab-white" ref={whiteRef} />
          <div className="ab-grow-copy" ref={copyRef}>
            <p className="ab-kicker">Partner with Mr. Martin</p>
            <h2>
              Let's grow
              <br />
              together
            </h2>
            <p className="lede">
              Harvest notes, new roasts, and a word when a bag is worth opening early.
            </p>
            {sent ? (
              <p className="ab-thanks">You're on the list. We'll write when the next roast is bagged.</p>
            ) : (
              <form className="ab-form" onSubmit={onSubmit} noValidate>
                <label className="sr-only" htmlFor="about-email">
                  Email address
                </label>
                <input id="about-email" name="email" type="email" placeholder="Email address" autoComplete="email" />
                <button type="submit">Subscribe</button>
                <FormConsent id="about-consent">
                  Email me when a roast is worth opening. Only this email address.
                </FormConsent>
              </form>
            )}
            {error ? <p className="ab-form-error">{error}</p> : null}
          </div>
        </div>
      </section>

      <SiteFooter />

      {menu ? null : (
        <nav className="ab-tabs" aria-label="About sections">
          {narrow ? (
            <>
              <button
                type="button"
                aria-label="Previous section"
                onClick={() => smoothScrollToId(TABS[(tabIndex + TABS.length - 1) % TABS.length][0])}
              >
                ‹
              </button>
              <button type="button" className="ab-tab-label" onClick={() => smoothScrollToId(TABS[tabIndex][0])}>
                {TABS[tabIndex][1]}
              </button>
              <button
                type="button"
                aria-label="Next section"
                onClick={() => smoothScrollToId(TABS[(tabIndex + 1) % TABS.length][0])}
              >
                ›
              </button>
            </>
          ) : (
            TABS.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                data-on={tab === id ? "true" : "false"}
                aria-current={tab === id ? "true" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  smoothScrollToId(id);
                }}
              >
                {label}
              </a>
            ))
          )}
        </nav>
      )}
    </div>
  );
}

function smoothScrollToId(id: string) {
  const el = document.getElementById(id);
  if (el) smoothScrollTo(el);
}
