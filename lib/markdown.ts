/**
 * Markdown rendering for blog posts.
 *
 * Runs entirely at build time (the routes are prerendered), so there is no
 * client-side markdown cost. Headings get stable ids for deep links.
 */

import { marked } from "marked";

export interface Heading {
  id: string;
  text: string;
  level: number;
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function extractHeadings(markdown: string): Heading[] {
  const out: Heading[] = [];
  const withoutCode = markdown.replace(/```[\s\S]*?```/g, "");
  for (const line of withoutCode.split("\n")) {
    const m = /^(#{2,3})\s+(.*)$/.exec(line.trim());
    if (!m) continue;
    const text = m[2]!.replace(/[*_`]/g, "").trim();
    out.push({ id: slugify(text), text, level: m[1]!.length });
  }
  return out;
}

const renderer = new marked.Renderer();
renderer.heading = function heading({ text, depth }) {
  const plain = text.replace(/<[^>]+>/g, "");
  const id = slugify(plain);
  /* Borrowed from the TanStack build: headings carry a self-referential
     "#" anchor (hidden until the heading is hovered) so deep links to a
     section are discoverable. tabindex -1 keeps it out of the tab order —
     the heading text itself is not a separate stop. */
  return `<h${depth} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${text}</h${depth}>\n`;
};

marked.setOptions({ renderer, gfm: true, breaks: false });

export function renderMarkdown(markdown: string): string {
  return marked.parse(markdown, { async: false }) as string;
}
