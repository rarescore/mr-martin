import { createFileRoute, notFound } from "@tanstack/react-router";
import { pageMeta } from "@/site/meta";
import { NotFoundPage } from "@/site/not-found";

export const Route = createFileRoute("/$")({
  beforeLoad: () => {
    throw notFound();
  },
  head: () =>
    pageMeta("Page not found", "That page is not on the Mr. Martin site.", "/og.jpg", {
      noindex: true,
    }),
  component: NotFoundPage,
});
