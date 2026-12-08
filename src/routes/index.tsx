import { createFileRoute } from "@tanstack/react-router";
import { MartinPage } from "@/martin/page";
import { DEFAULT_DESCRIPTION, organizationLd, pageMeta, CANONICAL_ORIGIN } from "@/site/meta";

export const Route = createFileRoute("/")({
  head: async () => {
    const base = CANONICAL_ORIGIN;
    const url = base ? `${base}/` : "/";
    const meta = await pageMeta("Mr. Martin", DEFAULT_DESCRIPTION, "/og.jpg", {
      path: "/",
      jsonLd: [
        organizationLd(base),
        {
          "@type": "WebSite",
          name: "Mr. Martin",
          url,
          description: DEFAULT_DESCRIPTION,
          publisher: { "@id": `${url}#organization` },
          potentialAction: {
            "@type": "SearchAction",
            target: `${base}/search?q={search_term_string}`,
            "query-input": "required name=search_term_string",
          },
        },
      ],
    });
    return {
      ...meta,
      links: [
        ...(meta.links ?? []),
        { rel: "preload", href: "/models/bags/premium-jumbo-blue-450g.glb", as: "fetch", crossOrigin: "anonymous" },
        { rel: "preload", href: "/bags/stills/salted-jumbo.webp", as: "image" },
      ],
    };
  },
  component: MartinPage,
});
