import { createFileRoute } from "@tanstack/react-router";
import { MartinPage } from "@/martin/page";
import { DEFAULT_DESCRIPTION, organizationLd, pageMeta, siteOrigin } from "@/site/meta";

export const Route = createFileRoute("/")({
  head: async () => {
    const base = await siteOrigin();
    const url = base ? `${base}/` : "/";
    return pageMeta("Mr. Martin", DEFAULT_DESCRIPTION, "/og.jpg", {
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
  },
  component: MartinPage,
});
