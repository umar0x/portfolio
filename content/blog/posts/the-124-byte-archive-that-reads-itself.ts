import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "the-124-byte-archive-that-reads-itself",
  title: "the 124 byte archive that breaks out",
  date: "2026-08-13",
  summary:
    "A symlink-chain path traversal in @xhmikosr/decompress (CVE-2026-101894, CVSS 9.8): how a lexical path check and the kernel's own symlink resolution can disagree about where a file lives, and a 124 byte archive reads /etc/passwd out of your extraction directory.",
  tags: ["security", "nodejs", "decompress", "symlink"],
  image: "/og/the-124-byte-archive-that-reads-itself.png",
  body: `Every archive extractor has the same load-bearing promise: files land inside the output directory. The check that enforces it is usually one line, a \`path.resolve()\` and a prefix comparison, and it is correct in exactly one model of the filesystem: the model where paths are strings.

The kernel does not share that model. It resolves paths component by component, following symlinks at each step. Those two models can be made to disagree about where a path points, and when they do, the containment check is checking a fiction.

In July 2026 I found that gap in [\`@xhmikosr/decompress\`](https://github.com/XhmikosR/decompress), the Node.js extraction library. It became [GHSA-hrh2-vp3x-79xf](https://github.com/XhmikosR/decompress/security/advisories/GHSA-hrh2-vp3x-79xf) / CVE-2026-101894, critical, CVSS 3.1 9.8 (\`AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H\`). A 124-byte tar.gz, two symlink entries, default \`decompress(input, output)\` API, reads \`/etc/passwd\` out of the output directory. A write primitive rides the same trick.

## The check

The security check in \`index.js\` is a small function I want to quote in full, because the bug is easier to see in the code than in prose:

\`\`\`js
const ensureLinkTargetInsideOutput = async (linkname, linkBase, realOutputPath) => {
    const target = path.resolve(linkBase, linkname);          // (1) lexical resolve

    if (!isInsideOutput(target, realOutputPath)) {            // (2) lexical containment
        throw new Error(\`Refusing to create a link ...\`);
    }

    let realTarget;
    try {
        realTarget = await realpath(target);                  // (3) OS resolve
    } catch {
        return target;                                        // (4) dangling: return lexical target
    }

    if (!isInsideOutput(realTarget, realOutputPath)) {        // (5) OS containment
        throw new Error(\`Refusing to create a link ...\`);
    }

    return target;
};
\`\`\`

\`path.resolve()\` normalizes paths lexically: it collapses \`a/..\` to \`.\` without following any symlink. Take a linkname of \`a/a/a/../../../etc/passwd\` from an output directory \`/tmp/poc-XXXX/out\`:

\`\`\`
path.resolve("/tmp/poc-XXXX/out", "a/a/a/../../../etc/passwd")
  = "/tmp/poc-XXXX/out/etc/passwd"     // a/a/a/../../.. cancels lexically
  // "inside output", check (2) passes
\`\`\`

Step (3) then calls \`realpath("/tmp/poc-XXXX/out/etc/passwd")\`, which does not exist at that location (the real \`/etc/passwd\` lives at the filesystem root), so \`realpath\` throws ENOENT. The catch block returns the lexical target. Check (5) never runs. The guard is satisfied by a path that does not exist, and the symlink gets created with the original linkname stored verbatim.

## The kernel's turn

When anything later follows that symlink, the OS resolves it component by component:

\`\`\`
output/b -> "a/a/a/../../../etc/passwd"

OS resolution from output/:
  a        -> symlink to "."      -> resolves to output/
  a        -> symlink to "."      -> resolves to output/
  a        -> symlink to "."      -> resolves to output/
  ..       -> parent of output/   -> /tmp/poc-XXXX/
  ..       -> parent of that      -> /tmp/
  ..       -> parent of that      -> /
  etc/passwd                      -> /etc/passwd   OUTSIDE output
\`\`\`

The lexical check saw \`output/etc/passwd\` (inside). The kernel follows the chain and lands on \`/etc/passwd\` (outside). Three \`a\` symlinks each pointing at \`.\`, plus the \`..\` run that the lexical resolver cancelled but the kernel honours. That is the entire trick. Two tar entries, 124 bytes gzipped.

The primitive is an arbitrary read: \`readFile(output/b)\` prints \`/etc/passwd\`. The write side is the same shape: any process that later writes to a path the attacker redirected, a build system writing \`output/logs/\`, a generator writing \`output/config/\`, writes to the attacker-chosen file. A write primitive pointed at \`~/.bashrc\` or \`node_modules/<pkg>/index.js\` is RCE on a timer. Six runs of the npm-published package reproduced all four demos, 24 of 24 verdicts, no race conditions anywhere: this is deterministic, not a TOCTOU you can dodge by being lucky.

## The second root cause

There is a second, subtler contributor worth recording, because I spent real time convincing myself it was real.

The code imports \`realpath\` from \`graceful-fs\`, not from \`node:fs\`. And \`graceful-fs.realpath\` behaves differently from the native one: it lexically normalizes \`..\` components before following symlinks. I probed the difference empirically against the npm-installed package:

\`\`\`
Given: output/a -> "." (symlink), output/b -> "a/../secret.txt" (symlink)

graceful-fs.realpath(output/b): throws ENOENT     (normalizes a/.. to . first)
fs.realpath.native(output/b):    parent_of_output/secret.txt  (follows the chain)
\`\`\`

The escaping chain looks like a dangling path to \`graceful-fs\`, the catch block fires, the lexical target passes. Even the hardlink wave is exposed: a hardlink entry whose linkname references an in-archive escaping symlink passes the check because \`graceful-fs.realpath\` throws ENOENT on it, and \`fs.link()\` then follows the chain to the outside file and links its inode.

Two libraries, both named \`realpath\`, two different filesystem models. The bug lives in the seam.

## The disclosure

I reported to the maintainer on 30 July 2026 with the full report, PoC, and evidence logs. He had a fix locally already and asked me to verify it, which I did against a fresh clone: clean apply, 40 tests passing including three new regression tests, and the chain escape now throws \`Refusing to keep a symlink that escapes the output directory\` with the outside target untouched.

His fix went well past mine, which I appreciated on close reading: the native \`realpath\` swap, \`O_NOFOLLOW\` on writes, an \`assertNotSymlink\` hardlink guard, a post-extraction re-walk asserting every symlink resolves inside, and a duplicate-entry guard. That closes not just the chain escape but the TOCTOU and sibling-symlink variants I had not fully worked through. Releases 11.1.4 and 10.2.2 shipped, I re-verified both against the PoC and confirmed 11.1.3 still reproduces the baseline, and the advisory published on 15 September with me credited as reporter.

One lesson for the disclosure side: I had opened a draft PR with my fix against the public repo before the maintainer asked me not to. He was right, the private-fork route was the better one, and the minor issues in the plugin packages stayed unfixed for weeks without any harm. Security fixes do not need to be racing PRs.

## Who should care

\`decompress\` and its plugin family sit under a lot of build tooling, scaffolders, and anything that unpacks a downloaded archive into a working directory. If you extract untrusted archives with anything in this family below 11.1.4 (or 10.2.2 on the older line), the containment promise has a hole in it. The plugin packages (\`decompress-tar\`, \`-targz\`, \`-tarbz2\`, \`-unzip\`) pass header names through verbatim, so the chain rides any of them, but the fix at the core closes all routes.

The general shape is the part I would keep in your head after closing this tab. Whenever a security check resolves a path lexically and the kernel later resolves the same path physically, the two answers can differ, and the difference is a security boundary. Symlink chains are just the most portable way to widen that gap on demand. \`path.resolve\` is a string function. It has never once been to the disk.

---

**Vulnerability:** symlink chain path traversal, CVE-2026-101894 / GHSA-hrh2-vp3x-79xf, CVSS 3.1 9.8
**Affected:** \`@xhmikosr/decompress\` < 11.1.4 (and 10.x < 10.2.2), plus the tar/targz/tarbz2/unzip plugins
**Fixed:** 11.1.4 and 10.2.2 (August 2026)
**PoC:** 124-byte tar.gz, two symlink entries, default API`,
};

export default post;
