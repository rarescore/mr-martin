import { useFormSubmit } from "@/site/form-submit";
import { useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { FLAVORS } from "@/martin/data";
import { FAQS } from "./copy";
import ARTICLES from "./articles.json";
import { FormConsent } from "./consent";
import { PageShell } from "./shell";

function useSent() {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  return { sent, setSent, error, setError };
}

function journalDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
    .format(new Date(iso))
    .toUpperCase();
}

export function JournalPage() {
  const [filter, setFilter] = useState("All");
  const categories = ["All", ...Array.from(new Set(ARTICLES.map((post) => post.category)))];
  const pool = filter === "All" ? ARTICLES : ARTICLES.filter((post) => post.category === filter);
  const featured = pool[0];
  const rest = pool.slice(1);
  return (
    <PageShell journal>
      {featured ? (
        <article className="haven-feature">
          <div>
            <p className="haven-kicker">{filter === "All" ? "New" : featured.category} · {featured.minutes} min read</p>
            <h1>{featured.title}</h1>
            <a className="haven-read" href={`/articles/${featured.slug}`}>Read now</a>
            <div className="haven-pills">
              <span>{featured.category}</span>
              <span aria-hidden="true">·</span>
              <time dateTime={featured.dateModified}>{journalDate(featured.dateModified)}</time>
            </div>
          </div>
          <a href={`/articles/${featured.slug}`} className="haven-photo">
            {featured.cover ? <img src={featured.cover} alt={featured.alt} width={featured.coverWidth} height={featured.coverHeight} /> : null}
          </a>
        </article>
      ) : (
        <p className="haven-empty">Nothing in that category yet.</p>
      )}
      <div className="haven-filters" role="tablist" aria-label="Article categories">
        {categories.map((category) => (
          <button key={category} type="button" role="tab" aria-selected={filter === category} data-on={filter === category} onClick={() => setFilter(category)}>
            {category}
          </button>
        ))}
      </div>
      <div className="haven-list">
        {rest.map((post) => (
          <a key={post.slug} className="haven-row" href={`/articles/${post.slug}`}>
            <div>
              <h2>{post.title}</h2>
              <p>{post.category} · <time dateTime={post.dateModified}>{journalDate(post.dateModified)}</time> · {post.minutes} min read</p>
            </div>
            {post.cover ? <img src={post.cover} alt="" width={post.coverWidth} height={post.coverHeight} loading="lazy" decoding="async" /> : null}
          </a>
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
      <p className="contact-thanks">Got it. We'll write back from <a href="mailto:info@mrmartin.com">info@mrmartin.com</a>.</p>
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
    <PageShell plain white>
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
          <address>Mr. Martin, Inc.<br /><a href="https://maps.google.com/?q=622+Glenoaks+Blvd,+San+Fernando,+CA+91340">622 Glenoaks Blvd<br />San Fernando, CA 91340</a></address>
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
            <a href="https://maps.google.com/?q=622+Glenoaks+Blvd,+San+Fernando,+CA+91340">
              622 Glenoaks Blvd
              <br />
              San Fernando, CA 91340
            </a>
          </address>
        </div>
      </div>
    </PageShell>
  );
}

export function FaqPage() {
  return (
    <PageShell kicker="FAQs" title="Before you write us." white>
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

function CompanyCard() {
  return (
    <address className="policy-card">
      <p>Mr. Martin, Inc.</p>
      <a href="https://maps.google.com/?q=622+Glenoaks+Blvd,+San+Fernando,+CA+91340">622 Glenoaks Blvd, San Fernando, CA 91340</a>
      <a href="tel:+18183619999">(818) 361-9999</a>
      <a href="mailto:info@mrmartin.com">info@mrmartin.com</a>
    </address>
  );
}

function Policy({
  title,
  sections,
}: {
  title: string;
  sections: { heading: string; body: ReactNode }[];
}) {
  return (
    <PageShell kicker="Our policies" title={title} white>
      <div className="policy">
        <CompanyCard />
        {sections.map((section) => (
          <section key={section.heading}>
            <h2>{section.heading}</h2>
            {section.body}
          </section>
        ))}
      </div>
    </PageShell>
  );
}

export function DoNotSellPage() {
  return (
    <Policy
      title="Do not sell my personal information"
      sections={[
        {
          heading: "We do not sell it",
          body: <p>Mr. Martin does not sell personal information, and we do not share it for cross-context advertising.</p>,
        },
        {
          heading: "How to ask",
          body: (
            <p>
              Email <a href="mailto:info@mrmartin.com?subject=Do%20not%20sell%20or%20share%20my%20personal%20information">info@mrmartin.com</a> with
              the subject “Do not sell or share my personal information.” Include the email on the order so we can find it.
              California residents can use this page for that request. We will not treat you differently for asking.
            </p>
          ),
        },
      ]}
    />
  );
}

export function PrivacyPage() {
  return (
    <Policy
      title="Privacy Policy"
      sections={[
        {
          heading: "These pages",
          body: <p>This site collects only what you type into a form, and the cookie choice saved in this browser. We do not sell that information.</p>,
        },
        {
          heading: "Orders",
          body: <p>Payment and shipping are completed on the Shopify store, not on these pages. Shopify’s own privacy policy covers that checkout.</p>,
        },
        {
          heading: "Your request",
          body: (
            <p>
              To ask what we have, or to correct or delete it, email <a href="mailto:info@mrmartin.com">info@mrmartin.com</a>.
              Cookie choices are under <a href="/cookies">Cookie Policy</a>.
            </p>
          ),
        },
      ]}
    />
  );
}

export function RefundPage() {
  return (
    <Policy
      title="Returns and refunds"
      sections={[
        {
          heading: "10 days",
          body: <p>You have 10 days after you receive the order to ask for a return. Opened food cannot be returned.</p>,
        },
        {
          heading: "What we can take back",
          body: <p>The bag must be unused, in the condition you received it, in the original packaging, with proof of purchase.</p>,
        },
        {
          heading: "How to start",
          body: (
            <p>
              Email <a href="mailto:info@mrmartin.com">info@mrmartin.com</a> before you send anything back. A bag sent without a yes from us is not accepted.
              If it is damaged or the wrong item, write as soon as you open it.
            </p>
          ),
        },
        {
          heading: "The refund",
          body: <p>If we accept it, the refund goes to the original payment method, usually within 10 business days of that approval. The store where you paid issues it. Banks can take longer to show it.</p>,
        },
      ]}
    />
  );
}

export function ShippingPage() {
  return (
    <Policy
      title="Shipping policy"
      sections={[
        {
          heading: "Processing",
          body: <p>Orders are processed within 2–3 business days. We do not ship on weekends or holidays. A busy week can add a few days. If the delay is long, we will email or call.</p>,
        },
        {
          heading: "Tracking",
          body: <p>You get a shipment email with the tracking number once it leaves. The number is usually active within 24 hours.</p>,
        },
        {
          heading: "Customs",
          body: <p>Duties, tariffs, and taxes charged in delivery are the buyer’s. Mr. Martin does not pay those.</p>,
        },
        {
          heading: "Damage in transit",
          body: (
            <p>
              Keep the packaging and email <a href="mailto:info@mrmartin.com">info@mrmartin.com</a>. We will tell you whether the claim goes to the carrier.
            </p>
          ),
        },
      ]}
    />
  );
}

export function TermsPage() {
  return (
    <Policy
      title="Terms of Service"
      sections={[
        {
          heading: "This site",
          body: <p>“We” means Mr. Martin, Inc. Using the site means you accept these terms. If you do not, do not use the site.</p>,
        },
        {
          heading: "Orders",
          body: <p>A purchase is completed on the Shopify store. The terms you accept at that checkout cover the order. We can refuse or limit an order, and prices can change.</p>,
        },
        {
          heading: "Age",
          body: <p>You must be the age of majority where you live, or have a parent’s consent.</p>,
        },
        {
          heading: "Returns and privacy",
          body: (
            <p>
              Returns follow the <a href="/refund">returns and refunds</a> policy. Personal information follows the <a href="/privacy">privacy policy</a>.
            </p>
          ),
        },
        {
          heading: "The pages",
          body: <p>Product photos and the Mr. Martin name belong to Mr. Martin, Inc. Nothing here is medical or nutrition advice. The bag you buy is the label that counts. The site is provided as is.</p>,
        },
        {
          heading: "California",
          body: <p>These pages are governed by California law. We can update these terms by posting the new version here.</p>,
        },
      ]}
    />
  );
}

export function CookiesPage() {
  return (
    <Policy
      title="Cookie Policy"
      sections={[
        {
          heading: "Necessary",
          body: <p>One cookie remembers your choice in this browser. The site works if that is the only one. It is not sold.</p>,
        },
        {
          heading: "Optional",
          body: <p>If you allow it, the site font loads. If you do not, it does not. These pages do not run advertising or analytics cookies.</p>,
        },
        {
          heading: "Change it",
          body: (
            <p>
              Open cookie settings any time. The same control is in the footer.
              <br />
              <button type="button" className="policy-settings" onClick={() => window.dispatchEvent(new Event("mm-open-consent"))}>
                Cookie settings
              </button>
            </p>
          ),
        },
      ]}
    />
  );
}
