import { createFileRoute } from "@tanstack/react-router";
import { proxyCheckout } from "@/martin/checkout-proxy";

const handoff = ({ request }: { request: Request }) => proxyCheckout(request);

export const Route = createFileRoute("/shopify_pay/$")({
  server: {
    handlers: { GET: handoff, HEAD: handoff, POST: handoff, PUT: handoff, PATCH: handoff, DELETE: handoff },
  },
});
