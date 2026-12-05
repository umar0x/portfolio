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
    capture_pageview: true, // route changes included
    capture_pageleave: true, // exit events for accurate time-on-page
    autocapture: true, // element clicks, form submits
    rageclick: false, // not needed on a reading site
    persistence: "localStorage+cookie",
    disable_session_recording: true,
    debug: process.env.NODE_ENV === "development",
  });
}
