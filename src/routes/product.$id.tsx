import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductPage } from "@/martin/product-page";
import { FLAVORS } from "@/martin/data";
import { pageMeta, siteOrigin } from "@/site/meta";

export const Route = createFileRoute("/product/$id")({
  beforeLoad: ({ params }) => {
    if (!FLAVORS.some((item) => item.id === params.id)) throw notFound();
  },
  head: async ({ params }) => {
    const flavor = FLAVORS.find((item) => item.id === params.id);
    if (!flavor) return pageMeta("Shop", undefined, "/og.jpg", { path: "/shop" });
    const image = flavor.front.split("?")[0];
    const description = `${flavor.name} sunflower seeds. ${flavor.line} Packed by Mr. Martin, Inc. in San Fernando, California.`;
    const base = await siteOrigin();
    const path = `/product/${flavor.id}`;
    const url = base ? `${base}${path}` : path;
    const price = flavor.packs[0]?.price;
    return pageMeta(flavor.name, description, image, {
      path,
      imageAlt: `${flavor.name} bag`,
      jsonLd: [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Shop", item: base ? `${base}/shop` : "/shop" },
            { "@type": "ListItem", position: 2, name: flavor.name, item: url },
          ],
        },
        {
          "@type": "Product",
          name: flavor.name,
          description,
          image: base ? `${base}${image}` : image,
          brand: { "@type": "Brand", name: "Mr. Martin" },
          offers: {
            "@type": "Offer",
            priceCurrency: "USD",
            price: price.toFixed(2),
            availability: "https://schema.org/InStock",
            url,
          },
        },
      ],
    });
  },
  component: ProductRoute,
});

function ProductRoute() {
  const { id } = Route.useParams();
  return <ProductPage id={id} />;
}
