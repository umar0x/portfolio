"use client";

import { identifyPostHogVisitor } from "./posthog";

export function identifyVisitorFromFingerprint(visitorId: string): void {
  identifyPostHogVisitor(visitorId);
}
