import { createFileRoute, notFound } from "@tanstack/react-router";
import { ArticlePage } from "@/site/pages";
import ARTICLES from "@/site/articles.json";
import { pageMeta, siteOrigin } from "@/site/meta";

export const Route = createFileRoute("/articles/$slug")({
  beforeLoad: ({ params }) => {
    if (!ARTICLES.some((item) => item.slug === params.slug)) throw notFound();
  },
  head: async ({ params }) => {
    const post = ARTICLES.find((item) => item.slug === params.slug);
    if (!post) return pageMeta("Articles", undefined, "/og.jpg", { path: "/journal" });
    const base = await siteOrigin();
    const path = `/articles/${post.slug}`;
    const url = base ? `${base}${path}` : path;
    return pageMeta(post.title, post.description, post.cover, {
      path,
      type: "article",
      imageAlt: post.alt || post.title,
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
          image: base ? `${base}${post.cover}` : post.cover,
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
