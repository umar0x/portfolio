"use client";

import posthog from "posthog-js";

const isPostHogConfigured = Boolean(
  process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim() &&
    process.env.NEXT_PUBLIC_POSTHOG_HOST?.trim(),
);

export function identifyPostHogVisitor(
  visitorId: string,
  options?: Parameters<typeof posthog.identify>[1],
) {
  if (isPostHogConfigured) posthog.identify(visitorId, options);
}

export function capturePostHogEvent(
  name: string,
  properties: Record<string, unknown> = {},
) {
  if (isPostHogConfigured) posthog.capture(name, properties);
}

export function capturePostHogException(error: unknown) {
  if (isPostHogConfigured) posthog.captureException(error);
}
