import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/about/page";
import { pageMeta } from "@/site/meta";

const description = "Mr. Martin, Inc. Non-GMO sunflower seeds, roasted and packed in San Fernando, California.";

export const Route = createFileRoute("/about")({
  head: () =>
    pageMeta("About", description, "/og.jpg", {
      path: "/about",
      jsonLd: { "@type": "AboutPage", name: "About Mr. Martin", description },
    }),
  component: AboutPage,
});
