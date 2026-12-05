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
  const [lead, ...rest] = ARTICLES;
  if (!lead) {
    return (
      <PageShell kicker="Articles" title="Sunflower notes">
        <p>No notes yet.</p>
      </PageShell>
    );
  }
  return (
    <PageShell ink>
      <header className="journal-hero">
        <p>Notes on the seed</p>
        <h1>Every seed has a note.</h1>
      </header>
      <a className="journal-feature" href={`/articles/${lead.slug}`}>
        <p className="journal-aside journal-aside-l">
          <b>{lead.minutes} min read</b>
          <span>Short enough to finish with the bag.</span>
          <i />
        </p>
        <img src={lead.cover} alt={lead.alt || lead.title} />
        <p className="journal-aside journal-aside-r">
          <i />
          <b>Start here</b>
          <span>{lead.title}</span>
        </p>
      </a>
      <ol className="journal-index">
        {rest.map((post, index) => (
          <li key={post.slug}>
            <a href={`/articles/${post.slug}`}>
              <span>{String(index + 2).padStart(2, "0")}</span>
              <strong>{post.title}</strong>
              <em>{post.minutes} min</em>
            </a>
          </li>
        ))}
      </ol>
    </PageShell>
  );
}

export function ArticlePage({ slug }: { slug: string }) {
  const post = ARTICLES.find((item) => item.slug === slug);
  if (!post) {
    return (
      <PageShell kicker="Articles" title="That note is not here.">
        <p><a href="/journal">Back to the articles</a></p>
      </PageShell>
    );
  }
  return (
    <PageShell kicker="Articles" title={post.title} lede={`${post.author} · ${post.minutes} min read`}>
      <figure className="article-cover">
        <img src={post.cover} alt={post.alt} />
      </figure>
      <div className="article-body" dangerouslySetInnerHTML={{ __html: post.body }} />
      <p className="doc-aside">Not medical advice. Ingredients and nutrition figures are the ones printed on the bag.</p>
      {post.shop ? <aside className="article-shop" dangerouslySetInnerHTML={{ __html: post.shop }} /> : null}
      {post.related ? <section className="article-related" dangerouslySetInnerHTML={{ __html: post.related }} /> : null}
    </PageShell>
  );
}

export function ContactPage() {
  const { sent, setSent, error, setError } = useSent();
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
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
    setSent(true);
  };
  return (
    <PageShell plain>
      <div className="contact">
        <header className="contact-hero">
          <p>Contact us</p>
          <h1>Write the roast.</h1>
        </header>
        <div className="contact-grid">
          <aside className="contact-facts">
            <a href="tel:+18183619999">
              <span>01</span>
              <b>Call</b>
              <em>(818) 361-9999</em>
            </a>
            <a href="mailto:info@mrmartin.com">
              <span>02</span>
              <b>Email</b>
              <em>info@mrmartin.com</em>
            </a>
            <p>
              <span>03</span>
              <b>The office</b>
              <em>
                Mr. Martin, Inc.
                <br />
                622 Glenoaks Blvd
                <br />
                San Fernando, CA 91340
              </em>
            </p>
            <a className="contact-wholesale" href="/#trade">
              Stores and pallets use the wholesale form.
            </a>
          </aside>
          {sent ? (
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
              <FormConsent id="contact-consent">
                You can reply to me about this message. Only the name, email, and message on this form.
              </FormConsent>
              {error ? <p className="site-error">{error}</p> : null}
              <button type="submit">Send</button>
            </form>
          )}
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
