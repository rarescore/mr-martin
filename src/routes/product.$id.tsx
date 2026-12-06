import { createFileRoute, notFound } from "@tanstack/react-router";
import { ProductPage } from "@/martin/product-page";
import { FLAVORS } from "@/martin/data";
import { pageMeta, CANONICAL_ORIGIN } from "@/site/meta";

export const Route = createFileRoute("/product/$id")({
  beforeLoad: ({ params }) => {
    const flavor = FLAVORS.find((item) => item.id === params.id);
    if (!flavor || flavor.soon) throw notFound();
  },
  head: async ({ params }) => {
    const flavor = FLAVORS.find((item) => item.id === params.id);
    if (!flavor || flavor.soon) return pageMeta("Shop", undefined, "/og.jpg", { path: "/shop" });
    const image = flavor.front.split("?")[0];
    const description = `${flavor.name} by Mr. Martin. ${flavor.line}. Grade 1 in-shell sunflower seeds. Non-GMO, KSA Kosher. Available in multiple pack sizes.`;
    const base = CANONICAL_ORIGIN;
    const path = `/product/${flavor.id}`;
    const url = base ? `${base}${path}` : path;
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
