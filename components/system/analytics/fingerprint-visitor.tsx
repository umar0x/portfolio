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

    console.log(
      `[fingerprint] visitor identified — event_id: ${data.event_id}, visitor_id: ${data.visitor_id}`,
    );

    identifyVisitorFromFingerprint(data.visitor_id);
  }, [data]);

  useEffect(() => {
    if (error) {
      console.warn("[fingerprint] identification failed:", error);
    }
  }, [error]);

  return null;
}
