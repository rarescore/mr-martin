import { createFileRoute } from "@tanstack/react-router";
import { BundlePage } from "@/martin/bundle-page";

export const Route = createFileRoute("/bundle")({
  head: () => ({ meta: [{ title: "Create your own bundle — Mr. Martin" }] }),
  component: BundlePage,
});
