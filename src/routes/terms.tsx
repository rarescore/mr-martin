import { createFileRoute } from "@tanstack/react-router";
import { TermsPage } from "@/site/pages";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/terms")({
  head: () =>
    pageMeta("Terms of Service", "Terms for the Mr. Martin marketing site. Checkout terms are on the Shopify store.", "/og.jpg", {
      path: "/terms",
    }),
  component: TermsPage,
});
