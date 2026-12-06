import { createFileRoute, redirect } from "@tanstack/react-router";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/bundle")({
  head: () =>
    pageMeta("Create your own bundle", "Put together a bundle of Mr. Martin sunflower seed bags.", "/og.jpg", {
      path: "/bundle",
    }),
  beforeLoad: () => { throw redirect({ to: "/shop", statusCode: 302 }); },
});
