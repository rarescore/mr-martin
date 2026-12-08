// Public Storefront API only. Never put an Admin API token in VITE_* variables.
export type Variant = { id: string; availableForSale: boolean; price: { amount: string; currencyCode: string } };
export type Catalog = Record<string, Variant>;
export type ShopifyConfig = { domain: string; token: string; mapping: Record<string, string> };
export const variantKey = (id: string, size: string | undefined, count: number) => `${id}-${size ?? "bag"}-${count}`;

// Live variant IDs. The Vercel value can be shorter than this list; missing keys still sell.
const VARIANTS: Record<string, string> = {
  "salted-5.25 oz-1": "gid://shopify/ProductVariant/68430559608922",
  "salted-5.25 oz-3": "gid://shopify/ProductVariant/68430559641690",
  "salted-5.25 oz-6": "gid://shopify/ProductVariant/68430559674458",
  "salted-5.25 oz-12": "gid://shopify/ProductVariant/40134944686170",
  "unsalted-5.25 oz-1": "gid://shopify/ProductVariant/68430559772762",
  "unsalted-5.25 oz-3": "gid://shopify/ProductVariant/68430559805530",
  "unsalted-5.25 oz-6": "gid://shopify/ProductVariant/68430559838298",
  "unsalted-5.25 oz-12": "gid://shopify/ProductVariant/40134945767514",
  "alpine-bag-1": "gid://shopify/ProductVariant/68430599487578",
  "alpine-bag-3": "gid://shopify/ProductVariant/68430599520346",
  "alpine-bag-6": "gid://shopify/ProductVariant/68430599553114",
  "alpine-bag-12": "gid://shopify/ProductVariant/40169125314650",
  "salted-jumbo-bag-1": "gid://shopify/ProductVariant/68430598799450",
  "salted-jumbo-bag-3": "gid://shopify/ProductVariant/68430598832218",
  "salted-jumbo-bag-6": "gid://shopify/ProductVariant/68430598864986",
  "salted-jumbo-bag-12": "gid://shopify/ProductVariant/41794232189018",
  "salted-jumbo-5.25 oz-1": "gid://shopify/ProductVariant/68517603901530",
  "salted-jumbo-5.25 oz-3": "gid://shopify/ProductVariant/68517603934298",
  "salted-jumbo-5.25 oz-6": "gid://shopify/ProductVariant/68517603967066",
  "salted-jumbo-5.25 oz-12": "gid://shopify/ProductVariant/68517603999834",
  "premium-jumbo-bag-1": "gid://shopify/ProductVariant/68430599356506",
  "premium-jumbo-bag-3": "gid://shopify/ProductVariant/68430599389274",
  "premium-jumbo-bag-6": "gid://shopify/ProductVariant/68430599422042",
  "premium-jumbo-bag-12": "gid://shopify/ProductVariant/41794235498586",
  "premium-jumbo-5.25 oz-1": "gid://shopify/ProductVariant/68517600198746",
  "premium-jumbo-5.25 oz-3": "gid://shopify/ProductVariant/68517600231514",
  "premium-jumbo-5.25 oz-6": "gid://shopify/ProductVariant/68517600264282",
  "premium-jumbo-5.25 oz-12": "gid://shopify/ProductVariant/68517600297050",
  "premium-jumbo-106-bag-1": "gid://shopify/ProductVariant/68431633678426",
  "premium-jumbo-106-bag-3": "gid://shopify/ProductVariant/68431633711194",
  "premium-jumbo-106-bag-6": "gid://shopify/ProductVariant/68431633743962",
  "premium-jumbo-106-bag-12": "gid://shopify/ProductVariant/68431633776730",
  "pumpkin-bag-1": "gid://shopify/ProductVariant/68430666203226",
  "pumpkin-bag-3": "gid://shopify/ProductVariant/68430666235994",
  "pumpkin-bag-6": "gid://shopify/ProductVariant/68430666268762",
  "pumpkin-bag-12": "gid://shopify/ProductVariant/68430666301530",
};

export function parseConfig(domain: string, token: string, raw: string): ShopifyConfig | null {
  if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(domain) || !token || !raw) return null;
  try {
    const mapping: unknown = JSON.parse(raw);
    if (!mapping || typeof mapping !== "object" || Array.isArray(mapping)) return null;
    const entries = Object.entries(mapping);
    if (!entries.length || entries.some(([, id]) => typeof id !== "string" || !/^gid:\/\/shopify\/ProductVariant\/\d+$/.test(id))) return null;
    return { domain, token, mapping: Object.fromEntries(entries) as Record<string, string> };
  } catch { return null; }
}

