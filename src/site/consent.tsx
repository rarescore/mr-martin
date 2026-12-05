import { useEffect, useState, type ReactNode } from "react";

const KEY = "mm-consent";
const FONT =
  "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght,SOFT,WONK@0,9..144,100..900,0..100,0..1;1,9..144,100..900,0..100,0..1&display=swap";

function loadFonts() {
  if (document.querySelector("link[data-mm-fonts]")) return;
  const pre = document.createElement("link");
  pre.rel = "preconnect";
  pre.href = "https://fonts.googleapis.com";
  pre.dataset.mmFonts = "1";
  const pre2 = document.createElement("link");
  pre2.rel = "preconnect";
  pre2.href = "https://fonts.gstatic.com";
  pre2.crossOrigin = "anonymous";
  pre2.dataset.mmFonts = "1";
  const sheet = document.createElement("link");
  sheet.rel = "stylesheet";
  sheet.href = FONT;
  sheet.dataset.mmFonts = "1";
  document.head.append(pre, pre2, sheet);
}

function unloadFonts() {
  document.querySelectorAll("[data-mm-fonts]").forEach((node) => node.remove());
}

export function FormConsent({ id, children }: { id: string; children: ReactNode }) {
  return (
    <div className="consent-check">
      <input id={id} name="consent" type="checkbox" required />
      <span>
        <label htmlFor={id}>{children}</label>{" "}
        <a href="/privacy">Privacy Policy</a>.
      </span>
    </div>
  );
}

export function ConsentBanner() {
  const [choice, setChoice] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    setChoice(saved);
    if (saved === "optional") loadFonts();
    setReady(true);
    const open = () => {
      localStorage.removeItem(KEY);
      unloadFonts();
      setChoice(null);
    };
    window.addEventListener("mm-open-consent", open);
    return () => window.removeEventListener("mm-open-consent", open);
  }, []);

  function choose(next: "necessary" | "optional") {
    localStorage.setItem(KEY, next);
    setChoice(next);
    if (next === "optional") loadFonts();
    else unloadFonts();
  }

  if (!ready || choice) return null;

  return (
    <div className="consent" role="dialog" aria-labelledby="consent-title" aria-describedby="consent-body">
      <div>
        <p id="consent-title">Cookies on this site</p>
        <p id="consent-body">
          Necessary only is the default. We do not run analytics. Allowing optional cookies loads the Fraunces typeface from Google
          Fonts, which sends your IP address to Google.{" "}
          <a href="/cookies">Cookie Policy</a>
        </p>
      </div>
      <div className="consent-actions">
        <button type="button" onClick={() => choose("necessary")}>
          Necessary only
        </button>
        <button type="button" className="consent-yes" onClick={() => choose("optional")}>
          Allow fonts
        </button>
      </div>
    </div>
  );
}
