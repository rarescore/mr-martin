import { useFormSubmit } from "@/site/form-submit";
import { useState, type FormEvent } from "react";
import { FormConsent } from "@/site/consent";

export function SoonNote({ id, name }: { id: string; name: string }) {
  const [sent, setSent] = useState(false);
  const { submit, pending } = useFormSubmit();
  const [error, setError] = useState("");
  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") || "");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return;
    const box = event.currentTarget.elements.namedItem("consent");
    if (!(box instanceof HTMLInputElement) || !box.checked) return;
    try {
      if (await submit("notify", event.currentTarget, { product: name })) setSent(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Submission failed. Try again."); }
  };
  if (sent) {
    return <p className="soon-thanks">We'll email you when {name} is out.</p>;
  }
  return (
    <form className="soon" onSubmit={onSubmit}>
      <p className="price">Coming soon</p>
      <div className="soon-row">
        <label className="sr-only" htmlFor={`soon-${id}`}>
          Email for {name}
        </label>
        <input
          id={`soon-${id}`}
          name="email"
          type="email"
          required
          placeholder="Email"
          autoComplete="email"
        />
        <button type="submit" disabled={pending}>{pending ? "Sending…" : "Notify me"}</button>
      </div>
      <FormConsent id={`soon-consent-${id}`}>
        Email me when {name} is out. Only this address.
      </FormConsent>
      {error && <p role="alert" className="site-error">{error}</p>}
    </form>
  );
}
