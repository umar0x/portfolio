import { allPosts } from "@/content/blog";
import { siteConfig } from "@/lib/site";

/** Person + WebSite JSON-LD for the root layout (entity clarity for search). */
export function getRootSiteJsonLd() {
  const person = {
    "@type": "Person",
    "@id": `${siteConfig.url}/#person`,
    name: siteConfig.author.name,
    alternateName: siteConfig.author.alternateName,
    jobTitle: siteConfig.author.jobTitle,
    description: siteConfig.description,
    url: `${siteConfig.url}/`,
    email: `mailto:${siteConfig.email}`,
    sameAs: [
      siteConfig.socials.github,
      siteConfig.socials.x,
      siteConfig.socials.instagram,
      siteConfig.socials.bluesky,
      siteConfig.socials.devto,
    ],
    knowsAbout: [
      "reverse engineering",
      "vulnerability research",
      "security research",
      "CVE research",
      "FFmpeg security",
      "memory safety",
      "parser differentials",
      "heap overflow exploitation",
      "binary analysis",
      "code auditing",
      "fuzzing",
    ],
  };

  return {
    "@context": "https://schema.org",
    "@graph": [
      person,
      {
        "@type": "WebSite",
        "@id": `${siteConfig.url}/#website`,
        name: siteConfig.displayName,
        url: `${siteConfig.url}/`,
        description: siteConfig.description,
        inLanguage: "en-US",
        publisher: { "@id": `${siteConfig.url}/#person` },
      },
    ],
  };
}

/** Blog + ItemList JSON-LD for the blog index (collection clarity for search). */
export function getBlogJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": `${siteConfig.url}/blog#blog`,
    name: `${siteConfig.displayName} | Security Research Blog`,
    description:
      "Technical writeups on vulnerability research, reverse engineering, and parser archaeology. CVEs, security deep dives, and code analysis.",
    url: `${siteConfig.url}/blog`,
    inLanguage: "en-US",
    publisher: { "@id": `${siteConfig.url}/#person` },
    blogPost: allPosts.map((post) => ({
      "@type": "BlogPosting",
      "@id": `${siteConfig.url}${post.url}#post`,
      headline: post.title,
      url: `${siteConfig.url}${post.url}`,
      datePublished: post.date,
      dateModified: post.updated ?? post.date,
      author: { "@id": `${siteConfig.url}/#person` },
    })),
  };
}

/** BlogPosting JSON-LD for a single post page. */
export function getBlogPostJsonLd(post: {
  title: string;
  summary: string;
  date: string;
  updated?: string;
  url: string;
  image?: string;
  wordCount: number;
  readingTimeMinutes?: number;
  keywords: readonly string[];
}) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.summary,
    datePublished: post.date,
    dateModified: post.updated ?? post.date,
    url: post.url,
    mainEntityOfPage: { "@type": "WebPage", "@id": post.url },
    image: post.image ?? siteConfig.ogImage,
    wordCount: post.wordCount,
    ...(post.readingTimeMinutes
      ? { timeRequired: `PT${Math.max(1, post.readingTimeMinutes)}M` }
      : {}),
    keywords: [...post.keywords].join(", "),
    author: { "@id": `${siteConfig.url}/#person` },
    publisher: { "@id": `${siteConfig.url}/#person` },
    inLanguage: "en-US",
  };
}

/** BreadcrumbList JSON-LD — home → blog → (tag →) post. */
export function getBreadcrumbJsonLd(
  trail: readonly { name: string; path: string }[],
) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${siteConfig.url}${item.path === "/" ? "/" : item.path}`,
    })),
  };
}
