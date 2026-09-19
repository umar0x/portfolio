"use client";

import { FingerprintProvider } from "@fingerprint/react";

import { FingerprintVisitor } from "./fingerprint-visitor";

/**
 * The complete Fingerprint subtree — provider + visitor — split into its own
 * async chunk. Nothing else consumes the provider context, so deferring the
 * whole tree is behavior-preserving while keeping @fingerprint/react and the
 * agent (~70KB gz) out of the critical bundle.
 */
export default function VisitorTree({
  apiKey,
  region,
}: {
  apiKey: string;
  region: "ap" | "us" | "eu";
}) {
  return (
    <FingerprintProvider apiKey={apiKey} region={region}>
      <FingerprintVisitor />
    </FingerprintProvider>
  );
}
