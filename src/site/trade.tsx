import { FormConsent } from "@/site/consent";
import { useFormSubmit } from "@/site/form-submit";
import { useEffect, useRef, useState, type FormEvent } from "react";

function SplitLine({ text }: { text: string }) {
  return (
    <span className="split-line">
      {Array.from(text).map((ch, i) =>
        ch === " " ? (
          <span key={i} className="sp">
            {" "}
          </span>
        ) : (
          <span key={`${ch}-${i}`} className="lt" data-ch={ch}>
            {ch}
          </span>
        ),
      )}
    </span>
  );
}

export function TradeSection() {
  const root = useRef<HTMLElement>(null);
  const white = useRef<HTMLDivElement>(null);
  const copy = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [ready, setReady] = useState(false);
  const [sent, setSent] = useState(false);
  const { submit, pending } = useFormSubmit();
  const [error, setError] = useState("");

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setReady(true);
          io.disconnect();
        }
      },
      { rootMargin: "900px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!ready) return;
    const vid = video.current;
    if (!vid) return;
    const play = () => {
      vid.play().catch(() => {});
    };
    vid.addEventListener("loadeddata", play);
    play();
    return () => vid.removeEventListener("loadeddata", play);
  }, [ready]);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const update = () => {
      frame = 0;
      const sticky = el.querySelector<HTMLElement>(".trade-sticky");
      const mobile = window.matchMedia("(max-width: 800px)").matches;
      const desktop = !mobile;
      const natural = desktop && (window.innerHeight <= 820 || (sticky?.offsetHeight ?? 0) > window.innerHeight + 2);
      el.dataset.natural = natural ? "true" : "false";
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - (sticky?.offsetHeight ?? window.innerHeight);
      const view = window.innerHeight;
      const p = reduce
        ? 1
        : mobile
          ? Math.min(1, Math.max(0, (view * 0.92 - rect.top) / (view * 0.7)))
          : total <= 0
            ? 1
            : Math.min(1, Math.max(0, -rect.top / total));
      const open = !mobile && natural ? 0 : reduce ? 1 : Math.min(1, p / 0.82);
      const cover = Math.max(0, 1 - open);
      if (white.current) {
        white.current.style.transformOrigin = "center center";
        white.current.style.transform = `scaleX(${cover})`;
        white.current.style.opacity = cover < 0.012 ? "0" : "1";
      }
      const shade = el.querySelector<HTMLElement>(".trade-shade");
      if (shade) shade.style.opacity = String(0.22 * cover);
      const panel = white.current?.getBoundingClientRect();
      copy.current?.querySelectorAll<HTMLElement>(".lt").forEach((letter) => {
        const box = letter.getBoundingClientRect();
        const mid = box.left + box.width * 0.5;
        const inside =
          cover >= 0.012 && panel ? mid >= panel.left && mid <= panel.right : false;
        letter.classList.toggle("is-light", !inside);
      });
      const invert = cover < 0.22;
      el.dataset.invert = invert ? "true" : "false";
      copy.current?.classList.toggle("is-invert", invert);
      const vid = video.current;
      if (vid) vid.style.transform = `scale(${1.08 - open * 0.06})`;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    const resize = new ResizeObserver(onScroll);
    if (copy.current) resize.observe(copy.current);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      resize.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") || "");
    const business = String(data.get("business") || "").trim();
    if (!business || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Business name and a real email.");
      return;
    }
    setError("");
    try {
      if (await submit("wholesale", event.currentTarget)) setSent(true);
    } catch (err) { setError(err instanceof Error ? err.message : "Submission failed. Try again."); }
  };

  return (
    <section className="trade" id="trade" ref={root}>
      <div className="trade-sticky">
        <video
          ref={video}
          className="trade-shot"
          muted
          loop
          playsInline
          preload="none"
          poster="/about/seeds-poster.jpg"
          src={ready ? "/about/seeds.mp4" : undefined}
        />
        <div className="trade-shade" />
        <div className="trade-white" ref={white} />
        <div className="trade-copy" ref={copy}>
          <p className="trade-for">
            <SplitLine text="FOR" />
          </p>
          <p className="trade-for trade-dist">
            <SplitLine text="DISTRIBUTORS" />
          </p>
          <h2>
            <SplitLine text="LET'S STOCK" />
            <SplitLine text="TOGETHER" />
          </h2>
          {sent ? (
            <p className="trade-thanks">Received. We'll write about the bags, the packs, and the route.</p>
          ) : (
            <form onSubmit={onSubmit}>
              <input name="business" placeholder="Business name" aria-label="Business name" required suppressHydrationWarning />
              <input name="name" placeholder="Your name" aria-label="Your name" autoComplete="name" suppressHydrationWarning />
              <input name="email" type="email" placeholder="Email" aria-label="Email" autoComplete="email" required suppressHydrationWarning />
              <input name="phone" type="tel" placeholder="Phone number" aria-label="Phone number" autoComplete="tel" suppressHydrationWarning />
              <input name="address" placeholder="Business address" aria-label="Business address" autoComplete="street-address" suppressHydrationWarning />
              <input name="city" placeholder="City" aria-label="City" suppressHydrationWarning />
              <select name="role" aria-label="I am a" defaultValue="store">
                <option value="store">A store</option>
                <option value="distributor">A distributor</option>
              </select>
              <input name="units" placeholder="Approximate units" aria-label="Approximate units" inputMode="numeric" suppressHydrationWarning />
              <textarea name="note" rows={3} placeholder="Tell us some more details" aria-label="Tell us some more details" suppressHydrationWarning />
              <FormConsent id="trade-consent">You may contact me about this wholesale inquiry.</FormConsent>
              {error ? <p className="trade-error">{error}</p> : null}
              <button type="submit" disabled={pending}>{pending ? "Sending…" : "Send"}</button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
