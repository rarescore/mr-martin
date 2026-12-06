import { createFileRoute } from "@tanstack/react-router";
import { SearchPage } from "@/site/pages";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/search")({
  head: () => pageMeta("Search", "Search Mr. Martin articles and pages.", "/og.jpg", { path: "/search", noindex: true }),
  component: SearchPage,
});
