import { createContext, useContext, useEffect, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { readCart, writeCart, type Line } from "./cart";
import { displayPrice, useCatalog, variantPrice } from "./catalog";
import { createCheckout, getConfig } from "./shopify";

type CartState = readonly [Line[], Dispatch<SetStateAction<Line[]>>];
const CartContext = createContext<CartState>([[], () => {}]);
export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => { setLines(readCart()); setReady(true); }, []);
  useEffect(() => { if (ready) writeCart(lines); }, [lines, ready]);
  return <CartContext.Provider value={[lines, setLines]}>{children}</CartContext.Provider>;
}
export const useCart = () => useContext(CartContext);
export function CartDrawer({ lines, setLines, onClose }: { lines: Line[]; setLines: Dispatch<SetStateAction<Line[]>>; onClose: () => void }) {
  const { catalog, refresh } = useCatalog();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const available = lines.length > 0 && lines.every(line => catalog[line.key]?.availableForSale);
  const total = lines.reduce((sum, line) => sum + (variantPrice(catalog, line.key) ?? 0) * line.qty, 0);
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = previous; window.removeEventListener("keydown", onKey); };
  }, [onClose]);
  function change(key: string, delta: number) {
    setLines(prev => prev.map(line => line.key === key ? { ...line, qty: Math.min(99, line.qty + delta) } : line).filter(line => line.qty > 0));
  }
  async function checkout() {
    if (busy || !available) return;
    const config = getConfig();
    if (!config) { setError("The store is not connected yet."); return; }
    setBusy(true); setError("");
    try {
      const url = await createCheckout(config, lines.map(line => ({ ...line, price: variantPrice(catalog, line.key) ?? -1 })));
      window.location.assign(url);
    } catch (e) { setError(e instanceof Error ? e.message : "Checkout unavailable. Please try again."); await refresh(); }
    finally { setBusy(false); }
  }
  return <>
    <button className="drawer-back" aria-label="Close cart" onClick={onClose} />
    <aside className="drawer" role="dialog" aria-modal="true" aria-label="Cart">
      <header><h2>Cart</h2><button onClick={onClose} aria-label="Close">×</button></header>
      {!lines.length && <p className="empty">Nothing in the bag yet.</p>}
      {lines.map(line => {
        const price = variantPrice(catalog, line.key);
        return <div className="line" key={line.key}>
          <img src={line.img} alt={`${line.name} bag`} />
          <div><p>{line.name}<br /><small>{line.detail}</small></p>
            {!catalog[line.key]?.availableForSale && <small>Currently unavailable</small>}
            <div className="cart-qty"><button disabled={busy} onClick={() => change(line.key, -1)} aria-label={`Decrease ${line.name} quantity`}>−</button><span>{line.qty}</span><button disabled={busy || line.qty >= 99} onClick={() => change(line.key, 1)} aria-label={`Increase ${line.name} quantity`}>+</button><button disabled={busy} onClick={() => setLines(prev => prev.filter(item => item.key !== line.key))}>Remove</button></div>
          </div><strong>{displayPrice(price === null ? null : price * line.qty)}</strong>
        </div>;
      })}
      <div className="checkout"><p>Subtotal: {displayPrice(available ? total : null)}</p><button type="button" disabled={!available || busy} onClick={checkout}>{busy ? "Connecting…" : "Checkout"}</button><p>Shipping and taxes calculated by Shopify.</p>{error && <p role="alert">{error}</p>}</div>
    </aside>
  </>;
}
