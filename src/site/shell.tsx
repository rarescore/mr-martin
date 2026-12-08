import { useState, type ReactNode } from "react";
import { CartIcon, SiteMenu, DesktopLinks } from "@/martin/menu";
import { CartDrawer, useCart } from "@/martin/cart-ui";
import { SiteFooter } from "./footer";

export function PageShell({
  kicker,
  title,
  lede,
  children,
  ink,
  plain,
  white,
  journal,
}: {
  kicker?: string;
  title?: string;
  lede?: string;
  children: ReactNode;
  ink?: boolean;
  plain?: boolean;
  white?: boolean;
  journal?: boolean;
}) {
  const [menu, setMenu] = useState(false);
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useCart();
  return (
    <div className={["site", ink ? "site-ink" : "", white ? "site-white" : "", journal ? "site-journal" : ""].filter(Boolean).join(" ")}>
      <header className="site-nav">
        <a className="brand" href="/">
          <img className="logo" src="/logo.webp" alt="Mr. Martin" />
        </a>
        <button type="button" className="menu-btn" aria-expanded={menu} onClick={() => setMenu(true)}>
          Menu
        </button>
        <DesktopLinks className="site-links" label="Pages" />
        <div className="nav-right">
          <button className="cart-btn" onClick={() => setOpen(true)} aria-label="Shopping cart"><CartIcon />{lines.length > 0 && <span className="badge">{lines.reduce((sum, line) => sum + line.qty, 0)}</span>}</button>
        </div>
      </header>
      {menu ? <SiteMenu onClose={() => setMenu(false)} /> : null}
      <main className={journal ? "site-main site-main-journal" : ink ? "site-main site-main-ink" : plain ? "site-main site-main-plain" : "site-main"} id="main">
        {ink || plain || journal ? null : kicker ? <p className="site-kicker">{kicker}</p> : null}
        {ink || plain || journal ? null : title ? <h1>{title}</h1> : null}
        {ink || plain || journal ? null : lede ? <p className="site-lede">{lede}</p> : null}
        {children}
      </main>
      <SiteFooter />
      {open && <CartDrawer lines={lines} setLines={setLines} onClose={() => setOpen(false)} />}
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
