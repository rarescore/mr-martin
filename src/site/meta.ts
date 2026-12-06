import { createIsomorphicFn } from "@tanstack/react-start";
import { FAQS, SOCIAL } from "./copy";

export const SITE = "Mr. Martin";
export const CANONICAL_ORIGIN = "https://mrmartin.com";

export const DEFAULT_DESCRIPTION =
  "Premium Non-GMO roasted in-shell sunflower seeds from Mr. Martin, Inc. Salted, unsalted, jumbo, Alpine, seasoned varieties, and pumpkin seeds. KSA Kosher. Available in single bags and multi-packs.";

type Json = Record<string, unknown>;

export type SeoExtra = {
  path?: string;
  canonicalOrigin?: string;
  imageWidth?: number;
  imageHeight?: number;
  imageAlt?: string;
  type?: "website" | "article";
  noindex?: boolean;
  jsonLd?: Json | Json[];
};

export const siteOrigin = createIsomorphicFn()
  .client(() => window.location.origin)
  .server(async () => {
    try {
      const { getRequestUrl } = await import("@tanstack/react-start/server");
      return getRequestUrl({ xForwardedHost: true, xForwardedProto: true }).origin;
    } catch {
      return "";
    }
  });

function abs(base: string, path: string) {
  if (!path) return base || "/";
  if (/^https?:\/\//.test(path)) return path;
  const clean = path.startsWith("/") ? path : `/${path}`;
  return base ? `${base}${clean}` : clean;
}

export function organizationLd(base: string): Json {
  const url = abs(base, "/");
  return {
    "@type": "Organization",
    "@id": `${url}#organization`,
    name: "Mr. Martin, Inc.",
    url,
    logo: abs(base, "/logo.webp"),
    email: "info@mrmartin.com",
    telephone: "+1-818-361-9999",
    address: {
      "@type": "PostalAddress",
      streetAddress: "622 Glenoaks Blvd",
      addressLocality: "San Fernando",
      addressRegion: "CA",
      postalCode: "91340",
      addressCountry: "US",
    },
    sameAs: SOCIAL.map((item) => item.href),
  };
}

export function faqLd(): Json {
  return {
    "@type": "FAQPage",
    mainEntity: FAQS.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };
}

export async function pageMeta(title: string, description = DEFAULT_DESCRIPTION, image = "/og.jpg", extra: SeoExtra = {}) {
  const path = extra.path ?? "/";
  const origin = await siteOrigin();
  const base = extra.canonicalOrigin ?? CANONICAL_ORIGIN;
  const preview = !origin || (origin !== base && origin !== "https://www.mrmartin.com");
  const url = abs(base, path);
  const imgPath = image.split("?")[0];
  const img = abs(base, imgPath);
  const full = title === SITE || title.endsWith(`— ${SITE}`) ? title : `${title} — ${SITE}`;
  const card = imgPath === "/og.jpg";
  const meta: Array<Record<string, string>> = [
    { title: full },
    { name: "description", content: description },
    { name: "robots", content: (extra.noindex || preview) ? "noindex, follow" : "index, follow" },
    { property: "og:site_name", content: SITE },
    { property: "og:locale", content: "en_US" },
    { property: "og:type", content: extra.type ?? "website" },
    { property: "og:title", content: full },
    { property: "og:description", content: description },
    { property: "og:url", content: url },
    { property: "og:image", content: img },
    { property: "og:image:alt", content: extra.imageAlt ?? "Mr. Martin sunflower seeds" },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: full },
    { name: "twitter:description", content: description },
    { name: "twitter:image", content: img },
    { name: "twitter:image:alt", content: extra.imageAlt ?? "Mr. Martin sunflower seeds" },
  ];
  if (card) {
    meta.push(
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:type", content: "image/jpeg" },
    );
  } else if (imgPath.endsWith(".webp")) {
    meta.push({ property: "og:image:type", content: "image/webp" });
  }
  if (!card && extra.imageWidth && extra.imageHeight) {
    meta.push({ property: "og:image:width", content: String(extra.imageWidth) }, { property: "og:image:height", content: String(extra.imageHeight) });
  }
  const blocks = extra.jsonLd ? (Array.isArray(extra.jsonLd) ? extra.jsonLd : [extra.jsonLd]) : [];
  const graph = blocks.length
    ? { "@context": "https://schema.org", "@graph": blocks }
    : null;
  return {
    meta,
    links: [{ rel: "canonical", href: url }],
    scripts: graph
      ? [{ type: "application/ld+json", children: JSON.stringify(graph).replace(/</g, "\\u003c") }]
      : [],
  };
}
