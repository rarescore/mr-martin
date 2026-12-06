import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from "react";
import { fetchCatalog, getConfig, variantPrice, type Catalog } from "./shopify";
import { money } from "./data";
const Context = createContext({ catalog: {} as Catalog, status: "loading", refresh: async () => {} });
export function CatalogProvider({ children }: { children: ReactNode }) {
  const [catalog, setCatalog] = useState<Catalog>({});
  const [status, setStatus] = useState("loading");
  const refresh = useCallback(async () => {
    const config = getConfig();
    if (!config) { setCatalog({}); setStatus("unconfigured"); return; }
    setStatus(previous => previous === "ready" ? previous : "loading");
    try { setCatalog(await fetchCatalog(config)); setStatus("ready"); }
    catch { setCatalog({}); setStatus("error"); }
  }, []);
  useEffect(() => {
    void refresh();
    const timer = window.setInterval(() => { if (!document.hidden) void refresh(); }, 60000);
    window.addEventListener("focus", refresh);
    return () => { window.clearInterval(timer); window.removeEventListener("focus", refresh); };
  }, [refresh]);
  return <Context.Provider value={{ catalog, status, refresh }}>{children}</Context.Provider>;
}
export const useCatalog = () => useContext(Context);
export const displayPrice = (value: number | null) => value === null ? "—" : money(value);
export { variantPrice };
