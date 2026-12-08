import type { FormSubmission } from "./form-validation";

async function postWebhook(endpoint: string, secret: string, data: FormSubmission) {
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
    return { ok: true as const };
  } catch {
    return { ok: false as const, message: "We couldn't confirm your submission. Please try again or email info@mrmartin.com." };
  }
}

async function saveToStore(data: FormSubmission) {
  const { put } = await import("@vercel/blob");
  const id = `${Date.now()}-${crypto.randomUUID()}`;
  await put(`forms/${data.kind}/${id}.json`, JSON.stringify({ ...data, submittedAt: new Date().toISOString(), source: "mr-martin-storefront" }), {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
  });
}

export async function submitToProvider(data: FormSubmission): Promise<{ ok: boolean; message?: string }> {
  // Each destination must be an authenticated HTTPS integration that persists the
  // submission, registers the subscriber, or delivers the message before returning 2xx.
  const key = `MM_${data.kind.toUpperCase()}_WEBHOOK`;
  const endpoint = process.env[key];
  const secret = process.env[`${key}_TOKEN`];
  if (endpoint && secret) return postWebhook(endpoint, secret, data);
  if (!process.env.BLOB_READ_WRITE_TOKEN) return { ok: false, message: "This form is temporarily unavailable. Please contact info@mrmartin.com." };
  try {
    await saveToStore(data);
    return { ok: true };
  } catch {
    return { ok: false, message: "We couldn't confirm your submission. Please try again or email info@mrmartin.com." };
  }
}
