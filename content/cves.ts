/**
 * CVE records.
 *
 * Every entry was verified against the MITRE CVE API (cveawg.mitre.org)
 * credit blocks and the GitHub advisory database before being listed here.
 * The c-ares GHSAs have no CVE issued yet, so they carry their GHSA id and
 * are marked pending. Update this file when those CVEs land.
 */

export interface CveRecord {
  /** CVE or GHSA identifier. */
  id: string;
  /** Companion GHSA id when the CVE has one mirrored on GitHub. */
  ghsa?: string;
  /** Short title: component + bug class. */
  title: string;
  /** One-line summary for the listing row. */
  summary: string;
  /** Fixed version / release that carries the fix. */
  fixedIn: string;
  /** True when the identifier is a GHSA waiting on a CVE. */
  pendingCve?: boolean;
  /** Severity label from the CVE/GHSA record. */
  severity: "critical" | "high" | "medium";
  /** Canonical advisory URL. */
  href: string;
  /** Upstream fix commit or PR. */
  fix?: string;
  tags: readonly string[];
}

export const cves: CveRecord[] = [
  {
    id: "CVE-2026-58049",
    ghsa: "GHSA-mjxr-6gqf-w78h",
    title: "FFmpeg RASC decoder heap out-of-bounds write (RowSpill)",
    summary:
      "Bitstream-controlled 32-bit writes past the row's plane allocation in decode_dlta(). Patch merged as PR #23628; I hold the remediation, the original finding credit belongs to bikini.",
    fixedIn: "FFmpeg master, June 2026",
    severity: "high",
    href: "https://nvd.nist.gov/vuln/detail/CVE-2026-58049",
    fix: "https://github.com/FFmpeg/FFmpeg/commit/7ae64dba3c5ee27e63efe5958d20d96f6f03da9b",
    tags: ["ffmpeg", "c", "heap-overflow"],
  },
  {
    id: "CVE-2026-101894",
    ghsa: "GHSA-hrh2-vp3x-79xf",
    title: "@xhmikosr/decompress symlink chain path traversal",
    summary:
      "Lexical containment check vs kernel symlink resolution: a 124-byte archive reads and writes outside the extraction directory through the default API.",
    fixedIn: "decompress 11.1.4 / 10.2.2",
    severity: "critical",
    href: "https://nvd.nist.gov/vuln/detail/CVE-2026-101894",
    tags: ["nodejs", "decompress", "path-traversal"],
  },
  {
    id: "CVE-2026-125244",
    ghsa: "GHSA-wm45-wc8r-6p96",
    title: "FFmpeg VVC decoder out-of-bounds write in sh_entry_points",
    summary:
      "Unbounded write index into the 4050-slot entry point array; crafted H.266 geometry smashes the SliceContext, including live pointers later freed. Credited finder and remediation developer.",
    fixedIn: "FFmpeg 9.0.2 / 8.1.3",
    severity: "high",
    href: "https://nvd.nist.gov/vuln/detail/CVE-2026-125244",
    fix: "https://github.com/FFmpeg/FFmpeg/commit/a809a784ec9ff9910161c6c9554a041941d6ccce",
    tags: ["ffmpeg", "vvc", "heap-overflow"],
  },
  {
    id: "CVE-2026-125267",
    ghsa: "GHSA-crxj-w795-w2wj",
    title: "FFmpeg APAC decoder integer overflow to heap out-of-bounds write",
    summary:
      "A signed bitstream_index that accumulates across decode calls wraps INT_MAX, bypassing the reallocation check so memcpy writes past the buffer. Credited finder and remediation developer.",
    fixedIn: "FFmpeg 9.0.2 / 8.1.3",
    severity: "high",
    href: "https://nvd.nist.gov/vuln/detail/CVE-2026-125267",
    fix: "https://github.com/FFmpeg/FFmpeg/commit/e15ddb7f9",
    tags: ["ffmpeg", "apac", "integer-overflow"],
  },
  {
    id: "CVE-2026-125192",
    ghsa: "GHSA-89pr-cp4h-h5j3",
    title: "FFmpeg DXA decoder uninitialized heap memory disclosure",
    summary:
      "decomp_buf allocated with av_malloc and copied out in full after short inflate output; decoded frames carry heap residue including pointers. Credited finder and remediation developer.",
    fixedIn: "FFmpeg 9.0.2 / 8.1.3",
    severity: "medium",
    href: "https://nvd.nist.gov/vuln/detail/CVE-2026-125192",
    fix: "https://github.com/FFmpeg/FFmpeg/commit/a6e5d5ff9",
    tags: ["ffmpeg", "dxa", "info-disclosure"],
  },
  {
    id: "CVE-2026-125177",
    ghsa: "GHSA-xph5-jhq5-8wf5",
    title: "FFmpeg MSCC/SRGC decoders heap information disclosure",
    summary:
      "RLE skip markers advance the write position without writing; the unfilled buffer is heap residue, and the decoded frame exposes it. Credited finder and remediation developer.",
    fixedIn: "FFmpeg 9.0.2 / 8.1.3",
    severity: "medium",
    href: "https://nvd.nist.gov/vuln/detail/CVE-2026-125177",
    fix: "https://github.com/FFmpeg/FFmpeg/commit/263a85e2a",
    tags: ["ffmpeg", "mscc", "info-disclosure"],
  },
  {
    id: "CVE-2026-125175",
    ghsa: "GHSA-q8wv-cvjv-rw3h",
    title: "FFmpeg Flash Screen Video decoder heap information disclosure",
    summary:
      "flashsv_decode_block() copies uninitialized heap into decoded frames when inflate output is short. Credited finder; Michael Niedermayer authored the remediation.",
    fixedIn: "FFmpeg 9.0.2 / 8.1.3",
    severity: "medium",
    href: "https://nvd.nist.gov/vuln/detail/CVE-2026-125175",
    fix: "https://github.com/FFmpeg/FFmpeg/commit/50d206a75b5e60261d71b25657ae04891eb60290",
    tags: ["ffmpeg", "flashsv", "info-disclosure"],
  },
  {
    id: "GHSA-rf6g-ww74-97qh",
    title: "c-ares use-after-free when cancelling lookups from a callback",
    summary:
      "end_query invokes the callback before removing the lookup; ares_cancel() from the callback releases it twice. Credited finder. CVE pending on the advisory.",
    fixedIn: "c-ares 1.34.9",
    pendingCve: true,
    severity: "medium",
    href: "https://github.com/c-ares/c-ares/security/advisories/GHSA-rf6g-ww74-97qh",
    tags: ["c-ares", "dns", "use-after-free"],
  },
  {
    id: "GHSA-97vq-4mxv-7vhm",
    title: "c-ares use-after-free after shutting down a failed connection",
    summary:
      "Post-handle_conn_error requeue in ares_send_query_int() dereferences a query the callback already freed. Credited finder. CVE pending on the advisory.",
    fixedIn: "c-ares 1.34.9",
    pendingCve: true,
    severity: "medium",
    href: "https://github.com/c-ares/c-ares/security/advisories/GHSA-97vq-4mxv-7vhm",
    tags: ["c-ares", "dns", "use-after-free"],
  },
];

export const cveStats = {
  total: cves.length,
  /** GHSAs still waiting for their CVE id. */
  pending: cves.filter((cve) => cve.pendingCve).length,
};
