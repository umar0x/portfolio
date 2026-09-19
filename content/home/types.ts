/**
 * Contracts for the home page content, consumed by `index.ts`.
 *
 * The home page follows the same pattern as the blog: typed content files
 * that are imported at build time, so editing copy is a one-file change and
 * a typo fails `typecheck` instead of shipping.
 */

/**
 * One inline run of text inside a paragraph. Plain strings render as-is;
 * objects render as links (or as the click-to-copy email affordance).
 */
export type HomeSegment =
  | string
  | {
      /** Visible text. */
      text: string;
      /**
       * Internal (`/blog`) or absolute (`https://…`) href. Omit for the
       * copy-to-clipboard email button.
       */
      href?: string;
      /** Render as the CopyEmail button (copies `siteConfig.email`). */
      email?: boolean;
    };

/** A titled block of paragraphs on the home page. */
export interface HomeSection {
  heading: string;
  /** Each entry renders as one `<p>`; a paragraph is a list of segments. */
  paragraphs: HomeSegment[][];
}

/** One entry of the signature exit row before the waterfront. */
export interface HomeLink {
  label: string;
  /** Internal or absolute href. Omit when `email` is set. */
  href?: string;
  /** Render as the CopyEmail button instead of a link. */
  email?: boolean;
}

export interface HomeContent {
  /**
   * The `<h1>` — the only element on the site eligible for the optional
   * display font (`NEXT_PUBLIC_DISPLAY_FONT=priestacy`).
   */
  name: string;
  /** The one-liner under the name. */
  role: string;
  sections: HomeSection[];
  /** Signature exit row at the bottom of the copy column. */
  links: HomeLink[];
}
