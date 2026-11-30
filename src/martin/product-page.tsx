import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { FLAVORS, MYSTERY_PRICE, PRODUCT_COPY, bagSizes, money, sizedPrice } from "./data";
import { PRODUCT_SOCIAL, type VoiceNote } from "./product-social";
import { CartIcon, SiteMenu } from "./menu";
import { readCart, withLine, writeCart, type Line } from "./cart";
import { saveStanding, type Cadence } from "./standing";
import { SiteFooter } from "@/site/footer";
import "@/site/site.css";
import "./page.css";

function clock(seconds: number) {
  const s = Math.max(0, Math.round(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}

function VoiceCard({ note }: { note: VoiceNote }) {
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [progress, setProgress] = useState(0);
  const [open, setOpen] = useState(false);
  const bars = useMemo(() => Array.from({ length: 42 }, (_, i) => 28 + ((i * 37) % 72)), []);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const step = ((now - last) / 1000) * speed;
      last = now;
      setProgress((value) => {
        const next = value + step / note.seconds;
        if (next >= 1) {
          setPlaying(false);
          return 1;
        }
        return next;
      });
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, speed, note.seconds]);

  const elapsed = Math.min(note.seconds, progress * note.seconds);

  return (
    <article className="rounded-2xl border border-[#1A2147]/15 bg-white p-5 text-[#1A2147]">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-[#1A2147] text-sm text-[#FFF7E7]">
          {note.name.slice(0, 1)}
        </span>
        <div>
          <p className="font-medium">{note.name}</p>
          <p className="text-sm text-[#1A2147]/60">{note.place}</p>
        </div>
      </div>
      <p className="mt-4 text-lg leading-snug">“{note.quote}”</p>
      <div className="mt-4 flex items-center gap-3">
        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-full bg-[#1A2147] text-[#FFF7E7]"
          aria-label={playing ? "Pause voice note" : "Play voice note"}
          onClick={() => {
            if (progress >= 1) setProgress(0);
            setPlaying((value) => !value);
          }}
        >
          {playing ? "Ⅱ" : "▶"}
        </button>
        <div className="flex h-10 flex-1 items-end gap-[2px]" aria-hidden="true">
          {bars.map((height, index) => (
            <i
              key={index}
              className="block flex-1 rounded-full"
              style={{
                height: `${height}%`,
                background: index / bars.length <= progress ? "#1A2147" : "rgba(26,33,71,0.18)",
              }}
            />
          ))}
        </div>
        <button
          type="button"
          className="text-xs tracking-wide"
          onClick={() => setSpeed((value) => (value === 1 ? 1.5 : value === 1.5 ? 2 : 1))}
        >
          {speed}×
        </button>
      </div>
      <div className="mt-2 flex justify-between text-xs text-[#1A2147]/60">
        <span>{clock(elapsed)}</span>
        <span>{clock(note.seconds)}</span>
      </div>
      <button
        type="button"
        className="mt-3 text-sm underline decoration-[#1A2147]/30 underline-offset-4"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? "Hide transcript" : "Transcript"}
      </button>
      {open ? <p className="mt-3 text-sm leading-relaxed text-[#1A2147]/80">{note.transcript}</p> : null}
    </article>
  );
}

export function ProductPage({ id }: { id: string }) {
  const flavor = FLAVORS.find((item) => item.id === id);
  const copy = flavor ? PRODUCT_COPY[flavor.id] : undefined;
  const photos = useMemo(() => (flavor ? [1, 2, 3, 4, 5].map((n) => `/products/${flavor.id}-${n}.webp`) : []), [flavor]);
  const best = flavor ? Math.max(0, flavor.packs.findIndex((item) => item.best)) : 0;
  const [shot, setShot] = useState(0);
  const [pick, setPick] = useState(best);
  const [oz, setOz] = useState(flavor?.id === "salted" ? 1 : 0);
  const [cadence, setCadence] = useState<Cadence>("once");
  const [email, setEmail] = useState("");
  const [held, setHeld] = useState("");
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const hydrated = useRef(false);

  useEffect(() => {
    setShot(0);
    setPick(flavor ? Math.max(0, flavor.packs.findIndex((item) => item.best)) : 0);
    setOz(flavor?.id === "salted" ? 1 : 0);
    setCadence("once");
    setHeld("");
  }, [flavor]);

  useEffect(() => {
    if (!flavor?.model) return;
    const url = flavor.model;
    import("./bags3d").then(({ ensureBagStage }) => ensureBagStage([url]));
  }, [flavor]);

  useEffect(() => {
    setLines(readCart());
  }, []);

  useEffect(() => {
    if (!hydrated.current) {
      hydrated.current = true;
      return;
    }
    writeCart(lines);
  }, [lines]);

  if (!flavor || !copy) {
    return (
      <div className="page shop-page">
        <header className="nav" data-tone="ink">
          <a className="brand" href="/">
            <img className="logo" src="/logo.webp" alt="Mr. Martin" />
          </a>
        </header>
        <section className="product-missing">
          <h1>That bag isn't here.</h1>
          <a href="/shop">Back to the shop</a>
        </section>
      </div>
    );
  }

  const pack = flavor.packs[pick] ?? flavor.packs[0];
  const sizes = bagSizes(flavor.id);
  const size = sizes?.[oz] ?? null;
  const packCost = size ? sizedPrice(flavor.packs[0].price, pack.price, size.unit) : pack.price;
  const due = cadence === "once" ? packCost : MYSTERY_PRICE;
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const others = FLAVORS.filter((item) => item.id !== flavor.id);

  function buy(event?: FormEvent) {
    event?.preventDefault();
    if (cadence !== "once") {
      if (!email.includes("@")) return;
      saveStanding({
        email,
        flavorId: "mystery",
        flavor: "Mystery pack",
        pack: "Three bags, once a month",
        cadence: "month",
        price: due,
      });
      setHeld(email);
    }
    setLines((prev) =>
      withLine(prev, {
        key: `${flavor!.id}-${size?.label ?? "bag"}-${pack.count}-${cadence}`,
        name: flavor!.name,
        detail: cadence === "once" ? `${pack.label}${size ? ` · ${size.label}` : ""}` : "Mystery pack · three bags",
        price: due,
        img: flavor!.front,
      }),
    );
    setOpen(true);
  }

  return (
    <div className="page product-page">
      <header className="nav" data-tone="ink">
        <a className="brand" href="/">
          <img className="logo" src="/logo.webp" alt="Mr. Martin" />
        </a>
        <button type="button" className="menu-btn" aria-expanded={menu} onClick={() => setMenu(true)}>
          Menu
        </button>
        <nav className="links" aria-label="Page">
          <a href="/">Home</a>
          <a href="/journal">Articles</a>
          <a href="/shop">Shop</a>
          <a href="/subscribe">Subscribe</a>
          <a href="/#range">Bundle</a>
          <a href="/about">About</a>
          <a href="/contact">Contact us</a>
        </nav>
        <div className="nav-right">
          <button className="cart-btn" onClick={() => setOpen(true)} aria-label="Shopping cart">
            <CartIcon />
            {count > 0 ? <span className="badge">{count}</span> : null}
          </button>
        </div>
      </header>
      {menu ? <SiteMenu onClose={() => setMenu(false)} /> : null}

      <article className="product">
        <div className="product-gallery">
          <div className="product-thumbs">
            {photos.map((src, index) => (
              <button key={src} data-on={shot === index} onClick={() => setShot(index)} aria-label={`Photo ${index + 1}`}>
                <img src={src} alt="" />
              </button>
            ))}
          </div>
          <div className="product-stage">
            <img
              src={photos[shot] ?? flavor.front}
              alt={`${flavor.name} bag`}
              data-bag-view={shot === 0 ? flavor.model : undefined}
              data-bag-still={flavor.id}
            />
          </div>
        </div>

        <div className="product-buy">
          <p className="product-kicker">
            <a href="/shop">Shop</a>
            <span>{flavor.line}</span>
          </p>
          <h1>{flavor.name}</h1>
          <p className="product-story">{copy.story}</p>
          <ul className="product-notes">
            {copy.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
          {sizes ? (
            <div className="oz" role="group" aria-label={`${flavor.name} bag size`}>
              {sizes.map((item, index) => (
                <button key={item.label} type="button" data-on={oz === index} onClick={() => setOz(index)}>
                  {item.label}
                  <span> / {item.grams}</span>
                </button>
              ))}
            </div>
          ) : null}
          <div className="pack-options" role="radiogroup" aria-label={`${flavor.name} options`}>
            {flavor.packs.map((item, index) => {
              const cost = size ? sizedPrice(flavor.packs[0].price, item.price, size.unit) : item.price;
              return (
              <button key={item.label} role="radio" aria-checked={pick === index} data-on={pick === index} onClick={() => setPick(index)}>
                <span>
                  <b>{item.label}</b>
                  {item.best ? <em>Best value</em> : null}
                  <small>{size ? `${size.label} / ${size.grams}` : item.note}</small>
                </span>
                <span className="pack-price">
                  {money(cost)}
                  <small>{money(cost / item.count)} each</small>
                </span>
              </button>
              );
            })}
          </div>
          <div className="cadence cadence-large" role="radiogroup" aria-label="How often">
            <button type="button" data-on={cadence === "once"} onClick={() => setCadence("once")}>
              <b>Once</b>
              <small>This order</small>
            </button>
            <button type="button" data-on={cadence === "month"} onClick={() => setCadence("month")}>
              <b>Each month</b>
              <small>Mystery pack</small>
            </button>
          </div>
          <p className="cadence-line">
            {cadence === "once"
              ? "Ships when you buy it."
              : "Three bags a month. We choose them. Full price, no discount."}
          </p>
          <p className="product-price">
            {money(due)}
            <small>
              {cadence === "once"
                ? pack.count === 1
                  ? "One bag"
                  : `${pack.count} bags · ${money(pack.price / pack.count)} each`
                : "Each month · three bags"}
            </small>
          </p>
          {held ? (
            <p className="stand-note">
              Noted. Mystery pack, each month, {money(MYSTERY_PRICE)}. We’ll write to {held} before the first box leaves.
            </p>
          ) : cadence === "once" ? (
            <button className="buy-now" onClick={() => buy()}>
              Buy now
            </button>
          ) : (
            <form className="stand-inline" onSubmit={buy}>
              <label className="stand-email">
                <span>Email</span>
                <input
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
              <button className="buy-now" type="submit">
                Start the month
              </button>
            </form>
          )}
          <a className="product-bundle" href={`/subscribe?bag=${flavor.id}`}>
            Or open the standing order
          </a>
        </div>
      </article>

      <section className="product-detail">
        <div>
          <p className="product-kicker">The bag</p>
          <h2>What's inside</h2>
          <p>{copy.inBag}</p>
        </div>
        <div>
          <p className="product-kicker">The roast</p>
          <h2>How it's made</h2>
          <p>{copy.more}</p>
        </div>
      </section>

      <section className="mx-auto w-[min(1180px,calc(100%-48px))] pb-8">
        <div className="mx-auto max-w-xl text-center">
          <h2 className="font-[family-name:var(--font-display)] text-5xl leading-none tracking-tight">What people say</h2>
          <p className="mt-3 text-[#1A2147]/60">From people who buy {flavor.name}. Different bags, different notes.</p>
        </div>
        <div className="mt-10 columns-1 gap-4 md:columns-2 lg:columns-3">
          {PRODUCT_SOCIAL[flavor.id].reviews.map((review) => (
            <figure
              key={review.name}
              className={`mb-4 break-inside-avoid rounded-2xl p-5 ${review.dark ? "bg-[#1A2147] text-[#FFF7E7]" : "border border-[#1A2147]/15 bg-white text-[#1A2147]"}`}
            >
              <blockquote className="text-[15px] leading-relaxed">“{review.quote}”</blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <span className={`grid h-9 w-9 place-items-center rounded-full text-xs ${review.dark ? "bg-[#FFF7E7] text-[#1A2147]" : "bg-[#1A2147] text-[#FFF7E7]"}`}>
                  {review.name.slice(0, 1)}
                </span>
                <span>
                  <b className="block text-sm">{review.name}</b>
                  <span className="text-xs opacity-70">{review.place}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mx-auto grid w-[min(1180px,calc(100%-48px))] gap-4 pb-16 md:grid-cols-2">
        {PRODUCT_SOCIAL[flavor.id].voices.map((note) => (
          <VoiceCard key={note.name} note={note} />
        ))}
      </section>

      <section className="product-others">
        <h2>The other bags</h2>
        <div>
          {others.map((item) => (
            <a key={item.id} href={`/product/${item.id}`}>
              <img src={item.front} alt="" />
              <span>{item.name}</span>
            </a>
          ))}
        </div>
      </section>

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
            {lines.map((line) => (
              <div className="line" key={line.key}>
                <img src={line.img} alt="" />
                <p>
                  {line.name} × {line.qty}
                  <br />
                  <small>{line.detail}</small>
                </p>
                <strong>{money(line.price * line.qty)}</strong>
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
