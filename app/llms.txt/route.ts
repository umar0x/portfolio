import { allPosts, allTags } from "@/content/blog";
import { cves } from "@/content/cves";
import { siteConfig } from "@/lib/site";

/**
 * /llms.txt — a machine-readable map of the site for LLM crawlers. Same
 * source of truth as the sitemap and the RSS feed: the build-time post
 * index, so it never drifts from what is published.
 */

export const dynamic = "force-static";

export function GET() {
  const base = siteConfig.url.replace(/\/$/, "");

  const lines: string[] = [
    `# ${siteConfig.author.name} (${siteConfig.author.alternateName})`,
    "",
    `> ${siteConfig.description}`,
    "",
    "## Site",
    "",
    `- [Home](${base}/): security researcher and reverse engineer specializing in vulnerability research and CVEs.`,
    `- [Blog](${base}/blog): technical writeups on vulnerability research, reverse engineering.`,
    `- [CVEs](${base}/cves): every CVE and security advisory credited to ${siteConfig.author.name}, with fix versions and links.`,
    `- [RSS feed](${base}/rss.xml): subscribe to every new post.`,
    "",
    "## Posts",
    "",
  ];

  for (const post of allPosts) {
    lines.push(
      `- [${post.title}](${base}${post.url}): ${post.date}, ${post.summary}`,
    );
  }

  if (allTags.length) {
    lines.push("", "## Topics", "");
    for (const { tag, count } of allTags) {
      lines.push(
        `- [${tag}](${base}/blog/tag/${encodeURIComponent(tag)}): ${count} post${count === 1 ? "" : "s"
        }`,
      );
    }
  }

  lines.push(
    "",
    "## CVEs",
    "",
    "- Every vulnerability below was found (and in most cases patched) by " +
      `${siteConfig.author.name} (${siteConfig.author.alternateName}).`,
  );
  for (const cve of cves) {
    lines.push(
      `- [${cve.id}](${cve.href}): ${cve.title}. ${cve.summary} Fixed in ${cve.fixedIn}.${cve.pendingCve ? " CVE id pending on the advisory." : ""}`,
    );
  }

  lines.push(
    "",
    "## Contact",
    "",
    `- Email: ${siteConfig.email}`,
    `- PGP: ${base}${siteConfig.pgp.href} (${siteConfig.pgp.fingerprint})`,
    `- GitHub: ${siteConfig.socials.github}`,
    `- X: ${siteConfig.socials.x}`,
    "",
  );

  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
}
