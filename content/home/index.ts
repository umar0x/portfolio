/**
 * Home page content.
 *
 * Everything the home page renders lives here, in the same spirit as the
 * blog: typed content imported at build time. Copy edits happen in this
 * file alone; `app/(marketing)/page.tsx` only lays it out.
 */

import type { HomeContent } from "./types";

export const home: HomeContent = {
  name: "Umar Pathan",
  role: "Security researcher & reverse engineer",

  sections: [
    {
      heading: "Hey, I'm Umar",
      paragraphs: [
        [
          "umar0x in terminals and commit logs. I break things for a living: parsers, daemons, and decoders that forgot the internet is hostile. Vulnerability research, CVEs, and in-depth writeups about every bug I find.",
        ],
        [
          "You can find me on ",
          { text: "GitHub", href: "https://github.com/umar0x" },
          ", ",
          { text: "X", href: "https://x.com/umar0x" },
          ", ",
          { text: "Bluesky", href: "https://bsky.app/profile/umar.ac" },
          ", or write to ",
          { text: "hello@umar.ac", email: true },
          ".",
        ],
      ],
    },

    {
      heading: "What I do",
      paragraphs: [
        [
          "Vulnerability research, parser differentials, and memory-safety archaeology in the software everyone runs and nobody audits. FFmpeg, media stacks, legacy decoders: code that has been quietly parsing untrusted input for decades.",
        ],
      ],
    },

    {
      heading: "How I work",
      paragraphs: [
        [
          "Most of what I research starts small: a weird crash, an impossible state, a line of code nobody has touched in years. The interesting part is proving why it was exploitable at all.",
        ],
      ],
    },

    {
      heading: "Contact",
      paragraphs: [
        [
          "Cold emails welcome, especially the ones with a stack trace attached. The reliable channels: mail to ",
          { text: "hello@umar.ac", email: true },
          ", ",
          { text: "PGP", href: "/pgp-key.asc" },
          " for anything sensitive, Signal on request.",
        ],
      ],
    },
  ],

  links: [
    { label: "Blog", href: "/blog" },
    { label: "GitHub", href: "https://github.com/umar0x" },
    { label: "X", href: "https://x.com/umar_sys" },
    { label: "Bluesky", href: "https://bsky.app/profile/umar.ac" },
    { label: "Email", email: true },
  ],
};

export default home;
