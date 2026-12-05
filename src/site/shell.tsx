import { useState, type ReactNode } from "react";
import { CartIcon, SiteMenu } from "@/martin/menu";
import { SiteFooter } from "./footer";
import "../martin/page.css";
import "./site.css";

export function PageShell({
  kicker,
  title,
  lede,
  children,
  ink,
  plain,
}: {
  kicker?: string;
  title?: string;
  lede?: string;
  children: ReactNode;
  ink?: boolean;
  plain?: boolean;
}) {
  const [menu, setMenu] = useState(false);
  return (
    <div className={ink ? "site site-ink" : "site"}>
      <header className="site-nav">
        <a className="brand" href="/">
          <img className="logo" src="/logo.webp" alt="Mr. Martin" />
        </a>
        <button type="button" className="menu-btn" aria-expanded={menu} onClick={() => setMenu(true)}>
          Menu
        </button>
        <nav className="site-links" aria-label="Pages">
          <a href="/">Home</a>
          <a href="/journal">Articles</a>
          <a href="/shop">Shop</a>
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
      <main className={ink ? "site-main site-main-ink" : plain ? "site-main site-main-plain" : "site-main"} id="main">
        {ink || plain ? null : kicker ? <p className="site-kicker">{kicker}</p> : null}
        {ink || plain ? null : title ? <h1>{title}</h1> : null}
        {ink || plain ? null : lede ? <p className="site-lede">{lede}</p> : null}
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}

export function DocBody({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="doc">
      {paragraphs.map((paragraph, index) => {
        const heading = paragraph.length < 92 && !/[.!?]$/.test(paragraph);
        return heading ? <h2 key={index}>{paragraph}</h2> : <p key={index}>{paragraph}</p>;
      })}
    </div>
  );
}
