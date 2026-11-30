import { createFileRoute } from "@tanstack/react-router";
import { SubscribePage } from "@/martin/subscribe-page";

export const Route = createFileRoute("/subscribe")({
  head: () => ({ meta: [{ title: "Standing order — Mr. Martin" }] }),
  component: SubscribePage,
});
