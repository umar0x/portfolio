"use client";

import {
  capturePostHogPageView,
  identifyPostHogVisitor,
  initPostHog,
} from "./posthog";

const PAGEVIEW_DEBOUNCE_MS = 800;

let lastPageViewPath = "";
let lastPageViewAt = 0;

export function trackPageView(path: string): void {
  const now = Date.now();
  if (
    path === lastPageViewPath &&
    now - lastPageViewAt < PAGEVIEW_DEBOUNCE_MS
  ) {
    return;
  }

  lastPageViewPath = path;
  lastPageViewAt = now;

  initPostHog();
  capturePostHogPageView(path);
}

/**
 * Identify the visitor in PostHog using the Fingerprint visitor id —
 * a stable, high-confidence device identity instead of a random UUID.
 */
export function identifyVisitorFromFingerprint(visitorId: string): void {
  initPostHog();
  identifyPostHogVisitor(visitorId);
}
