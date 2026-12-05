import { createFileRoute } from "@tanstack/react-router";
import { RefundPage } from "@/site/pages";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/refund")({
  head: () =>
    pageMeta("Refund Policy", "Return and refund rules for Mr. Martin orders placed on the store.", "/og.jpg", {
      path: "/refund",
    }),
  component: RefundPage,
});
