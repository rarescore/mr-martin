import { createFileRoute } from "@tanstack/react-router";
import { JournalPage } from "@/site/pages";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/journal")({
  head: () =>
    pageMeta("The Seed Journal", "Explore sunflower seed recipes, roasting and storage guides, flavor comparisons, California buying advice and seed culture from Mr. Martin.", "/images/journal/sunflower-seed-flavors-1200.webp", {
      path: "/journal",
      canonicalOrigin: "https://mrmartin.com",
      imageWidth: 1200,
      imageHeight: 675,
    }),
  component: JournalPage,
});
