import { createFileRoute } from "@tanstack/react-router";
import { CookiesPage } from "@/site/pages";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/cookies")({
  head: () =>
    pageMeta("Cookie Policy", "What this Mr. Martin site stores in the browser, and what it does not.", "/og.jpg", {
      path: "/cookies",
    }),
  component: CookiesPage,
});
