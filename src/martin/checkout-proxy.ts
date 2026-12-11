import { resolve4 } from "node:dns/promises";
import https from "node:https";
import type { IncomingHttpHeaders } from "node:http";

const SHOP = "mrmartin-2.myshopify.com";
const CHECKOUT_HOST = "mrmartin.com";
const HOP = new Set(["transfer-encoding", "connection", "keep-alive", "trailer", "upgrade", "proxy-connection"]);

// The storefront domain points here, but Shopify still owns checkout.
// Ask Shopify's edge directly, with this store's host, and return its reply.
export async function proxyCheckout(request: Request): Promise<Response> {
  if (request.method !== "GET" && request.method !== "HEAD" && request.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: { allow: "GET, HEAD, POST" } });
  }
  const url = new URL(request.url);
  const addresses = await resolve4(SHOP).catch(() => []);
  const ip = addresses[0];
  if (!ip) return new Response("Checkout is unavailable. Please try again.", { status: 502 });

  const body = request.method === "POST" ? Buffer.from(await request.arrayBuffer()) : undefined;
  if (body && body.length > 1_000_000) return new Response("Checkout request is too large.", { status: 413 });

  const headers: Record<string, string> = {
    host: CHECKOUT_HOST,
    "user-agent": request.headers.get("user-agent") ?? "Mozilla/5.0",
    accept: request.headers.get("accept") ?? "text/html,application/xhtml+xml",
    "accept-language": request.headers.get("accept-language") ?? "en-US,en;q=0.9",
  };
  const cookie = request.headers.get("cookie");
  if (cookie) headers.cookie = cookie;
  const contentType = request.headers.get("content-type");
  if (contentType) headers["content-type"] = contentType;
  if (body) headers["content-length"] = String(body.length);

  const upstream = await askShopify(ip, request.method, url.pathname + url.search, headers, body);
  if (!upstream) return new Response("Checkout is unavailable. Please try again.", { status: 502 });

  const out = new Headers();
  for (const [key, value] of Object.entries(upstream.headers)) {
    if (!value || HOP.has(key)) continue;
    if (Array.isArray(value)) for (const item of value) out.append(key, item);
    else out.set(key, value);
  }
  return new Response(request.method === "HEAD" ? null : upstream.body, { status: upstream.status, headers: out });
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
          if (size > 2_000_000) {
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
