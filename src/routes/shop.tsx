import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/martin/shop-page";
import { FLAVORS } from "@/martin/data";
import { pageMeta, CANONICAL_ORIGIN } from "@/site/meta";

export const Route = createFileRoute("/shop")({
  head: async () => {
    const base = CANONICAL_ORIGIN;
    const forSale = FLAVORS.filter((flavor) => !flavor.soon);
    const meta = pageMeta("Shop", "Shop premium Non-GMO roasted in-shell sunflower seeds from Mr. Martin. Salted, unsalted, jumbo, Alpine, seasoned, and pumpkin seeds. KSA Kosher. Single bags and multi-packs.", "/og.jpg", {
      path: "/shop",
      jsonLd: {
        "@type": "ItemList",
        name: "Mr. Martin bags",
        numberOfItems: forSale.length,
        itemListElement: forSale.map((flavor, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: flavor.name,
          url: base ? `${base}/product/${flavor.id}` : `/product/${flavor.id}`,
        })),
      },
    });
    return {
      ...meta,
      links: [
        ...(meta.links ?? []),
        ...FLAVORS.filter((flavor) => flavor.model).slice(0, 4).map((flavor) => ({
          rel: "preload" as const,
          href: flavor.model!,
          as: "fetch" as const,
          crossOrigin: "anonymous" as const,
        })),
      ],
    };
  },
  component: ShopPage,
});
