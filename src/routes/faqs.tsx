import { createFileRoute } from "@tanstack/react-router";
import { FaqPage } from "@/site/pages";
import { faqLd, pageMeta } from "@/site/meta";

export const Route = createFileRoute("/faqs")({
  head: () =>
    pageMeta("FAQs", "Shipping, returns, and order questions for Mr. Martin sunflower seeds.", "/og.jpg", {
      path: "/faqs",
      jsonLd: faqLd(),
    }),
  component: FaqPage,
});
