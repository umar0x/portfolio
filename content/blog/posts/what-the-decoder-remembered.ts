import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "what-the-decoder-remembered",
  title: "what the decoder remembered",
  date: "2026-09-20",
  summary:
    "A family of uninitialized heap disclosures in FFmpeg decoders (CVE-2026-125192, CVE-2026-125177, CVE-2026-125175, and a webp_anim_demux fix): same root cause, four codepaths, and why a decoder that outputs its own memory is an ASLR bypass in a media file.",
  tags: ["security", "ffmpeg", "heap", "disclosure"],
  image: "/og/what-the-decoder-remembered.png",
  body: `Memory that nobody wrote is not empty. It is whatever the allocator left behind, and the allocator leaves behind better things than zeros: heap pointers, size class metadata, fragments of the previous allocation. When a decoder copies its working buffer to the output frame without ever having filled all of it, the decoder does not emit garbage. It emits a photograph of its own heap.

Between August and September 2026 I found and fixed a family of these in FFmpeg: four codepaths in four different files, all with the same sentence at the centre, and all merged upstream. They became CVE-2026-125192 (DXA), CVE-2026-125177 (MSCC/SRGC), CVE-2026-125175 (Flash Screen Video), plus a webp_anim_dec fix that rides the identical bug class in a demuxer. One report each to ffmpeg-security, one patch each, all verified before sending and again after merging.

This post is about the pattern, because the pattern is the part that transfers to any codebase.

## The sentence at the centre

In every one of these files the story is the same sentence, wearing different variable names:

Allocate a working buffer with \`av_malloc\` (uninitialized). Fill it partially as a function of the input data. Copy \`width * height\` bytes to the output frame regardless of how much was actually filled.

The unfilled tail is heap residue. It lands in a decoded frame. The decoded frame is product: saved, streamed, handed to the user.

## The DXA decoder

\`libavcodec/dxa.c\` allocates \`decomp_buf\` with \`av_malloc\` in decode_init. When \`uncompress\` produces fewer bytes than \`width * height\`, the code memsets exactly 16 bytes of padding after the decompressed data, and then the copy loop reads \`width * height\` bytes out to the frame. On my PoC the second frame leaked 63983 bytes of residual heap. The fix is the one you expect, \`av_mallocz\` in decode_init plus clearing the full tail; frame 2 leaks 0 bytes after the patch.

What leaks is the interesting part. Under ASAN you get 0xbe deadbeef patterns, but on a plain release build, the leaked bytes are live heap data from earlier allocations: heap pointers (an ASLR slide), internal FFmpeg structures, and leftovers of previous decode operations. The leak size scales with frame dimensions, up to 2048x2048, which is 4 MiB per frame, per decode.

## The MSCC and SRGC decoders

\`libavcodec/mscc.c\` (MSCC and SRGC share one source) is the RLE variant of the same disease. The RLE decoder's skip markers advance the write position without writing: end-of-row advances \`y\` without filling the remaining \`x\`, and the skip marker seeks the write cursor forward. Anything the stream skipped past stays exactly as it was when the buffer came from the allocator.

The measured leak on the PoC was small, 5 varying heap bytes on the release build, but "small" undersells it: those 5 bytes were different heap pointers on each run. A pointer leak is an ASLR bypass regardless of how many bytes it takes to say it.

## Flash Screen Video

\`flashsv_decode_block()\` in \`libavcodec/flashsv.c\` is the zlib sibling: when inflate's output is short, the block copy still runs over the full expected size, copying uninitialized heap into the decoded frame. Same sentence, different codec, same patch shape.

## The demuxer that does it without decoding

The fourth one is my favourite of the family because it broke the "decoder bug" frame I had going. \`libavformat/webp_anim_dec.c\` allocates side-data buffers for ICCP and EXIF chunks with \`av_packet_side_data_new()\`, then fills them with \`avio_read()\`, checking only for a negative return. \`avio_read()\` returns bytes actually read, which is non-negative even on a short read. A malicious file claiming a large chunk while providing few bytes leaves the tail of the unzeroed buffer populated with heap residue, exposed to the caller as parsed metadata.

The proof work on this one was more fun than the fix. I built prime/malicious WebP pairs, instrumented a debug build, and confirmed the leaked bytes are live glibc tcache and unsorted-bin pointers: a libc or PIE ASLR slide, delivered as image metadata. Then cross-user leakage in a long-lived multi-tenant process, one client's EXIF returned to a different client, because glibc tcache reuse is LIFO. GPS coordinates and device identifiers ride that path.

The fix is a one-line substitution: \`ffio_read_size()\` for \`avio_read()\`, the existing wrapper that returns \`AVERROR_INVALIDDATA\` on short reads. That exact substitution had already been applied for XMP in this file and for the same bug class in other demuxers (dss.c, dtshddec.c, mlvdec.c, scd.c). The bug class is so established that FFmpeg already had a preferred fix on file.

## Why I keep reporting "just an info leak"

There is a school of thought that reads uninitialized-memory disclosures as low severity, no corruption, no crash, just some bytes. I think that reading is wrong, and the DXA report is the cleanest argument for why.

First, the bytes are not random. Heap residue carries allocator metadata and heap pointers. A single leaked pointer on a modern system defeats ASLR at the site, which is the difference between a hard and a trivial exploitation path for some *other* memory corruption bug in the same process.

Second, the delivery vehicle matters. A media file that leaks heap pointers through its decoded output turns every "view this attachment" flow into a reconnaissance step. The network-side pipeline model, transcoders, thumbnailers, validators, is even worse: the output frames are stored and served to people who never touched the input.

Third, and I will be honest about the humility here: the two webp_anim fixes that came before mine caught the identical bug in the identical file for other chunk types. Mine caught the two chunk types that had been missed. The bug class has survived multiple dedicated sweeps of this exact code. Pattern blindness is real, and the second, third, and fourth instance of a bug class are usually still in the tree, waiting for whoever is willing to grind the sweep again.

The scoring argument is genuinely debatable, and the FFmpeg project's own CVSS guidance lands these around 3.3, which is fair under their model. But if you are defending a transcode farm, do the arithmetic on "every crafted input leaks heap pointers and prior heap contents into stored output" and decide for yourself what that is worth.

## The patches

All four are small, and that is the point. This class of bug is not hard to fix; it is hard to remember to check for. The DXA, MSCC, and flashsv fixes all land \`av_mallocz\` for the working buffer (or the equivalent zero-fill of the unfilled tail). The webp one swaps the short-read-tolerant read for the strict one.

They merged as commits [\`a6e5d5ff9\`](https://github.com/FFmpeg/FFmpeg/commit/a6e5d5ff9) (dxa), [\`263a85e2a\`](https://github.com/FFmpeg/FFmpeg/commit/263a85e2a) (mscc), [\`50d206a75\`](https://github.com/FFmpeg/FFmpeg/commit/50d206a75b5e60261d71b25657ae04891eb60290) (flashsv, via [PR #24464](https://code.ffmpeg.org/FFmpeg/FFmpeg/pulls/24464)) and [\`cfaaf0062\`](https://github.com/FFmpeg/FFmpeg/commit/cfaaf0062) (webp_anim_dec), shipping in the 9.0.2 / 8.1.3 releases. Three carry my name as both finder and remediation developer in the CVE records; on flashsv Michael Niedermayer took the fix over from my report, which is exactly how a maintainer should triage a queue of same-class reports, and the record credits him for the remediation.

---

**Vulnerabilities:** uninitialized heap memory disclosure, CWE-908
**CVEs:** CVE-2026-125192 (dxa), CVE-2026-125177 (mscc/srgc), CVE-2026-125175 (flashsv), plus the webp_anim_dec EXIF/ICCP short-read fix
**Fixed:** FFmpeg 9.0.2 (2026-09-18) and 8.1.3 (2026-09-21)
**Common fix:** zero the working buffer, or reject short reads, before copying to output`,
};

export default post;
