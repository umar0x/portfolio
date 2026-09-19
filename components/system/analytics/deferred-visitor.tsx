"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

import {
  FINGERPRINT_API_KEY,
  FINGERPRINT_REGION,
} from "@/lib/analytics/fingerprint";

/**
 * Defers the Fingerprint identification subtree until the page is idle.
 *
 * Identification is background telemetry: nothing on the page depends on it,
 * so it must not compete with first paint or hydration for bandwidth or the
 * main thread. The chunk (provider + agent) is imported via next/dynamic
 * with ssr:false and only *mounted* once the browser reports idle time —
 * requestIdleCallback where available, a 1.2s fallback elsewhere.
 */

const VisitorTree = dynamic(() => import("./visitor-tree"), { ssr: false });

function whenIdle(cb: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const ric =
    window.requestIdleCallback ??
    ((request: (deadline: unknown) => void) =>
      window.setTimeout(() => request({ didTimeout: false }), 1200));

  const handle = ric(cb);

  return () => {
    if (window.cancelIdleCallback) window.cancelIdleCallback(handle as number);
    else clearTimeout(handle as number);
  };
}

export function DeferredFingerprintVisitor() {
  const [idle, setIdle] = useState(false);

  useEffect(() => whenIdle(() => setIdle(true)), []);

  if (!idle) return null;
  return (
    <VisitorTree apiKey={FINGERPRINT_API_KEY} region={FINGERPRINT_REGION} />
  );
}
