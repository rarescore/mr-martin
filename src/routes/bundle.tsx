import { createFileRoute } from "@tanstack/react-router";
import { BundlePage } from "@/martin/bundle-page";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/bundle")({
  head: () =>
    pageMeta("Create your own bundle", "Put together a bundle of Mr. Martin sunflower seed bags.", "/og.jpg", {
      path: "/bundle",
    }),
  component: BundlePage,
});
