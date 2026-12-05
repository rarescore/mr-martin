import { useEffect, useRef, useState } from "react";
import { FLAVORS, PRODUCT_COPY, bagSizes, money, sizedPrice, type Flavor } from "./data";
import { CartIcon, SiteMenu } from "./menu";
import { readCart, withLine, writeCart, type Line } from "./cart";
import { SiteFooter } from "@/site/footer";
import "@/site/site.css";
import "./page.css";

const STUDIO = new Set([
  "salted",
  "unsalted",
  "alpine",
  "salted-jumbo",
  "dill-pickle",
  "creamy-ranch",
  "chili-pineapple",
  "chili-lime",
  "alfredo-garlic",
  "pumpkin",
]);

function shots(flavor: Flavor) {
  if (STUDIO.has(flavor.id)) return [1, 2, 3, 4, 5].map((n) => `/products/${flavor.id}-${n}.webp`);
  return [flavor.front, flavor.back];
}

export function ProductPage({ id }: { id: string }) {
  const flavor = FLAVORS.find((item) => item.id === id);
  const copy = flavor ? PRODUCT_COPY[flavor.id] : undefined;
  const photos = flavor ? shots(flavor) : [];
  const best = flavor ? Math.max(0, flavor.packs.findIndex((item) => item.best)) : 0;
  const [shot, setShot] = useState(0);
  const [pick, setPick] = useState(best);
  const [oz, setOz] = useState(flavor?.id === "salted" ? 1 : 0);
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([]);
  const hydrated = useRef(false);

  useEffect(() => {
    setShot(0);
    setPick(flavor ? Math.max(0, flavor.packs.findIndex((item) => item.best)) : 0);
    setOz(flavor?.id === "salted" ? 1 : 0);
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
        <section className="product-missing" id="main">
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
  const count = lines.reduce((sum, line) => sum + line.qty, 0);
  const others = FLAVORS.filter((item) => item.id !== flavor.id);

  function buy() {
    setLines((prev) =>
      withLine(prev, {
        key: `${flavor!.id}-${size?.label ?? "bag"}-${pack.count}`,
        name: flavor!.name,
        detail: `${pack.label}${size ? ` · ${size.label}` : ""}`,
        price: packCost,
        img: flavor!.front,
      }),
    );
    setOpen(true);
  }

  return (
    <div
      className="page product-page"
      style={{
        background: flavor.paper,
        color: flavor.ink,
        ["--paper" as string]: flavor.paper,
        ["--ink" as string]: flavor.ink,
        ["--accent" as string]: flavor.accent,
      }}
    >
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

      <article className="product" id="main">
        <div className="product-gallery">
          <div className="product-thumbs">
            {photos.map((src, index) => (
              <button key={src} data-on={shot === index} onClick={() => setShot(index)}>
                <img src={src} alt={`${flavor.name}, photo ${index + 1}`} />
              </button>
            ))}
          </div>
          <div className="product-stage">
            <img src={photos[shot] ?? flavor.front} alt={`${flavor.name} bag`} />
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
          <p className="product-price">
            {money(packCost)}
            <small>
              {pack.count === 1 ? "One bag" : `${pack.count} bags · ${money(packCost / pack.count)} each`}
            </small>
          </p>
          <button className="buy-now" onClick={() => buy()}>
            Buy now
          </button>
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
          <p className="product-legal">Not medical advice. Sodium, ingredients, and any diet wording are the ones printed on the bag.</p>
        </div>
      </section>

      <section className="product-others">
        <h2>The other bags</h2>
        <div>
          {others.map((item) => (
            <a key={item.id} href={`/product/${item.id}`}>
              <img src={item.front} alt={`${item.name} bag`} />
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
                <img src={line.img} alt={`${line.name} bag`} />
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
