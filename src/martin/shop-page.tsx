import { useEffect, useRef, useState } from "react";
import { FLAVORS, bagSizes, money, sizedPrice } from "./data";
import { CartIcon, SiteMenu } from "./menu";
import { readCart, withLine, writeCart, type Line } from "./cart";
import { SiteFooter } from "@/site/footer";
import "@/site/site.css";
import "./page.css";

export function ShopPage() {
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(() => FLAVORS.map((f) => f.packs.length - 1));
  const [oz, setOz] = useState<number[]>(() => FLAVORS.map((f) => (f.id === "salted" ? 1 : 0)));
  const [lines, setLines] = useState<Line[]>([]);
  const hydrated = useRef(false);

  useEffect(() => {
    const urls = FLAVORS.flatMap((flavor) => (flavor.model ? [flavor.model] : []));
    import("./bags3d").then(({ ensureBagStage }) => ensureBagStage(urls));
  }, []);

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

  const count = lines.reduce((sum, line) => sum + line.qty, 0);

  function addBag(index: number) {
    const flavor = FLAVORS[index];
    const pack = flavor.packs[pick[index]] ?? flavor.packs[0];
    const size = bagSizes(flavor.id)?.[oz[index]] ?? null;
    const price = size ? sizedPrice(flavor.packs[0].price, pack.price, size.unit) : pack.price;
    setLines((prev) =>
      withLine(prev, {
        key: `${flavor.id}-${size?.label ?? "bag"}-${pack.count}`,
        name: flavor.name,
        detail: `${pack.count === 1 ? "1 bag" : `${pack.count} bags`}${size ? ` · ${size.label}` : ""}`,
        price,
        img: flavor.front,
      }),
    );
    setOpen(true);
  }

  return (
    <div className="page shop-page">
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
          <a href="/shop" data-on="true">
            Shop
          </a>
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

      <section className="shop" id="main">
        <div className="shop-head">
          <h2>
            ALL
            <br />
            THE BAGS
          </h2>
          <p>Every flavor. One bag, or a 3, a 6, or a 12.</p>
        </div>
        <div className="cards">
          {FLAVORS.map((flavor, index) => {
            const pack = flavor.packs[pick[index]] ?? flavor.packs[0];
            const sizes = bagSizes(flavor.id);
            const size = sizes?.[oz[index]] ?? null;
            const price = size ? sizedPrice(flavor.packs[0].price, pack.price, size.unit) : pack.price;
            return (
              <article key={flavor.id} className="card" data-tone={flavor.tone} style={{ background: flavor.paper, color: flavor.ink }}>
                <h3>
                  <a href={`/product/${flavor.id}`}>{flavor.name}</a>
                </h3>
                <p className="sub">{flavor.line}</p>
                <div className="pk">
                  <a href={`/product/${flavor.id}`}>
                    <img src={flavor.front} alt={`${flavor.name} bag`} data-bag-view={flavor.model} data-bag-still={flavor.id} />
                  </a>
                </div>
                {sizes ? (
                  <div className="oz" role="group" aria-label={`${flavor.name} bag size`}>
                    {sizes.map((item, si) => (
                      <button
                        key={item.label}
                        type="button"
                        data-on={oz[index] === si}
                        aria-label={`${item.label} bag of ${flavor.name}`}
                        onClick={() => setOz((prev) => prev.map((v, i) => (i === index ? si : v)))}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                ) : null}
                <div className="sizes" role="group" aria-label={`${flavor.name} pack size`}>
                  {flavor.packs[0]?.count === 1 ? (
                    <div className="size-one">
                      <button data-on={pick[index] === 0} aria-label={`1 bag of ${flavor.name}`} onClick={() => setPick((prev) => prev.map((v, i) => (i === index ? 0 : v)))}>
                        1
                      </button>
                    </div>
                  ) : null}
                  <div className="size-packs">
                    {flavor.packs.map((item, packIndex) =>
                      item.count === 1 ? null : (
                        <button
                          key={item.count}
                          data-on={pick[index] === packIndex}
                          aria-label={`${item.count} bags of ${flavor.name}`}
                          onClick={() => setPick((prev) => prev.map((v, i) => (i === index ? packIndex : v)))}
                        >
                          {item.count}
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
                      {size ? ` · ${size.label} / ${size.grams}` : pack.count === 1 ? "" : ` · ${money(price / pack.count)} each`}
                    </small>
                  </div>
                  <button className="add" aria-label={`Add ${pack.count === 1 ? "1 bag" : `${pack.count} bags`} of ${flavor.name}`} onClick={() => addBag(index)}>
                    +
                  </button>
                </div>
              </article>
            );
          })}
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
