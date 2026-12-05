import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/site/pages";
import { pageMeta } from "@/site/meta";

export const Route = createFileRoute("/privacy")({
  head: () =>
    pageMeta("Privacy Policy", "How Mr. Martin, Inc. handles information on this site and at checkout.", "/og.jpg", {
      path: "/privacy",
    }),
  component: PrivacyPage,
});
