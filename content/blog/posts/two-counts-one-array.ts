import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "two-counts-one-array",
  title: "two counters, one array, and the write ffmpeg never checked",
  date: "2026-09-24",
  summary:
    "A heap out-of-bounds write in FFmpeg's VVC slice header handling (CVE-2026-125244): how two entry point counts that never had to agree let a crafted H.266 file run 695 stores past a 4050-slot array.",
  tags: ["security", "ffmpeg", "vvc", "cve"],
  image: "/og/two-counts-one-array.png",
  body: `There is a specific kind of bug that I keep ending up next to: the one where two parts of a program each count something, both counts are individually correct, and nothing ever checks that the two counts match. When the counts feed the same fixed size array, the gap between them is not a theoretical concern. It is the write.

This is the story of CVE-2026-125244, a heap out-of-bounds write in FFmpeg's VVC (H.266) decoder that I reported in August 2026, patched in [PR #24537](https://code.ffmpeg.org/FFmpeg/FFmpeg/pulls/24537), and watched ship in the 9.0.2 and 8.1.3 releases. The bug was two years and eight months old when I found it. It lived in a decoder that is enabled by default in every plain \`./configure\` build, and it is reachable by opening one crafted file. No options, no flags, no special containers.

## The bug in one paragraph

\`sh_entry_points()\` in \`libavcodec/vvc/ps.c\` walks the CTU addresses of the current slice and stores an entry point index for every tile row boundary, tile column boundary, or entropy sync row change it sees:

\`\`\`c
sh->entry_point_start_ctu[j++] = i;  /* ps.c:1453, j is never checked */
\`\`\`

The write index \`j\` is never compared against \`VVC_MAX_ENTRY_POINTS\`, the constant (4050) that sizes the array. The only gate on entry point count lives on the parse side, in the CBS slice header reader, which for \`single_slice_per_subpic\` slices derives \`num_entry_points\` from the subpicture rectangle signalled in the SPS. The runtime derivation counts over the tile rows the slice actually covers. Nothing requires the two to agree. When they disagree in the right direction, the stores run off the end of the array and into the rest of the enclosing \`SliceContext\`.

## Why the counts disagree

The interesting part is why the parser and the decoder can count the same slice differently. VVC subpictures are supposed to consist of whole tiles. The spec says so. The decoder does not enforce it.

When a subpicture's signalled rectangle crosses a tile row boundary without ending on one, \`pps_subpic_one_or_more_tiles_slice\` expands the slice to whole tile rows. The CBS reader, reading from the signalled rectangle, computes one entry point count. The runtime walk, reading over the expanded coverage, computes a larger one. The slice map only checks that total CTU coverage does not exceed \`ctb_count\`, and a disjoint exact cover passes it.

So a non-conformant, but accepted, bitstream gets two different answers to the question "how many entry points does this slice have?" and only one of them was ever used to size the array.

## The numbers

My testcase: SPS 960x25312, CTU size 32, 30 one-CTU tile columns, tile rows 396+395, and five 6-CTU subpicture strips signalled with height 397, so strips 0 through 3 cross the first tile row boundary.

The CBS reader accepts the slice header after reading \`6*397-1 = 2381\` entry point offsets. The runtime walk counts 4745 stores. 695 stores run past the 4050-entry array, and 686 of them run past the end of the whole \`SliceContext\` allocation. That is 2744 bytes of heap written outside the object.

The ASAN report is almost boring in how cleanly it states the problem:

\`\`\`
ERROR: AddressSanitizer: heap-buffer-overflow on address 0x52900000e348
WRITE of size 4 at 0x52900000e348 thread T0
    #0 sh_derive libavcodec/vvc/ps.c:1453
    #1 decode_slice libavcodec/vvc/dec.c:850
    ...
0x52900000e348 is located 0 bytes after 16712-byte region
\`\`\`

The 16712-byte region is exactly \`sizeof(SliceContext)\`. I confirmed the layout with a small offsetof program compiled against the tree: \`eps\` sits at 16680, \`nb_eps\` at 16688, \`rpl\` at 16696, \`ref\` at 16704. Those are live pointers. The overflow writes over them before any of them is used.

## What the write actually gives you

Here is where I want to be careful, because this is the part where it is easy to overclaim.

The written values are the CTU indices of tile transitions, so the stream geometry decides both how far past the object the writes go and which 32-bit values land on which fields behind the array. I built three variants of the PoC that differ only in the width of the first tile column, predicted the smashed \`eps\` pointer value from the geometry alone, and then observed the free of exactly that pointer on a UBSan strict build. Predicted and observed matched bit for bit:

\`\`\`
variant A: eps = 0x00000fd500000fd4, free() faults at 0x0fd500000fcc
variant B: eps = 0x000012ec000012eb, free() faults at 0x12ec000012e3
variant C: eps = 0x000016030001602, free() faults at 0x1603000015fa
\`\`\`

So this is not a fixed-pattern crash. The file decides the value of the pointer that glibc dereferences. A scale variant reaches a derived write count of 10282, about 24.9 KB past the struct, and on the debug build the death is a SIGFPE from a later division by a zeroed \`ctb_width\` at ps.c:1446, which shows the corruption reaching neighbouring decoder state.

What I am not claiming is a working exploit. The written values are strictly increasing 32-bit counts below 2^20, which is not arbitrary write content. I spent real time on whether the primitive converts to an arbitrary call, and the answer on current builds is no, for a reason worth recording: after the overflow, execution reaches \`eps_free\`, which frees the smashed \`eps\`, and at teardown \`av_refstruct_unref(&slice->ref)\` reads a RefCount header at \`ref-64\` and, if its count is one, calls \`ref->free_cb(ref->opaque, ref)\`. A forged \`ref\` aimed at sprayed heap bytes would give a chosen call with a chosen first argument. But getting a valid pair into \`eps\` in the first place requires 4051 earlier fires, which needs \`n*(H_pret+1) >= 4059\` covered tile columns times rows, while the CBS reader accepts the slice only when \`n*sub_h <= 4051\` with \`sub_h >= H_pre+1\`, because \`VVC_MAX_ENTRY_POINTS\` is 4050. The two bounds cannot both hold. On any build, any allocator.

I verified the ceiling empirically: raising the signalled height of the scale testcase by nine rows pushes the derived count to 4159, and the reader rejects the slice cleanly with no overflow at all.

A sequential heap write past a 16 KB object, attacker-scalable length, live pointer fields smashed with stream-chosen values that then get freed. That is the honest inventory. It is enough.

## Reachability

The path from an untrusted file to this code is short. The raw annexb file probes as VVC on its own (score 51). The same payload wrapped in a real MPEG-TS container with \`stream_type 0x33\` probes at score 100 and behaves identically, so this fires on ordinary media files, not just raw streams. \`ffprobe\` alone is enough: the write happens inside \`avformat_find_stream_info\`, before any explicit decode call.

The VVC decoder has shipped enabled by default since FFmpeg 7.1, and the code the bug lives in was introduced with the decoder itself in December 2023. Media servers, transcoders, and thumbnailers hand it every H.266 file they see.

## The fix

The patch is deliberately minimal, mirroring how an earlier fix handled \`sh_slice_address\`: \`sh_entry_points()\` returns \`int\`, the store is guarded:

\`\`\`c
if (j >= VVC_MAX_ENTRY_POINTS)
    return AVERROR_INVALIDDATA;
\`\`\`

and \`sh_derive()\` propagates the error so the slice is rejected. The whole chain up to \`avcodec_send_packet\` already checks return values, so only ps.c changes. With the patch applied, all four malicious testcases are rejected cleanly through the public API (\`avcodec_send_packet\` returns \`AVERROR_INVALIDDATA\`, exit 0, no sanitizer report), and an in-bounds stream I generated for regression behaves identically to the unpatched build.

There is a deeper fix worth a follow-up: validating subpicture-to-tile alignment at PPS time so the two derivations agree by construction. The guard is the safe immediate fix.

One honest confession from the process: my first patch email went out with the wrong From: line, an old work address instead of hello@umar.ac. Michael Niedermayer got the corrected patch, opened [PR #24537](https://code.ffmpeg.org/FFmpeg/FFmpeg/pulls/24537), and it merged as commit [\`a809a784ec\`](https://github.com/FFmpeg/FFmpeg/commit/a809a784ec9ff9910161c6c9554a041941d6ccce), backported to release/9.0 in [9.0.2](https://github.com/FFmpeg/FFmpeg/commit/5a3c563841dcdec43972ed84847816909bb0386c) and release/8.1 in [8.1.3](https://github.com/FFmpeg/FFmpeg/commit/54beaa26877c445986be83c84399eba164cbfbbf).

---

**Vulnerability:** heap out-of-bounds write, CVE-2026-125244, CWE-787
**Component:** \`libavcodec/vvc/ps.c\`, \`sh_entry_points()\`
**Fix:** [PR #24537](https://code.ffmpeg.org/FFmpeg/FFmpeg/pulls/24537), merged as [\`a809a784ec\`](https://github.com/FFmpeg/FFmpeg/commit/a809a784ec9ff9910161c6c9554a041941d6ccce), shipped in FFmpeg 9.0.2 and 8.1.3
**PoC:** 523-byte raw VVC stream (also wrapped in MPEG-TS, MP4, MKV)`,
};

export default post;
