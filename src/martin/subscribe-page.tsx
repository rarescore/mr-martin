import { useState, type FormEvent } from "react";
import { FLAVORS, MYSTERY_PRICE, money } from "./data";
import { CartIcon, SiteMenu } from "./menu";
import { saveStanding } from "./standing";
import "@/site/site.css";
import "./page.css";

const SHOWN = ["salted", "chili-lime", "salted-jumbo", "pumpkin", "alpine", "dill-pickle"];

export function SubscribePage() {
  const [menu, setMenu] = useState(false);
  const [email, setEmail] = useState("");
  const [held, setHeld] = useState("");

  function begin(event: FormEvent) {
    event.preventDefault();
    if (!email.includes("@")) return;
    saveStanding({
      email,
      flavorId: "mystery",
      flavor: "Mystery pack",
      pack: "Three bags, once a month",
      cadence: "month",
      price: MYSTERY_PRICE,
    });
    setHeld(email);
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
          <a href="/shop">Shop</a>
          <a href="/subscribe" data-on="true">
            Subscribe
          </a>
          <a href="/#range">Bundle</a>
          <a href="/about">About</a>
          <a href="/contact">Contact us</a>
        </nav>
        <div className="nav-right">
          <a className="cart-btn" href="/shop" aria-label="Shopping cart">
            <CartIcon />
          </a>
        </div>
      </header>
      {menu ? <SiteMenu onClose={() => setMenu(false)} /> : null}

      <section className="stand">
        <div className="stand-copy">
          <p className="product-kicker">Once a month</p>
          <h1>The mystery pack.</h1>
          <p>Three bags, on the same day each month. We choose the flavors. You don’t. Full price. No percent off, no free bag, no weekly plan.</p>
        </div>

        <ul className="offer">
          <li>
            <b>Three bags</b>
            <span>A mix from the shelf. Plain, jumbo, or a flavor.</span>
          </li>
          <li>
            <b>{money(MYSTERY_PRICE)}</b>
            <span>The same as buying them one at a time.</span>
          </li>
          <li>
            <b>You can stop</b>
            <span>Write before it ships and that month doesn’t go out.</span>
          </li>
        </ul>

        {held ? (
          <div className="stand-held">
            <p className="product-kicker">Noted</p>
            <h2>Mystery pack. Each month.</h2>
            <p>
              Three bags, {money(MYSTERY_PRICE)}, once a month. We’ll write to {held} before the first box leaves.
            </p>
            <a href="/shop">Back to the shop</a>
          </div>
        ) : (
          <form className="stand-form" onSubmit={begin}>
            <p className="stand-label">What might be in it</p>
            <div className="stand-bags">
              {SHOWN.map((id) => {
                const item = FLAVORS.find((flavor) => flavor.id === id)!;
                return (
                  <div key={id} className="mystery-bag">
                    <img src={item.front} alt="" />
                    <span>{item.name}</span>
                  </div>
                );
              })}
            </div>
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
            <p className="product-price">
              {money(MYSTERY_PRICE)}
              <small>Each month · three bags · we choose</small>
            </p>
            <button className="buy-now" type="submit">
              Start the month
            </button>
            <p className="stand-fine">Not a discount. A standing order for a box you don’t pick.</p>
          </form>
        )}
      </section>
    </div>
  );
}
