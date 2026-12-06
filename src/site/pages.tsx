import { useFormSubmit } from "@/site/form-submit";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { FLAVORS } from "@/martin/data";
import { FAQS } from "./copy";
import { PRIVACY, REFUND, SHIPPING, TERMS, COOKIES, SITE_PRIVACY, SITE_REFUND, SITE_TERMS } from "./policies";
import ARTICLES from "./articles.json";
import { FormConsent } from "./consent";
import { DocBody, PageShell } from "./shell";

function useSent() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  return { sent, setSent, error, setError };
}

export function JournalPage() {
  return (
    <PageShell ink>
      <header className="journal-hero journal-editorial-hero">
        <p>Mr. Martin Journal</p>
        <h1>The Seed Journal</h1>
        <div className="journal-deck">Practical seed guides, recipes, flavor comparisons and stories worth sharing.</div>
      </header>
      <div className="journal-editorial-grid" aria-label="All articles">
        {ARTICLES.map((post, index) => (
          <article className={`journal-editorial-card${post.cover ? "" : " journal-text-only"}`} key={post.slug}>
            <a href={`/articles/${post.slug}`} className="journal-card-link">
              {post.cover && <img src={post.cover} alt={post.alt} width={post.coverWidth} height={post.coverHeight}
                loading={index < 3 ? "eager" : "lazy"} decoding="async" />}
              <div className="journal-card-copy">
                <p className="journal-card-meta">{post.category} <span aria-hidden="true">·</span> {post.minutes} min read</p>
                <h2>{post.title}</h2>
                <p className="journal-card-description">{post.description}</p>
                <span className="journal-card-read">Read article <span aria-hidden="true">→</span></span>
              </div>
            </a>
          </article>
        ))}
      </div>
    </PageShell>
  );
}

export function ArticlePage({ slug }: { slug: string }) {
  const post = ARTICLES.find((item) => item.slug === slug);
  if (!post) {
    return (
      <PageShell kicker="Articles" title="Article not found.">
        <p><a href="/journal">Back to the journal</a></p>
      </PageShell>
    );
  }
  return (
    <PageShell plain>
      <article className="editorial-article">
        <nav className="article-breadcrumb" aria-label="Breadcrumb"><a href="/journal">The Seed Journal</a><span aria-hidden="true">/</span><span>{post.category}</span></nav>
        <header className="editorial-article-header">
          <p className="site-kicker">{post.category}</p>
          <h1>{post.title}</h1>
          <p className="editorial-article-deck">{post.description}</p>
          <div className="editorial-byline">
            <img src="/logo.webp" alt="" width={48} height={48} />
            <div><strong>{post.author}</strong><span>Updated <time dateTime={post.dateModified}>{new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(new Date(post.dateModified))}</time> · {post.minutes} min read</span></div>
          </div>
        </header>
        {post.cover && <figure className="article-cover editorial-cover">
          <img src={post.cover} alt={post.alt} width={post.coverWidth} height={post.coverHeight} fetchPriority="high" decoding="async" />
          <figcaption>{post.coverCaption}</figcaption>
        </figure>}
        <div className="editorial-reading-column">
          <nav className="article-contents" aria-label="In this article">
            <h2>In this article</h2>
            <ol>{post.headings.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}</ol>
          </nav>
          <div className="article-body" dangerouslySetInnerHTML={{ __html: post.body }} />
          {post.sources.length > 0 && <section className="article-sources" aria-label="Sources and further reading">
            <h2>Sources & further reading</h2>
            <ul>{post.sources.map((source) => <li key={source.url}><a href={source.url}>{source.label}</a></li>)}</ul>
          </section>}
          {post.shop ? <aside className="article-shop" dangerouslySetInnerHTML={{ __html: post.shop }} /> : null}
          {post.related ? <section className="article-related" dangerouslySetInnerHTML={{ __html: post.related }} /> : null}
          <a className="article-back" href="/journal">← Back to The Seed Journal</a>
        </div>
      </article>
    </PageShell>
  );
}

export function ContactPage() {
  const { sent, setSent, error, setError } = useSent();
  const { submit, pending } = useFormSubmit();
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !String(data.get("name") || "").trim()) {
      setError("Name and a real email, please.");
      return;
    }
    if (!data.get("consent")) {
      setError("Check the box so we can write back.");
      return;
    }
    setError("");
    try {
      if (await submit("contact", event.currentTarget)) setSent(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Submission failed. Try again."); }
  };
  const message = (consentId: string, label: string) =>
    sent ? (
      <p className="contact-thanks">Got it. We'll write back from info@mrmartin.com.</p>
    ) : (
      <form className="site-form contact-form" onSubmit={onSubmit}>
        <label>
          Name
          <input name="name" autoComplete="name" required />
        </label>
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Message
          <textarea name="message" rows={7} required />
        </label>
        <FormConsent id={consentId}>
          You can reply to me about this message. Only the name, email, and message on this form.
        </FormConsent>
        {error ? <p className="site-error">{error}</p> : null}
        <button type="submit" disabled={pending}>{pending ? "Sending…" : label}</button>
      </form>
    );
  return (
    <PageShell plain>
      <div className="contact contact-desk">
        <aside className="contact-panel">
          <header className="contact-hero">
            <p>Contact</p>
            <h1>Let’s<br />talk.</h1>
          </header>
          <div className="contact-panel-reach">
            <a href="tel:+18183619999"><b>Call us</b><span>(818) 361-9999</span></a>
            <a href="mailto:info@mrmartin.com"><b>Email us</b><span>info@mrmartin.com</span></a>
          </div>
          <address>Mr. Martin, Inc.<br />622 Glenoaks Blvd<br />San Fernando, CA 91340</address>
        </aside>
        <div className="contact-message-panel">
          <h2>Send a message</h2>
          {message("contact-consent", "Send message")}
          <div className="contact-retail">
            <div><p>For retailers</p><h3>Make room for Mr. Martin.</h3></div>
            <a href="/#trade">Wholesale enquiries</a>
          </div>
        </div>
      </div>
      <div className="contact contact-phone">
        <header className="contact-hero">
          <p>Contact</p>
          <h1>Let’s talk.</h1>
        </header>
        <div className="contact-reach">
          <a href="tel:+18183619999">
            <b>Call us</b>
            <em>(818) 361-9999</em>
          </a>
          <a href="mailto:info@mrmartin.com">
            <b>Email us</b>
            <em>info@mrmartin.com</em>
          </a>
        </div>
        <h2>Send a message</h2>
        {message("contact-consent-phone", "Send message →")}
        <div className="contact-store">
          <b>Buying for your store?</b>
          <a href="/#trade">Wholesale enquiries ↗</a>
        </div>
        <div className="contact-office">
          <p>Our office</p>
          <address>
            Mr. Martin, Inc.
            <br />
            622 Glenoaks Blvd
            <br />
            San Fernando, CA 91340
          </address>
        </div>
      </div>
    </PageShell>
  );
}

