import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/martin/shop-page";

export const Route = createFileRoute("/shop")({
  head: () => ({ meta: [{ title: "Shop — Mr. Martin" }] }),
  component: ShopPage,
});
