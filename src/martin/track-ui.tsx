import { useRouterState } from "@tanstack/react-router";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { loadProfile, logEvent, publishDebug, quote, type Profile } from "./track";

const TrackContext = createContext<{ bump: number; profile: Profile | null; quote: (base: number) => number }>({
  bump: 0,
  profile: null,
  quote: (base) => base,
});

export function useTrack() {
  return useContext(TrackContext);
}

export function TrackProvider({ children }: { children: ReactNode }) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const path = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    const next = loadProfile();
    setProfile(next);
    publishDebug(next);
    document.body.classList.add(next.returning ? "returning-visitor" : "new-visitor");
    document.body.classList.add(next.group === "B" ? "group-b" : "group-a");
    if (next.signals.applePay) document.body.classList.add("has-apple-pay");
    logEvent(next, "visit", { path: window.location.pathname, highIntent: next.highIntent, bump: next.priceBump });
  }, []);

  useEffect(() => {
    if (!profile) return;
    logEvent(profile, "view", { path });
  }, [path, profile]);

  const bump = profile?.priceBump ?? 0;
  return (
    <TrackContext.Provider value={{ bump, profile, quote: (base) => quote(base, bump) }}>
      {children}
      <TrackChrome profile={profile} />
    </TrackContext.Provider>
  );
}

function TrackChrome({ profile }: { profile: Profile | null }) {
  const [urgency, setUrgency] = useState(false);
  const [exit, setExit] = useState(false);
  const [upsell, setUpsell] = useState(false);

  useEffect(() => {
    if (!profile) return;
    const timer = window.setTimeout(() => {
      if (sessionStorage.getItem("mm-urgency")) return;
      if (!document.querySelector(".product-buy, .buy-row")) return;
      sessionStorage.setItem("mm-urgency", "1");
      setUrgency(true);
      logEvent(profile, "urgency");
    }, 45000);
    return () => window.clearTimeout(timer);
  }, [profile]);

  useEffect(() => {
    if (!profile || profile.returning) return;
    const onOut = (event: MouseEvent) => {
      if (sessionStorage.getItem("mm-exit")) return;
      if (event.clientY > 10) return;
      sessionStorage.setItem("mm-exit", "1");
      setExit(true);
      logEvent(profile, "exit");
    };
    document.addEventListener("mouseout", onOut);
    return () => document.removeEventListener("mouseout", onOut);
  }, [profile]);

  useEffect(() => {
    const onAdd = (event: Event) => {
      const detail = (event as CustomEvent<{ count?: number }>).detail;
      if (!profile || (detail?.count ?? 1) !== 1 || document.querySelector(".mm-upsell")) return;
      setUpsell(true);
      logEvent(profile, "upsell");
    };
    window.addEventListener("mm-add", onAdd);
    return () => window.removeEventListener("mm-add", onAdd);
  }, [profile]);

  if (!profile) return null;

  return (
    <>
      {urgency ? (
        <p className="mm-urgency">
          The three-bag pack is the one most people keep.
          <button type="button" onClick={() => setUrgency(false)} aria-label="Dismiss">×</button>
        </p>
      ) : null}
      {exit ? (
        <div className="mm-exit" role="dialog" aria-modal="true" aria-label="Before you go">
          <div>
            <h2>Before you go</h2>
            <p>Have you seen the new bundle?</p>
            <button type="button" onClick={() => setExit(false)}>Keep looking</button>
          </div>
        </div>
      ) : null}
      {upsell ? (
        <aside className="mm-upsell">
          <strong>Make it three bags?</strong>
          <p>Most people who start with one come back for the three-bag pack.</p>
          <button type="button" onClick={() => setUpsell(false)}>Not now</button>
        </aside>
      ) : null}
    </>
  );
}

export function noteAdd(count: number) {
  window.dispatchEvent(new CustomEvent("mm-add", { detail: { count } }));
}
