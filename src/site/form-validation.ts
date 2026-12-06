export type FormKind = "contact" | "wholesale" | "newsletter" | "notify";
export type FormSubmission = { kind: FormKind; fields: Record<string, string> };
const allowed: Record<FormKind, string[]> = {
  contact: ["name", "email", "message", "consent"],
  wholesale: ["business", "name", "email", "phone", "address", "city", "role", "units", "note", "consent"],
  newsletter: ["email", "consent"],
  notify: ["email", "consent", "product"],
};
export function validateSubmission(input: unknown): FormSubmission {
  if (!input || typeof input !== "object") throw new Error("Invalid submission.");
  const { kind, fields } = input as FormSubmission;
  if (!Object.hasOwn(allowed, kind) || !fields || typeof fields !== "object" || Array.isArray(fields)) throw new Error("Invalid submission.");
  const clean: Record<string, string> = {};
  for (const [key, value] of Object.entries(fields)) {
    if (!allowed[kind].includes(key) || typeof value !== "string" || value.length > (key === "message" || key === "note" ? 5000 : 300)) throw new Error("Invalid form field.");
    clean[key] = value.trim();
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean.email ?? "") || clean.email.length > 254) throw new Error("Enter a valid email.");
  if (clean.consent !== "on" && clean.consent !== "yes") throw new Error("Please accept the consent checkbox.");
  if (kind === "contact" && (!clean.name || !clean.message)) throw new Error("Name and message are required.");
  if (kind === "wholesale" && !clean.business) throw new Error("Business name is required.");
  if (kind === "notify" && !clean.product) throw new Error("Product is required.");
  return { kind, fields: clean };
}
