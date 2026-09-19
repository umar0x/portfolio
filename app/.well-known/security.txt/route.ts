import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

/**
 * /.well-known/security.txt (RFC 9116) — the standard contact point for
 * security researchers. A security site without one would be a bit ironic;
 * it was also already referenced by public/_headers.
 */
export function GET() {
  const base = siteConfig.url.replace(/\/$/, "");
  const body = [
    `Contact: mailto:${siteConfig.email}`,
    `Contact: ${siteConfig.socials.x}`,
    "Expires: 2027-09-19T00:00:00.000Z",
    "Preferred-Languages: en",
    `Canonical: ${base}/.well-known/security.txt`,
    `Policy: ${base}/blog`,
    "",
  ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
