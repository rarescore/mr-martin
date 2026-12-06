import { createServerFn } from "@tanstack/react-start";
import { validateSubmission } from "./form-validation";

export const sendForm = createServerFn({ method: "POST" })
  .validator(validateSubmission)
  .handler(async ({ data }) => {
    const { submitToProvider } = await import("./form-provider.server");
    return submitToProvider(data);
  });
