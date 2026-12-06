import { createFileRoute } from "@tanstack/react-router";
import { DoNotSellPage } from "@/site/pages";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/do-not-sell")({
  head: () =>
    pageMeta(
      "Do Not Sell",
      "Ask Mr. Martin, Inc. not to sell or share personal information. Write info@mrmartin.com.",
      "/og.jpg",
      { path: "/do-not-sell" },
    ),
  component: DoNotSellPage,
});
