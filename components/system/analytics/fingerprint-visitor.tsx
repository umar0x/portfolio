"use client";

import { useEffect } from "react";
import { useVisitorData } from "@fingerprint/react";

import { identifyVisitorFromFingerprint } from "@/lib/analytics/client";

/**
 * Identifies the visitor with Fingerprint on load, logs the identifiers to the
 * console, and mirrors the visitor id into PostHog as the distinct id.
 */
export function FingerprintVisitor() {
  const { data, error } = useVisitorData();

  useEffect(() => {
    if (!data?.visitor_id) return;

    const extra = data as unknown as Record<string, unknown>;
    identifyVisitorFromFingerprint(data.visitor_id, {
      confidence: typeof extra.confidence === "number" ? extra.confidence : undefined,
      visitorFound: typeof extra.visitorFound === "boolean" ? extra.visitorFound : undefined,
      incognito: typeof extra.incognito === "boolean" ? extra.incognito : undefined,
      firstSeenAt: typeof extra.firstSeenAt === "string" ? extra.firstSeenAt : undefined,
      lastSeenAt: typeof extra.lastSeenAt === "string" ? extra.lastSeenAt : undefined,
    });
  }, [data]);

  useEffect(() => {
    if (error) {
      console.warn("[fingerprint] identification failed:", error);
    }
  }, [error]);

  return null;
}
