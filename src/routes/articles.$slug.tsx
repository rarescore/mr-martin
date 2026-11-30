import { createFileRoute } from "@tanstack/react-router";
import { ArticlePage } from "@/site/pages";
import ARTICLES from "@/site/articles.json";

export const Route = createFileRoute("/articles/$slug")({
  head: ({ params }) => {
    const post = ARTICLES.find((item) => item.slug === params.slug);
    return { meta: [{ title: post ? `${post.title} — Mr. Martin` : "Articles — Mr. Martin" }] };
  },
  component: ArticleRoute,
});

function ArticleRoute() {
  const { slug } = Route.useParams();
  return <ArticlePage slug={slug} />;
}
