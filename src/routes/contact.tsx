import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/site/pages";
import { pageMeta } from "@/site/meta";

const description =
  "Write Mr. Martin, Inc. at 622 Glenoaks Blvd, San Fernando, CA 91340, call (818) 361-9999, or email info@mrmartin.com.";

export const Route = createFileRoute("/contact")({
  head: () =>
    pageMeta("Contact", description, "/og.jpg", {
      path: "/contact",
      jsonLd: {
        "@type": "ContactPage",
        name: "Contact Mr. Martin",
        description,
        mainEntity: {
          "@type": "Organization",
          name: "Mr. Martin, Inc.",
          telephone: "+1-818-361-9999",
          email: "info@mrmartin.com",
          address: {
            "@type": "PostalAddress",
            streetAddress: "622 Glenoaks Blvd",
            addressLocality: "San Fernando",
            addressRegion: "CA",
            postalCode: "91340",
            addressCountry: "US",
          },
        },
      },
    }),
  component: ContactPage,
});