export function FaqPage() {
  return (
    <PageShell kicker="FAQs" title="Before you write us.">
      <div className="faqs">
        {FAQS.map((item) => (
          <details key={item.q}>
            <summary>{item.q}</summary>
            <p>{item.a}</p>
          </details>
        ))}
      </div>
    </PageShell>
  );
}

export function SearchPage() {
  const [q, setQ] = useState("");
  useEffect(() => {
    const query = new URLSearchParams(window.location.search).get("q");
    if (query) setQ(query);
  }, []);
  const query = q.trim().toLowerCase();
  const flavors = useMemo(
    () => FLAVORS.filter((flavor) => `${flavor.name} ${flavor.line}`.toLowerCase().includes(query)),
    [query],
  );
  const posts = useMemo(
    () => ARTICLES.filter((post) => `${post.title} ${post.description}`.toLowerCase().includes(query)),
    [query],
  );
  const faqs = useMemo(
    () => FAQS.filter((item) => `${item.q} ${item.a}`.toLowerCase().includes(query)),
    [query],
  );
  return (
    <PageShell kicker="Search" title="Find a bag, a note, a question.">
      <form className="site-form" onSubmit={(event) => event.preventDefault()}>
        <label>
          Search
          <input value={q} onChange={(event) => setQ(event.target.value)} placeholder="Salted, shipping, roast" />
        </label>
      </form>
      <div className="search-hits">
        <h2>Flavors</h2>
        {flavors.length === 0 ? <p>No flavor match.</p> : flavors.map((flavor) => (
          <a key={flavor.id} href={`/#shop`}>{flavor.name} — {flavor.line}</a>
        ))}
        <h2>Journal</h2>
        {posts.length === 0 ? <p>No journal match.</p> : posts.map((post) => (
          <a key={post.slug} href={`/articles/${post.slug}`}>{post.title}</a>
        ))}
        <h2>FAQs</h2>
        {faqs.length === 0 ? <p>No question match.</p> : faqs.map((item) => (
          <a key={item.q} href="/faqs">{item.q}</a>
        ))}
      </div>
    </PageShell>
  );
}

export function DoNotSellPage() {
  return (
    <PageShell kicker="Our policies" title="Do not sell my personal information">
      <DocBody
        paragraphs={[
          "Mr. Martin does not sell your personal information.",
          "This marketing site does not run Google Analytics or advertising pixels. Checkout on the Shopify store may use the tools named in the store privacy policy. We share an order with Shopify so the bag can be paid for and shipped. We do not sell that information.",
          "To ask us not to share your information for advertising, write info@mrmartin.com with the subject “Do not sell or share my personal information.” Include the email on your order so we can find it.",
          "California residents can use this page for that request. We will not discriminate against you for asking.",
        ]}
      />
    </PageShell>
  );
}

export function PrivacyPage() {
  return (
    <PageShell kicker="Our policies" title="Privacy Policy">
      <DocBody paragraphs={SITE_PRIVACY} />
      <h2 className="doc-split">Store checkout policy</h2>
      <DocBody paragraphs={PRIVACY} />
    </PageShell>
  );
}

export function RefundPage() {
  return (
    <PageShell kicker="Our policies" title="Refund policy">
      <DocBody paragraphs={REFUND} />
      <DocBody paragraphs={SITE_REFUND} />
    </PageShell>
  );
}

export function ShippingPage() {
  return (
    <PageShell kicker="Our policies" title="Shipping policy">
      <DocBody paragraphs={SHIPPING} />
      <p className="doc-aside">Shipping and tracking for a paid order are handled on the Shopify store.</p>
    </PageShell>
  );
}

export function TermsPage() {
  return (
    <PageShell kicker="Our policies" title="Terms of Service">
      <DocBody paragraphs={TERMS} />
      <DocBody paragraphs={SITE_TERMS} />
    </PageShell>
  );
}

export function CookiesPage() {
  return (
    <PageShell kicker="Our policies" title="Cookie Policy">
      <DocBody paragraphs={COOKIES} />
    </PageShell>
  );
}
