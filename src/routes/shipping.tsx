import { createFileRoute } from "@tanstack/react-router";
import { ShippingPage } from "@/site/pages";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/shipping")({
  head: () =>
    pageMeta("Shipping Policy", "How Mr. Martin orders ship from the store, and when they leave.", "/og.jpg", {
      path: "/shipping",
    }),
  component: ShippingPage,
});
