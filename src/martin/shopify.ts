// Public Storefront API only. Never put an Admin API token in VITE_* variables.
export type Variant = { id: string; availableForSale: boolean; price: { amount: string; currencyCode: string } };
export type Catalog = Record<string, Variant>;
export type ShopifyConfig = { domain: string; token: string; mapping: Record<string, string> };
export const variantKey = (id: string, size: string | undefined, count: number) => `${id}-${size ?? "bag"}-${count}`;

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
  return parseConfig(env?.VITE_SHOPIFY_DOMAIN ?? "", env?.VITE_SHOPIFY_PUBLIC_TOKEN ?? "", env?.VITE_SHOPIFY_VARIANTS ?? "");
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
