"use client";

/**
 * PostHog client — dynamically imported.
 *
 * posthog-js weighs ~100KB gzipped and is pure telemetry, so it is fetched
 * on demand instead of shipping in the critical bundle. Every public call
 * funnels through `withPostHog`, which lazily imports the module and
 * serialises initialization; callers stay synchronous and fire-and-forget,
 * exactly as before — only the first capture waits on the fetch.
 */

let initialized = false;
let posthogPromise: Promise<typeof import("posthog-js").default | null> | null =
  null;

/**
 * Public PostHog key. Public API keys are designed to live in client code;
 * the env var exists so the deployment can be repointed without a code edit.
 */
const DEFAULT_POSTHOG_KEY = "phc_mnGhFTJPuVqwVK26zFsAxHREYpHqQp2PSQYpWWzvKaSf";

function getPostHogKey() {
  return process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() || DEFAULT_POSTHOG_KEY;
}

function resolvePostHogHost() {
  const host = process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim();

  // Direct API keeps analytics working on any static host — no proxy needed.
  if (!host || host === "/ingest") {
    return "https://us.i.posthog.com";
  }

  return host;
}

function getPostHogUiHost() {
  return (
    process.env.NEXT_PUBLIC_POSTHOG_UI_HOST?.trim() || "https://us.posthog.com"
  );
}

/** Load + initialize PostHog once in the browser. Resolves null on failure. */
function loadPostHog(): Promise<typeof import("posthog-js").default | null> {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!posthogPromise) {
    posthogPromise = import("posthog-js")
      .then(({ default: posthog }) => {
        if (!initialized) {
          posthog.init(getPostHogKey(), {
            api_host: resolvePostHogHost(),
            ui_host: getPostHogUiHost(),
            person_profiles: "identified_only",
            capture_pageview: false,
            capture_pageleave: true,
            persistence: "localStorage+cookie",
          });
          initialized = true;
        }
        return posthog;
      })
      .catch((error) => {
        // Telemetry must never break the page — degrade silently.
        console.warn("[posthog] failed to load:", error);
        return null;
      });
  }
  return posthogPromise;
}

/** Run `fn` with the PostHog singleton once it is available (fire-and-forget). */
function withPostHog(
  fn: (posthog: typeof import("posthog-js").default) => void,
) {
  if (typeof window === "undefined") return;
  void loadPostHog().then((posthog) => {
    if (posthog) fn(posthog);
  });
}

/** Attach the Fingerprint visitor id as the PostHog distinct id. */
export function identifyPostHogVisitor(visitorId: string) {
  withPostHog((posthog) => posthog.identify(visitorId));
}

export function capturePostHogPageView(path: string) {
  withPostHog((posthog) =>
    posthog.capture("$pageview", {
      $current_url: `${window.location.origin}${path}`,
      path,
    }),
  );
}

export function capturePostHogEvent(
  name: string,
  properties: Record<string, unknown> = {},
) {
  withPostHog((posthog) => posthog.capture(name, properties));
}

/**
 * Kept for API compatibility — initialization happens lazily inside
 * `withPostHog` now, so eager init is a no-op.
 */
export function initPostHog() {
  if (typeof window !== "undefined") void loadPostHog();
}
