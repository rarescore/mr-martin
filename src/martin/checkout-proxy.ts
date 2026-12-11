import { resolve4 } from "node:dns/promises";
import https from "node:https";
import type { IncomingHttpHeaders } from "node:http";

const SHOP = "mrmartin-2.myshopify.com";
const CHECKOUT_HOST = "mrmartin.com";
const DROP_REQUEST = new Set(["host", "connection", "content-length", "transfer-encoding", "keep-alive", "upgrade", "proxy-connection", "te", "trailer", "accept-encoding"]);
const DROP_RESPONSE = new Set(["transfer-encoding", "connection", "keep-alive", "trailer", "upgrade", "proxy-connection", "content-length", "content-encoding"]);
const NO_BODY = new Set([204, 205, 304]);

export const SHOPIFY_PATH = /^\/(cdn|checkouts|cart|checkout|shopify_pay|private_access_tokens|api)(\/|$)|^\/web-pixels/;

// The storefront domain points here, but Shopify still owns checkout.
// Ask Shopify's edge directly, with this store's host, and return its reply.
export async function proxyCheckout(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const addresses = await resolve4(SHOP).catch(() => []);
  const ip = addresses[0];
  if (!ip) return new Response("Checkout is unavailable. Please try again.", { status: 502 });

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const body = hasBody ? Buffer.from(await request.arrayBuffer()) : undefined;
  if (body && body.length > 1_000_000) return new Response("Checkout request is too large.", { status: 413 });

  const headers: Record<string, string> = { host: CHECKOUT_HOST };
  request.headers.forEach((value, key) => {
    if (!DROP_REQUEST.has(key)) headers[key] = value;
  });
  if (!headers.accept) headers.accept = "*/*";
  if (body) headers["content-length"] = String(body.length);

  const upstream = await askShopify(ip, request.method, url.pathname + url.search, headers, body);
  if (!upstream || upstream.status < 200 || upstream.status > 599) return new Response("Checkout is unavailable. Please try again.", { status: 502 });

  const out = new Headers();
  for (const [key, value] of Object.entries(upstream.headers)) {
    if (!value || DROP_RESPONSE.has(key)) continue;
    if (Array.isArray(value)) for (const item of value) out.append(key, item);
    else out.set(key, value);
  }
  const empty = request.method === "HEAD" || NO_BODY.has(upstream.status);
  if (!empty) out.set("content-length", String(upstream.body.length));
  return new Response(empty ? null : upstream.body, { status: upstream.status, headers: out });
}

function askShopify(ip: string, method: string, path: string, headers: Record<string, string>, body?: Buffer) {
  return new Promise<{ status: number; headers: IncomingHttpHeaders; body: Buffer } | null>((resolve) => {
    const req = https.request(
      { host: ip, servername: CHECKOUT_HOST, method, path, headers, timeout: 15000 },
      (res) => {
        const chunks: Buffer[] = [];
        let size = 0;
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > 4_000_000) {
            res.destroy();
            resolve(null);
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", () => resolve({ status: res.statusCode ?? 502, headers: res.headers, body: Buffer.concat(chunks) }));
      },
    );
    req.on("timeout", () => req.destroy());
    req.on("error", () => resolve(null));
    if (body) req.write(body);
    req.end();
  });
}