export function getConfig() {
  const env = import.meta.env;
  const domain = env?.VITE_SHOPIFY_DOMAIN ?? "";
  const token = env?.VITE_SHOPIFY_PUBLIC_TOKEN ?? "";
  if (!/^[a-z0-9][a-z0-9-]*\.myshopify\.com$/i.test(domain) || !token) return null;
  let extra: Record<string, string> = {};
  try {
    const mapping: unknown = JSON.parse(env?.VITE_SHOPIFY_VARIANTS ?? "");
    if (mapping && typeof mapping === "object" && !Array.isArray(mapping)) {
      extra = Object.fromEntries(Object.entries(mapping).filter(([, id]) => typeof id === "string" && /^gid:\/\/shopify\/ProductVariant\/\d+$/.test(id)));
    }
  } catch { /* The env value is not JSON. The built-in list still sells. */ }
  return { domain, token, mapping: { ...VARIANTS, ...extra } };
}

async function graph<T>(config: ShopifyConfig, query: string, variables: Record<string, unknown>, request: typeof fetch = fetch): Promise<T> {
  const response = await request(`https://${config.domain}/api/2026-10/graphql.json`, {
    method: "POST", headers: { "Content-Type": "application/json", "X-Shopify-Storefront-Access-Token": config.token },
    body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error("The store is temporarily unavailable. Please try again.");
  const body = await response.json() as { data?: T; errors?: unknown[] };
  if (body.errors?.length || !body.data) throw new Error("The store could not process this request. Please try again.");
  return body.data;
}

export async function fetchCatalog(config: ShopifyConfig, request: typeof fetch = fetch): Promise<Catalog> {
  const ids = [...new Set(Object.values(config.mapping))];
  const variants = new Map<string, Variant>();
  for (let i = 0; i < ids.length; i += 100) {
    const result = await graph<{ nodes: (Variant | null)[] }>(config, `query Variants($ids: [ID!]!) { nodes(ids: $ids) { ... on ProductVariant { id availableForSale price { amount currencyCode } } } }`, { ids: ids.slice(i, i + 100) }, request);
    for (const item of result.nodes) if (item?.id && item.price?.currencyCode === "USD" && Number.isFinite(Number(item.price.amount)) && Number(item.price.amount) >= 0) variants.set(item.id, item);
  }
  return Object.fromEntries(Object.entries(config.mapping).flatMap(([key, id]) => { const variant = variants.get(id); return variant ? [[key, variant]] : []; }));
}

export function variantPrice(catalog: Catalog, key: string): number | null {
  const v = catalog[key];
  return v ? Number(v.price.amount) : null;
}

export async function createCheckout(config: ShopifyConfig, lines: { key: string; qty: number; price: number }[], request: typeof fetch = fetch): Promise<string> {
  if (!lines.length || lines.length > 100) throw new Error("Your cart is empty or too large.");
  const catalog = await fetchCatalog(config, request);
  const quantities = new Map<string, number>();
  for (const line of lines) {
    const v = catalog[line.key];
    if (!v?.availableForSale) throw new Error("An item is no longer available. Remove it and try again.");
    if (!Number.isInteger(line.qty) || line.qty < 1 || line.qty > 99) throw new Error("Please check your quantities.");
    if (Math.round(Number(v.price.amount) * 100) !== Math.round(line.price * 100)) throw new Error("A price has changed. Review your updated cart before checking out.");
    quantities.set(v.id, (quantities.get(v.id) ?? 0) + line.qty);
  }
  const merchandise = [...quantities].map(([merchandiseId, quantity]) => ({ merchandiseId, quantity }));
  type CartResult = { cartCreate: { cart: { checkoutUrl: string; lines: { nodes: { quantity: number; merchandise: { id: string } }[] } } | null; userErrors: { message: string }[]; warnings?: { message: string }[] } };
  const result = await graph<CartResult>(config, `mutation Checkout($input: CartInput!) { cartCreate(input: $input) { cart { checkoutUrl lines(first: 100) { nodes { quantity merchandise { ... on ProductVariant { id } } } } } userErrors { message } warnings { message } } }`, { input: { lines: merchandise } }, request);
  const payload = result.cartCreate;
  if (payload.userErrors.length || payload.warnings?.length || !payload.cart) throw new Error("Shopify could not fulfill this cart. Review availability and try again.");
  const received = new Map(payload.cart.lines.nodes.map(line => [line.merchandise.id, line.quantity]));
  if (received.size !== quantities.size || [...quantities].some(([id, qty]) => received.get(id) !== qty)) throw new Error("Shopify changed the requested quantities. Please review your cart.");
  const checkout = new URL(payload.cart.checkoutUrl);
  if (checkout.protocol !== "https:" || checkout.username || checkout.password) throw new Error("Invalid checkout address.");
  return checkout.href;
}
