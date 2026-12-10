import { useFormSubmit } from "@/site/form-submit";
import { useState, type FormEvent } from "react";
import { SOCIAL } from "./copy";
import { FormConsent } from "./consent";

const MENU = [
  ["Home", "/"],
  ["Shop", "/shop"],
  ["About", "/about"],
  ["Articles", "/journal"],
  ["Contact us", "/contact"],
];

const FAQ = [
  ["FAQs", "/faqs"],
  ["Contact us", "/contact"],
];

const POLICIES = [
  ["Privacy Policy", "/privacy"],
  ["Terms of Service", "/terms"],
  ["Cookie Policy", "/cookies"],
  ["Returns & refunds", "/refund"],
  ["Shipping Policy", "/shipping"],
];

function SocialIcon({ name }: { name: string }) {
  if (name === "Instagram") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.6" />
        <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
      </svg>
    );
  }
  if (name === "Facebook") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M14 9h3V6h-3c-2.2 0-4 1.8-4 4v2H8v3h2v7h3v-7h2.6l.4-3H13v-2c0-.6.4-1 1-1z"
          fill="currentColor"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M14.2 4.2c.5 1.8 1.8 3.1 3.6 3.6v2.4c-1.2 0-2.3-.4-3.2-1v6.6c0 3-2.4 5.2-5.4 5.2S3.8 18.8 3.8 15.8s2.4-5.2 5.4-5.2c.3 0 .6 0 .9.1v2.6c-.3-.1-.6-.2-.9-.2-1.6 0-2.8 1.2-2.8 2.7s1.2 2.7 2.8 2.7 2.8-1.2 2.8-2.7V4.2h2.2z"
        fill="currentColor"
      />
    </svg>
  );
}

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const { submit, pending } = useFormSubmit();
  const [error, setError] = useState("");
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    if (!event.currentTarget.elements.namedItem("consent")) return;
    const box = event.currentTarget.elements.namedItem("consent");
    if (!(box instanceof HTMLInputElement) || !box.checked) return;
    try {
      if (await submit("newsletter", event.currentTarget)) setSent(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Submission failed. Try again."); }
  };
  return (
    <footer className="site-foot" id="foot" data-nav="light">
      <div className="site-foot-grid">
        <div className="site-foot-menu">
          <p className="site-foot-label">Menu</p>
          <ul>
            {MENU.map(([label, href]) => (
              <li key={label}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="site-foot-faq">
          <p className="site-foot-label">FAQ</p>
          <ul>
            {FAQ.map(([label, href]) => (
              <li key={label}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="site-foot-policies">
          <p className="site-foot-label">Our policies</p>
          <ul>
            {POLICIES.map(([label, href]) => (
              <li key={label}>
                <a href={href}>{label}</a>
              </li>
            ))}
          </ul>
        </div>
        <div className="site-foot-news">
          <p className="site-foot-label">Sign up and save</p>
          <p>We'll let you know about new products and special offers!</p>
          {sent ? (
            <p className="site-foot-thanks">You're on the list.</p>
          ) : (
            <form onSubmit={onSubmit}>
              <div className="site-foot-email">
                <label className="sr-only" htmlFor="foot-email">
                  Enter your email
                </label>
                <input
                  id="foot-email"
                  name="email"
                  type="email"
                  required
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  suppressHydrationWarning
                />
                <button type="submit" disabled={pending} aria-label="Subscribe">
                  →
                </button>
              </div>
              <FormConsent id="foot-consent">
                Email me about new products and offers. Only this email address.
              </FormConsent>
              {error && <p role="alert" className="site-error">{error}</p>}
            </form>
          )}
          <div className="site-social">
            {SOCIAL.map((item) => (
              <a key={item.name} href={item.href} target="_blank" rel="noreferrer" aria-label={item.name}>
                <SocialIcon name={item.name} />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className="site-foot-base">
        <a className="site-foot-brand" href="/">
          <img className="logo" src="/logo.webp" alt="" />
          <span>Mr. Martin</span>
        </a>
        <div className="site-foot-legal">
          <div className="site-foot-contact">
            <p>Mr. Martin, Inc.</p>
            <p>
              <span>Address:</span>{" "}
              <a href="https://maps.google.com/?q=622+Glenoaks+Blvd,+San+Fernando,+CA+91340">
                622 Glenoaks Blvd, San Fernando, CA 91340
              </a>
            </p>
            <p>
              <span>Email:</span>{" "}
              <a href="mailto:info@mrmartin.com">info@mrmartin.com</a>
            </p>
            <p>
              <span>Office phone number:</span>{" "}
              <a href="tel:+18183619999">(818) 361-9999</a>
            </p>
          </div>
          <button
            type="button"
            className="cookie-settings"
            onClick={() => window.dispatchEvent(new Event("mm-open-consent"))}
          >
            Cookie settings
          </button>
        </div>
      </div>
      <p className="site-credit">
        <a href="https://usscallister.org" target="_blank" rel="noreferrer">
          Website by USSCALLISTER
        </a>
      </p>
    </footer>
  );
}
