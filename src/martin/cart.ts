export type Line = {
  key: string;
  name: string;
  detail: string;
  price: number;
  qty: number;
  img: string;
};

const KEY = "mm-cart";

export function readCart(): Line[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    const parsed = raw ? (JSON.parse(raw) as Line[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeCart(lines: Line[]) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(lines));
}

export function withLine(lines: Line[], line: Omit<Line, "qty">) {
  const hit = lines.find((item) => item.key === line.key);
  if (!hit) return [...lines, { ...line, qty: 1 }];
  return lines.map((item) => (item.key === line.key ? { ...item, qty: item.qty + 1 } : item));
}
