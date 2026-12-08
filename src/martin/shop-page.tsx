import { useEffect, useState } from "react";
import { FLAVORS, bagPoster, bagSizes, sizeToken } from "./data";
import { CartIcon, SiteMenu, DesktopLinks } from "./menu";
import { withLine } from "./cart";
import { CartDrawer, useCart } from "./cart-ui";
import { useCatalog, displayPrice, variantPrice } from "./catalog";
import { variantKey } from "./shopify";
import { noteAdd, useTrack } from "./track-ui";
import { SoonNote } from "./soon";
import { SiteFooter } from "@/site/footer";

export function ShopPage() {
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [pick, setPick] = useState(() => FLAVORS.map(() => 0));
  const [oz, setOz] = useState(() => FLAVORS.map(() => 0));
  const [lines, setLines] = useCart();
  const track = useTrack();
  const { catalog, status } = useCatalog();

  const count = lines.reduce((sum, line) => sum + line.qty, 0);

  useEffect(() => {
    let stop = false;
    let raf = 0;
    void import("./bags3d").then(({ ensureBagStage, tickBags }) => {
      if (stop) return;
      const loop = () => {
        tickBags();
        if (!stop) raf = requestAnimationFrame(loop);
      };
      raf = requestAnimationFrame(loop);
      const imgs = [...document.querySelectorAll<HTMLImageElement>("img[data-card-render]")];
      const urls = [...new Set(imgs.map((img) => img.dataset.bagView).filter((url): url is string => Boolean(url)))];
      const visible = urls.filter((url) => {
        const img = imgs.find((item) => item.dataset.bagView === url);
        if (!img) return false;
        const rect = img.getBoundingClientRect();
        return rect.bottom > -80 && rect.top < window.innerHeight + 280;
      });
      const first = visible.length ? visible : urls.slice(0, 4);
      void ensureBagStage(first).then(() => {
        if (!stop) void ensureBagStage(urls);
      });
    });
    return () => {
      stop = true;
      cancelAnimationFrame(raf);
    };
  }, [oz]);

  function addBag(index: number) {
    const flavor = FLAVORS[index];
    if (flavor.soon) return;
    const pack = flavor.packs[pick[index]] ?? flavor.packs[0];
    const size = bagSizes(flavor.id)?.[oz[index]] ?? bagSizes(flavor.id)?.[0] ?? null;
    const key = variantKey(flavor.id, sizeToken(size), pack.count);
    const price = variantPrice(catalog, key);
    if (price === null || !catalog[key]?.availableForSale) return;
    setLines((prev) =>
      withLine(prev, {
        key,
        name: flavor.name,
        detail: `${pack.count === 1 ? "1 bag" : `${pack.count} bags`}${size ? ` · ${size.label}` : ""}`,
        price,
        img: bagPoster(flavor),
        group: track.profile?.group,
        signals: track.profile ? JSON.stringify(track.profile.signals) : undefined,
      }),
    );
    noteAdd(pack.count);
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
        <DesktopLinks active="/shop" />
        <div className="nav-right">
          <button className="cart-btn" onClick={() => setOpen(true)} aria-label="Shopping cart">
            <CartIcon />
            {count > 0 ? <span className="badge">{count}</span> : null}
          </button>
        </div>
      </header>
      {menu ? <SiteMenu onClose={() => setMenu(false)} /> : null}

      <section className="shop" id="main">
        <div className="shop-head shop-all">
          <h2>Shop all</h2>
        </div>
        <div className="cards">
          {FLAVORS.map((flavor, index) => {
            const pack = flavor.packs[pick[index]] ?? flavor.packs[0];
            const sizes = bagSizes(flavor.id);
            const size = sizes?.[oz[index]] ?? sizes?.[0] ?? null;
            const model = size?.model ?? flavor.model;
            const key = variantKey(flavor.id, sizeToken(size), pack.count);
            const price = variantPrice(catalog, key);
            return (
              <article
                key={flavor.id}
                id={flavor.id}
                className="card"
                data-tone={flavor.tone}
                data-paper="true"
                style={{
                  background: flavor.tone === "ink" ? flavor.ink : flavor.paper,
                  color: flavor.tone === "ink" ? flavor.paper : flavor.ink,
                  ["--accent" as string]: flavor.accent,
                  ["--card-ink" as string]: flavor.ink,
                  ["--card-paper" as string]: flavor.paper,
                }}
              >
                <h3>
                  {flavor.soon ? flavor.name : <a href={`/product/${flavor.id}`}>{flavor.name}</a>}
                </h3>
                <p className="sub">{flavor.line}</p>
                <div className="pk">
                  <a href={flavor.soon ? `#${flavor.id}` : `/product/${flavor.id}`}>
                    <img src={bagPoster(flavor)} alt="" data-bag-view={model} data-bag-still={flavor.id} data-card-render="on" />
                  </a>
                </div>
                {flavor.soon ? (
                  <SoonNote id={`shop-${flavor.id}`} name={flavor.name} />
                ) : (
                  <>
                
                {sizes && sizes.length > 1 ? (
                  <div className="oz" role="group" aria-label={`${flavor.name} bag size`}>
                    {sizes.map((item, sizeIndex) => (
                      <button
                        key={item.label}
                        type="button"
                        data-on={oz[index] === sizeIndex}
                        aria-pressed={oz[index] === sizeIndex}
                        onClick={() => setOz((prev) => prev.map((v, i) => (i === index ? sizeIndex : v)))}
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
                    {displayPrice(price)}
                    <small>
                      {pack.label}
                      {!catalog[key]?.availableForSale ? (status === "loading" ? " · Loading…" : " · Unavailable") : ""}
                      {size ? ` · ${size.label} / ${size.grams}` : pack.count === 1 ? "" : ` · ${displayPrice(price === null ? null : price / pack.count)} each`}
                    </small>
                  </div>
                  <button className="add" aria-label={`Add ${pack.count === 1 ? "1 bag" : `${pack.count} bags`} of ${flavor.name}`} disabled={!catalog[key]?.availableForSale} title={status === "loading" ? "Loading price" : "Availability from Shopify"} onClick={() => addBag(index)}>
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
      <SiteFooter />

      {open ? <CartDrawer lines={lines} setLines={setLines} onClose={() => setOpen(false)} /> : null}
    </div>
  );
}
