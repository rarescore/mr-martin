export type Group = "A" | "B";

export type Signals = {
  iphone: boolean;
  highEnd: boolean;
  desktop: boolean;
  wifi: boolean;
  notifications: boolean;
  applePay: boolean;
  returning: boolean;
};

export type Profile = {
  visitorId: string;
  group: Group;
  returning: boolean;
  highIntent: boolean;
  priceBump: number;
  signals: Signals;
};

export type TrackEvent = {
  t: number;
  name: string;
  visitorId: string;
  group: Group;
  detail?: Record<string, unknown>;
};

const COOKIE = "mr_martin_vid";
const LOG = "mm-events";
const DAY = 24 * 60 * 60 * 1000;

function cookieValue() {
  const row = document.cookie.split("; ").find((part) => part.startsWith(COOKIE + "="));
  return row ? decodeURIComponent(row.slice(COOKIE.length + 1)) : "";
}

function parseCookie(raw: string): { visitorId: string; group: Group } | null {
  const [visitorId, group] = raw.split("|");
  if (!visitorId || (group !== "A" && group !== "B")) return null;
  return { visitorId, group };
}

function writeCookie(visitorId: string, group: Group) {
  const expires = new Date(Date.now() + 180 * DAY).toUTCString();
  document.cookie = `${COOKIE}=${encodeURIComponent(visitorId + "|" + group)}; path=/; expires=${expires}; SameSite=Lax`;
}

function signalsOf(returning: boolean): Signals {
  const ua = navigator.userAgent;
  const iphone = /iPhone/.test(ua);
  const connection = (navigator as Navigator & { connection?: { type?: string; effectiveType?: string } }).connection;
  const apple = window as Window & { ApplePaySession?: { canMakePayments: () => boolean } };
  return {
    iphone,
    highEnd: iphone && /OS 1[7-9]_/.test(ua),
    desktop: !/Mobi|Android|iPhone|iPad/.test(ua),
    wifi: Boolean(connection && (connection.type === "wifi" || connection.effectiveType === "4g")),
    notifications: typeof Notification !== "undefined" && Notification.permission === "granted",
    applePay: (() => {
      try {
        return Boolean(apple.ApplePaySession && apple.ApplePaySession.canMakePayments());
      } catch {
        return false;
      }
    })(),
    returning,
  };
}

export function loadProfile(): Profile {
  const saved = parseCookie(cookieValue());
  const returning = Boolean(saved);
  const visitorId = saved?.visitorId ?? Math.random().toString(36).slice(2, 12);
  const group: Group = saved?.group ?? (Math.random() < 0.5 ? "A" : "B");
  if (!saved) writeCookie(visitorId, group);
  const signals = signalsOf(returning);
  const highIntent = signals.highEnd || signals.desktop || signals.wifi || signals.applePay || signals.notifications;
  // Published prices match the catalog and the Shopify store. Do not add a bump here.
  const priceBump = 0;
  return { visitorId, group, returning, highIntent, priceBump, signals };
}

export function quote(base: number, bump: number) {
  return Math.round((base + bump) * 100) / 100;
}

export function readEvents(): TrackEvent[] {
  try {
    const raw = localStorage.getItem(LOG);
    const parsed = raw ? (JSON.parse(raw) as TrackEvent[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function logEvent(profile: Profile, name: string, detail?: Record<string, unknown>) {
  const next = [...readEvents(), { t: Date.now(), name, visitorId: profile.visitorId, group: profile.group, detail }].slice(-200);
  try {
    localStorage.setItem(LOG, JSON.stringify(next));
  } catch {
    // The in-memory debug handle still works for this page.
  }
  return next;
}

export function publishDebug(profile: Profile) {
  (window as Window & { mmDebug?: unknown }).mmDebug = {
    ...profile,
    events: readEvents,
  };
}
