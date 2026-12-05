"use client";

import { capturePostHogEvent } from "./posthog";
import { identifyPostHogVisitor } from "./posthog";

export interface FingerprintSignals {
  confidence?: number;
  visitorFound?: boolean;
  incognito?: boolean;
  firstSeenAt?: string;
  lastSeenAt?: string;
}

export function identifyVisitorFromFingerprint(
  visitorId: string,
  signals: FingerprintSignals = {},
): void {
  identifyPostHogVisitor(visitorId, {
    $set: {
      fp_visitor_id: visitorId,
      ...(signals.confidence != null ? { fp_confidence: signals.confidence } : {}),
      ...(signals.visitorFound != null ? { fp_visitor_found: signals.visitorFound } : {}),
      ...(signals.incognito != null ? { fp_incognito: signals.incognito } : {}),
      ...(signals.firstSeenAt ? { fp_first_seen_at: signals.firstSeenAt } : {}),
      ...(signals.lastSeenAt ? { fp_last_seen_at: signals.lastSeenAt } : {}),
    },
  });
  capturePostHogEvent("visitor_identified", {
    visitor_id: visitorId,
    ...signals,
  });
}
