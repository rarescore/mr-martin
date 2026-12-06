import { useRef, useState } from "react";
import { sendForm } from "./form-server";
import type { FormKind } from "./form-validation";

export function useFormSubmit() {
  const locked = useRef(false);
  const [pending, setPending] = useState(false);
  async function submit(kind: FormKind, form: HTMLFormElement, extra: Record<string, string> = {}) {
    if (locked.current) return false;
    const fields = { ...Object.fromEntries(Array.from(new FormData(form), ([k, v]) => [k, String(v)])), ...extra };
    locked.current = true; setPending(true);
    try {
      const result = await sendForm({ data: { kind, fields } });
      if (!result.ok) throw new Error(result.message ?? "Submission failed.");
      return true;
    } finally { locked.current = false; setPending(false); }
  }
  return { submit, pending };
}
