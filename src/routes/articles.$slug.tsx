import { createFileRoute, notFound } from "@tanstack/react-router";
import { ArticlePage } from "@/site/pages";
import ARTICLES from "@/site/articles.json";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/articles/$slug")({
  beforeLoad: ({ params }) => {
    if (!ARTICLES.some((item) => item.slug === params.slug)) throw notFound();
  },
  head: async ({ params }) => {
    const post = ARTICLES.find((item) => item.slug === params.slug);
    if (!post) return pageMeta("Articles", undefined, "/og.jpg", { path: "/journal" });
    const base = "https://mrmartin.com";
    const path = `/articles/${post.slug}`;
    const url = base ? `${base}${path}` : path;
    return pageMeta(post.seoTitle, post.description, post.cover || "/og.jpg", {
      path,
      canonicalOrigin: base,
      imageWidth: post.coverWidth,
      imageHeight: post.coverHeight,
      type: "article",
      imageAlt: post.cover ? post.alt : "Mr. Martin sunflower seeds",
      jsonLd: [
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Articles", item: base ? `${base}/journal` : "/journal" },
            { "@type": "ListItem", position: 2, name: post.title, item: url },
          ],
        },
        {
          "@type": "Article",
          headline: post.title,
          description: post.description,
          articleSection: post.category,
          dateModified: post.dateModified,
          datePublished: post.dateModified,
          keywords: [post.primaryKeyword, ...(post.secondaryKeywords ?? [])].filter(Boolean).join(", "),
          wordCount: post.wordCount,
          citation: post.sources.map((source) => source.url),
          inLanguage: "en-US",
          ...(post.cover ? { image: base ? `${base}${post.cover}` : post.cover } : {}),
          author: { "@type": "Organization", name: post.author },
          publisher: {
            "@type": "Organization",
            name: "Mr. Martin, Inc.",
            logo: { "@type": "ImageObject", url: base ? `${base}/logo.webp` : "/logo.webp" },
          },
          mainEntityOfPage: url,
        },
      ],
    });
  },
  component: ArticleRoute,
});

function ArticleRoute() {
  const { slug } = Route.useParams();
  return <ArticlePage slug={slug} />;
}
