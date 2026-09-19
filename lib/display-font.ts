import localFont from "next/font/local";

/**
 * Optional display font — Priestacy (SRON Studio, personal-use licence).
 *
 * Set `NEXT_PUBLIC_DISPLAY_FONT=priestacy` in `.env` to render the home
 * page name ("Umar Pathan") in Priestacy. The flag is resolved at build
 * time; when unset — or set to anything else — nothing changes visually
 * and the font file is never downloaded.
 *
 * Scope is deliberately narrow: only the home page `<h1>` opts in via the
 * `.font-display-name` class. Every other title (blog index, post pages,
 * tag pages) keeps the default Instrument Serif, so the display face stays
 * a signature rather than a theme.
 */
export const PRIESTACY_ENABLED =
  process.env.NEXT_PUBLIC_DISPLAY_FONT === "priestacy";

export const priestacyFont = localFont({
  src: "../app/_fonts/priestacy.woff2",
  variable: "--font-display-name",
  weight: "400",
  display: "swap",
  /* Opt-in font: never preloaded. The browser fetches the file only when
     the flag applies it to the home page name. */
  preload: false,
});
