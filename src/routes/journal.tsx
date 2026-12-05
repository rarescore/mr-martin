import { createFileRoute } from "@tanstack/react-router";
import { JournalPage } from "@/site/pages";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/journal")({
  head: () =>
    pageMeta("Articles", "Guides on eating, roasting, storing, and buying Mr. Martin sunflower seeds.", "/og.jpg", {
      path: "/journal",
    }),
  component: JournalPage,
});
