import { createFileRoute } from "@tanstack/react-router";
import { proxyCheckout } from "@/martin/checkout-proxy";

const handoff = ({ request }: { request: Request }) => proxyCheckout(request);

export const Route = createFileRoute("/checkouts/$")({
  server: {
    handlers: {
      GET: handoff,
      HEAD: handoff,
      POST: handoff,
    },
  },
});
