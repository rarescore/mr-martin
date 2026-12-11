import { createFileRoute, notFound } from "@tanstack/react-router";
import { pageMeta } from "@/site/meta";
import { NotFoundPage } from "@/site/not-found";

const SHOPIFY_PATH = /^\/(cdn|checkouts|cart|checkout|shopify_pay|private_access_tokens|api|services)(\/|$)|^\/web-pixels|^\/\.well-known\/shopify/;

const handoff = async ({ request, next }: { request: Request; next: () => Promise<Response> }) => {
  if (!SHOPIFY_PATH.test(new URL(request.url).pathname)) return next();
  const { proxyCheckout } = await import("@/martin/checkout-proxy");
  return proxyCheckout(request);
};

export const Route = createFileRoute("/$")({
  beforeLoad: () => {
    throw notFound();
  },
  server: {
    handlers: {
      GET: handoff,
      HEAD: handoff,
      POST: handoff,
      PUT: handoff,
      PATCH: handoff,
      DELETE: handoff,
    },
  },
  head: () =>
    pageMeta("Page not found", "That page is not on the Mr. Martin site.", "/og.jpg", {
      noindex: true,
    }),
  component: NotFoundPage,
});
