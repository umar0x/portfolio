import type { MetadataRoute } from "next";

import { allPosts, allTags } from "@/content/blog";
import { siteConfig } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    {
      url: siteConfig.url,
      lastModified,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteConfig.url}/blog`,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteConfig.url}/cves`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    ...allPosts.map((post) => ({
      url: `${siteConfig.url}${post.url}`,
      lastModified: new Date(`${post.updated ?? post.date}T00:00:00Z`),
      changeFrequency: "yearly" as const,
      priority: 0.8,
    })),
    ...allTags.map(({ tag }) => ({
      url: `${siteConfig.url}/blog/tag/${encodeURIComponent(tag)}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: 0.4,
    })),
  ];
}
