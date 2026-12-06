import type { FormSubmission } from "./form-validation";

export async function submitToProvider(data: FormSubmission): Promise<{ ok: boolean; message?: string }> {
  // Each destination must be an authenticated HTTPS integration that persists the
  // submission, registers the subscriber, or delivers the message before returning 2xx.
  const key = `MM_${data.kind.toUpperCase()}_WEBHOOK`;
  const endpoint = process.env[key];
  const secret = process.env[`${key}_TOKEN`];
  if (!endpoint || !secret) return { ok: false, message: "This form is temporarily unavailable. Please contact info@mrmartin.com." };
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" || url.username || url.password) throw new Error("Invalid endpoint");
    const response = await fetch(url, {
      method: "POST", redirect: "error", signal: AbortSignal.timeout(12000),
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${secret}` },
      body: JSON.stringify({ ...data, submittedAt: new Date().toISOString(), source: "mr-martin-storefront" }),
    });
    if (!response.ok) throw new Error("Provider refused submission");
    const result = await response.json() as { ok?: boolean };
    if (result.ok !== true) throw new Error("Submission not confirmed");
    return { ok: true };
  } catch {
    return { ok: false, message: "We couldn't confirm your submission. Please try again or email info@mrmartin.com." };
  }
}
