import posthog from "posthog-js";

const projectToken = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim();
const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

function requirePostHogConfiguration(variableName: string) {
  if (process.env.NODE_ENV !== "production") {
    throw new Error(
      `${variableName} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${variableName} is configured`,
    );
  }
}

if (!projectToken) {
  requirePostHogConfiguration("NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN");
} else if (!host) {
  requirePostHogConfiguration("NEXT_PUBLIC_POSTHOG_HOST");
} else {
  posthog.init(projectToken, {
    api_host: host,
    defaults: "2026-01-30",
    capture_exceptions: true,
    debug: process.env.NODE_ENV === "development",
  });
}
