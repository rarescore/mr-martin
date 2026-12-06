export type Line = {
  key: string;
  name: string;
  detail: string;
  price: number;
  qty: number;
  img: string;
  group?: "A" | "B";
  signals?: string;
};

const KEY = "mm-cart";

export function readCart(): Line[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Line[]) : [];
    return Array.isArray(parsed) ? parsed.filter(line => line && typeof line.key === "string" && typeof line.name === "string" && typeof line.detail === "string" && typeof line.img === "string" && Number.isFinite(line.price) && Number.isInteger(line.qty) && line.qty > 0 && line.qty <= 99) : [];
  } catch {
    return [];
  }
}

export function writeCart(lines: Line[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(lines));
  } catch {
    // Storage may be disabled or full; the in-memory cart still works.
  }
}

export function withLine(lines: Line[], line: Omit<Line, "qty">) {
  const hit = lines.find((item) => item.key === line.key);
  if (!hit) return [...lines, { ...line, qty: 1 }];
  return lines.map((item) => (item.key === line.key ? { ...item, qty: Math.min(99, item.qty + 1) } : item));
}
