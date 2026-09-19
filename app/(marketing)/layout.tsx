import type { ReactNode } from "react";

/**
 * Marketing routes — each page owns its <main> landmark (nav sits above it),
 * so this layout is a pure passthrough.
 */
export default function MarketingLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return children;
}
