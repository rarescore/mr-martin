import { createFileRoute, notFound } from "@tanstack/react-router";
import { pageMeta } from "@/site/meta";
import { NotFoundPage } from "@/site/not-found";

export const Route = createFileRoute("/$")({
  beforeLoad: () => {
    throw notFound();
  },
  head: () => {
    const meta = pageMeta("Page not found", "That page is not on the Mr. Martin site.");
    return { meta: [...meta.meta, { name: "robots", content: "noindex" }] };
  },
  component: NotFoundPage,
});
