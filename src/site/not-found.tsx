import { PageShell } from "./shell";

export function NotFoundPage() {
  return (
    <PageShell plain>
      <title>Page not found — Mr. Martin</title>
      <meta name="description" content="That page is not on the Mr. Martin site." />
      <meta name="robots" content="noindex" />
      <meta property="og:title" content="Page not found — Mr. Martin" />
      <meta property="og:description" content="That page is not on the Mr. Martin site." />
      <meta property="og:type" content="website" />
      <div className="miss">
        <p>404</p>
        <h1>That page isn't here.</h1>
        <p className="miss-lede">The link is old, or the bag moved.</p>
        <nav aria-label="Leave this page">
          <a href="/">Home</a>
          <a href="/shop">Shop</a>
          <a href="/about">About</a>
          <a href="/journal">Articles</a>
          <a href="/contact">Contact us</a>
        </nav>
      </div>
    </PageShell>
  );
}
