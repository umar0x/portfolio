import type { Metadata } from "next";

import { siteConfig } from "@/lib/site";

const OG_IMAGE = {
  url: siteConfig.ogImage,
  width: 1200,
  height: 630,
  alt: `${siteConfig.author.name} (${siteConfig.author.alternateName}), ${siteConfig.author.jobTitle}`,
} as const;

type PageMetadataOptions = Readonly<{
  title: string;
  description: string;
  path: string;
  keywords?: readonly string[];
  /** Page-specific social image (defaults to the site card). */
  image?: string;
  /** Open Graph type — "article" adds published/modified times. */
  ogType?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  /** Article tag terms (emitted as article:tag). */
  articleTags?: readonly string[];
  noIndex?: boolean;
  absoluteTitle?: boolean;
}>;

function absoluteUrl(path: string): string {
  if (path === "/") return siteConfig.url;
  return `${siteConfig.url}${path}`;
}

/** RSS <link rel="alternate"> for autodiscovery, shared by every page. */
const FEED_ALTERNATE_TYPES: NonNullable<Metadata["alternates"]>["types"] = {
  "application/rss+xml": [
    {
      url: `${siteConfig.url}/rss.xml`,
      title: `${siteConfig.displayName} | Blog RSS Feed`,
    },
  ],
};

export function createPageMetadata({
  title,
  description,
  path,
  keywords,
  image,
  ogType = "website",
  publishedTime,
  modifiedTime,
  articleTags,
  noIndex = false,
  absoluteTitle = false,
}: PageMetadataOptions): Metadata {
  const url = absoluteUrl(path);
  const socialImage = image ?? OG_IMAGE.url;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: keywords ? [...keywords] : [...siteConfig.keywords],
    alternates: {
      canonical: absoluteUrl(path),
      // RSS autodiscovery — repeated per page because a child page's
      // `alternates` object fully replaces the root layout's.
      types: FEED_ALTERNATE_TYPES,
    },
    robots: noIndex
      ? { index: false, follow: false }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-video-preview": -1,
            "max-image-preview": "large",
            "max-snippet": -1,
          },
        },
    openGraph: {
      type: ogType,
      locale: "en_US",
      url,
      siteName: siteConfig.displayName,
      title,
      description,
      ...(ogType === "article" && publishedTime
        ? { publishedTime, ...(modifiedTime ? { modifiedTime } : {}) }
        : {}),
      ...(ogType === "article" && articleTags?.length
        ? { tags: [...articleTags] }
        : {}),
      images: [
        {
          url: socialImage,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
          alt: title,
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      creator: siteConfig.author.twitter,
      site: siteConfig.author.twitter,
      images: [
        {
          url: socialImage,
          width: OG_IMAGE.width,
          height: OG_IMAGE.height,
          alt: title,
        },
      ],
    },
  };
}

/** Root <head> alternates — RSS autodiscovery for readers and crawlers. */
export function getFeedAlternates(): Metadata["alternates"] {
  return { types: FEED_ALTERNATE_TYPES };
}
