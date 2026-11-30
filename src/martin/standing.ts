export type Cadence = "once" | "week" | "month";

export type Standing = {
  email: string;
  flavorId: string;
  flavor: string;
  pack: string;
  cadence: "week" | "month";
  price: number;
  at: number;
};

const KEY = "mm-standing";

export function standingPrice(price: number, cadence: Cadence) {
  const rate = cadence === "week" ? 0.92 : cadence === "month" ? 0.88 : 1;
  return Math.round(price * rate * 100) / 100;
}

export function readStanding(): Standing[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Standing[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveStanding(order: Omit<Standing, "at">) {
  const next = [
    { ...order, at: Date.now() },
    ...readStanding().filter(
      (item) => !(item.email === order.email && item.flavorId === order.flavorId && item.cadence === order.cadence),
    ),
  ].slice(0, 12);
  window.localStorage.setItem(KEY, JSON.stringify(next));
  return next[0];
}
