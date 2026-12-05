import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/martin/shop-page";
import { FLAVORS } from "@/martin/data";
import { pageMeta, siteOrigin } from "@/site/meta";

export const Route = createFileRoute("/shop")({
  head: async () => {
    const base = await siteOrigin();
    return pageMeta("Shop", "Shop Mr. Martin bags. Salted, unsalted, jumbo, seasoned, and pumpkin seeds.", "/og.jpg", {
      path: "/shop",
      jsonLd: {
        "@type": "ItemList",
        name: "Mr. Martin bags",
        numberOfItems: FLAVORS.length,
        itemListElement: FLAVORS.map((flavor, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: flavor.name,
          url: base ? `${base}/product/${flavor.id}` : `/product/${flavor.id}`,
        })),
      },
    });
  },
  component: ShopPage,
});
