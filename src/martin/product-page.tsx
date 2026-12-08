import { useEffect, useState } from "react";
import { FLAVORS, PRODUCT_COPY, bagSizes, sizeToken } from "./data";
import { CartIcon, SiteMenu, DesktopLinks } from "./menu";
import { withLine } from "./cart";
import { CartDrawer, useCart } from "./cart-ui";
import { useCatalog, displayPrice, variantPrice } from "./catalog";
import { variantKey } from "./shopify";
import { noteAdd, useTrack } from "./track-ui";
import { SiteFooter } from "@/site/footer";
import { ProductView } from "./product-view";

function onAccent(hex: string) {
  const n = hex.replace("#", "");
  const r = parseInt(n.slice(0, 2), 16);
  const g = parseInt(n.slice(2, 4), 16);
  const b = parseInt(n.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 160 ? "#1A2147" : "#FFF7E7";
}

export function ProductPage({ id }: { id: string }) {
  const flavor = FLAVORS.find((item) => item.id === id);
  const copy = flavor ? PRODUCT_COPY[flavor.id] : undefined;
  const [pick, setPick] = useState(0);
  const [sizeIndex, setSizeIndex] = useState(-1);
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useCart();
  const track = useTrack();
  const { catalog, status, refresh } = useCatalog();

  useEffect(() => {
    setPick(0);
    setSizeIndex(-1);
  }, [flavor]);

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
  const size = sizes?.[Math.max(0, sizeIndex)] ?? sizes?.[0] ?? null;
  const key = variantKey(flavor.id, sizeToken(size), pack.count);
  const quoted = variantPrice(catalog, key);
  const weight = size?.label ?? ({ "alpine": "8.81 oz", "pumpkin": "7.05 oz", "salted-jumbo": "15.9 oz", "premium-jumbo": "15.9 oz", "premium-jumbo-106": "3.75 oz" } as Record<string, string>)[flavor.id];
  const available = catalog[key]?.availableForSale === true && quoted !== null;
  const purchaseLabel = available ? "Buy now" : status === "loading" ? "Loading…" : status === "error" ? "Retry price & availability" : catalog[key] ? "Sold out" : "Unavailable";
  const count = lines.reduce((sum, line) => sum + line.qty, 0);

  function buy() {
    if (quoted === null || !catalog[key]?.availableForSale) return;
    setLines((prev) =>
      withLine(prev, {
        key,
        name: flavor!.name,
        detail: `${pack.label}${size ? ` · ${size.label}` : ""}`,
        price: quoted,
        img: flavor!.front,
        group: track.profile?.group,
        signals: track.profile ? JSON.stringify(track.profile.signals) : undefined,
      }),
    );
    noteAdd(pack.count);
    setOpen(true);
  }

  return (
    <div
      className="page product-page"
      data-flav-tone={flavor.tone}
      data-fit={pack.count >= 6 || (Boolean(sizes && sizes.length > 1) && pack.count >= 3) ? "true" : "false"}
      style={{
        background: flavor.tone === "ink" ? flavor.ink : flavor.paper,
        color: flavor.tone === "ink" ? flavor.paper : flavor.ink,
        ["--paper" as string]: flavor.paper,
        ["--ink" as string]: flavor.ink,
        ["--accent" as string]: flavor.accent,
        ["--on-accent" as string]: onAccent(flavor.accent),
      }}
    >
      <header className="nav" data-tone={flavor.tone === "ink" ? "light" : "ink"}>
        <a className="brand" href="/">
          <img className="logo" src="/logo.webp" alt="Mr. Martin" />
        </a>
        <button type="button" className="menu-btn" aria-expanded={menu} onClick={() => setMenu(true)}>
          Menu
        </button>
        <DesktopLinks />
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
          <div className="product-stage">
            {(size?.model ?? flavor.model) ? (
              <ProductView url={size?.model ?? flavor.model!} count={pack.count} name={flavor.name} />
            ) : (
              <img src={flavor.front} alt={`${flavor.name} bag`} />
            )}
          </div>
        </div>

        <div className="product-buy">
          <p className="product-kicker">
            <a href="/shop">Shop</a>
            <span>{flavor.line}</span>
          </p>
          <h1>{flavor.name}</h1>
          <p className="product-sub">
            {flavor.line}
            {size ? ` · ${size.label}` : ""}<span className="desktop-weight">{!size && weight ? ` · ${weight}` : ""}</span>
          </p>
          <p className="product-story">{copy.story}</p>
          <ul className="product-notes">
            {copy.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>

          {sizes && sizes.length > 1 ? (
            <div className="size-pick">
              <p className="size-label">Bag size</p>
              <div className="oz" role="group" aria-label={`${flavor.name} bag size`}>
                {sizes.map((item, i) => (
                  <button
                    key={item.label}
                    type="button"
                    data-on={(sizeIndex < 0 ? 0 : sizeIndex) === i}
                    aria-pressed={(sizeIndex < 0 ? 0 : sizeIndex) === i}
                    onClick={() => setSizeIndex(i)}
                  >
                    <b>{item.label}</b>
                    <small>{item.grams}</small>
                  </button>
                ))}
              </div>
            </div>
          ) : null}
          <p className="pack-label">Choose your pack</p>
          <div className="pack-options" role="radiogroup" aria-label={`${flavor.name} options`}>
            {flavor.packs.map((item, index) => {
              const itemKey = variantKey(flavor.id, sizeToken(size), item.count);
              const cost = variantPrice(catalog, itemKey);
              const short = item.count === 1 ? "1 bag" : `${item.count} bags`;
              return (
              <button key={item.label} role="radio" aria-checked={pick === index} data-on={pick === index} onClick={() => setPick(index)}>
                <span>
                  <b>
                    <span className="pack-long">{item.label}</span>
                    <span className="pack-short">{short}</span>
                  </b>
                  {!catalog[itemKey]?.availableForSale ? <em>Unavailable</em> : item.best ? <em>Best value</em> : null}
                  <small>{size ? `${size.label} / ${size.grams}` : item.note}</small>
                </span>
                <span className="pack-price">
                  {displayPrice(cost)}
                  <small>{displayPrice(cost === null ? null : cost / item.count)} each</small>
                </span>
              </button>
              );
            })}
          </div>
          <p className="product-price">
            {displayPrice(quoted)}
            <small>
              {pack.count === 1 ? "One bag" : `${pack.count} bags · ${displayPrice(quoted === null ? null : quoted / pack.count)} each`}
            </small>
          </p>
          <button className="buy-now" disabled={!available && status !== "error"} onClick={() => { if (status === "error" && !available) void refresh(); else buy(); }}>
            {purchaseLabel}
          </button>
          <div className="product-folds">
            <details>
              <summary>Product details</summary>
              <p>{copy.more}</p>
              <ul className="fold-list">
                {copy.notes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </details>
            <details>
              <summary>Ingredients & nutrition</summary>
              <p>{copy.inBag}</p>
            </details>
          </div>
        </div>
      </article>

      <SiteFooter />

      {open ? <CartDrawer lines={lines} setLines={setLines} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
