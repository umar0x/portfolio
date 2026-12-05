import type { BlogPost } from "../types";

const post: BlogPost = {
  slug: "the-decoder-that-reads-your-dns",
  title: "the dns library that forgot to hang up",
  date: "2026-10-22",
  summary:
    "Three memory corruption bugs in c-ares async query lifetime handling (GHSA-rf6g-ww74-97qh, GHSA-97vq-4mxv-7vhm): double-free, use-after-free in destroy, and a latent UAF hidden until the first fix lands.",
  tags: ["security", "c-ares", "dns", "memory-safety"],
  image: "/og/the-decoder-that-reads-your-dns.png",
  body: `DNS is one of those layers everyone depends on and almost nobody audits. c-ares in particular: it is the async resolver inside Node.js, curl's optional backend, and a long list of daemons that all decided they were too busy to block on \`getaddrinfo\`. It is small, it is old, and it has a public C API whose callback discipline is exactly the kind of thing that breeds lifetime bugs.

In August 2026 I sent c-ares security a report with three memory corruption bugs in its async query lifetime handling. All three are reachable through the unmodified public C API with default \`ares_options\`, no exotic build flags, and no custom socket functions. Brad House replied that Bug 1 had already been reported by someone else a few weeks earlier, but Bugs 2 and 3 were new, and both are now published as [GHSA-rf6g-ww74-97qh](https://github.com/c-ares/c-ares/security/advisories/GHSA-rf6g-ww74-97qh) and [GHSA-97vq-4mxv-7vhm](https://github.com/c-ares/c-ares/security/advisories/GHSA-97vq-4mxv-7vhm) with me credited as finder. CVEs are pending on both.

## The family they belong to

None of these bugs is an island. All three are siblings of CVE-2026-33630 / [GHSA-6wfj-rwm7-3542](https://github.com/c-ares/c-ares/security/advisories/GHSA-6wfj-rwm7-3542), fixed in July 2026, which introduced the "detach query before callback" invariant through a new \`ares_flush_requeue()\` helper. The fix established the right pattern on the path it touched. It did not extend it to the direct \`end_query()\` path, to \`ares_destroy()\`, or to the post-handle_conn_error requeue in \`ares_send_query_int()\`. Those three gaps are my three bugs.

The rule the codebase was learning, one path at a time, is old wisdom: never invoke a user callback while the object the callback relates to is still on a list you are iterating, and never assume the callback returns without having re-entered your API. Applications cancel lookups from callbacks. They just do.

## Bug 1: double-free when a callback cancels

Set up a channel whose only server is an unreachable UDP port, let the retries burn out, and the lookup fails on the connection error path. \`end_query()\` fires the query callback while the query is still attached, then ares goes on to free it. If the application calls \`ares_cancel()\` from inside that callback, the cleanup runs a second time. ASAN says it plainly:

\`\`\`
ERROR: AddressSanitizer: attempting double-free on 0x502000000270 in thread T0:
    #1 default_free ares_library_init.c:62
    #3 ares_query_dnsrec_cb ares_query.c:58
    #4 end_query ares_process.c:1625
    #5 ares_requeue_query ares_process.c:1094
    #9 read_conn_packets ares_process.c:535
\`\`\`

No hostile reply needed. An unreachable or refusing server is enough. That is the sentence I keep repeating to myself when I evaluate severity here: the trigger is not an attacker packet, it is ordinary network failure plus an ordinary application pattern.

Brad told me this one had been reported independently a few weeks earlier, so the credit for it belongs elsewhere. The part that mattered was what it hid.

## Bug 2: use-after-free in ares_destroy

Issue two queries, call \`ares_destroy()\` with both pending. The destroy path fires the "channel is being destroyed" callbacks, and if the application calls \`ares_cancel()\` from one of those callbacks, a list node gets freed out from under the iterator. \`ares_destroy()\` then reads it:

\`\`\`
ERROR: AddressSanitizer: heap-use-after-free on address 0x503000000f80
READ of size 8 at 0x503000000f80 thread T0
    #0 ares_llist_node_next ares_llist.c:219
    #1 ares_destroy ares_destroy.c:75
\`\`\`

Same class, different entry point. The query-completion callback invariant got fixed in July; the channel destruction path kept the old behaviour.

## Bug 3: the latent one

The third bug is my favourite of the three, because it is the kind you only find by asking "what does the fix expose?"

\`ares_send_query_int()\` requeues a query after a connection error and then dereferences it. Fix Bug 1 by detaching the query before the callback, and this path now holds the only remaining reference while the callback, running inside \`end_query()\`, can free it. The ASAN trace:

\`\`\`
ERROR: AddressSanitizer: heap-use-after-free on address 0x50d000000138
READ of size 8 at 0x50d000000138 thread T0
    #0 ares_requeue_query ares_process.c:1063
    #1 ares_send_query_int ares_process.c:1479
\`\`\`

Bug 3 is invisible until Bug 1 is fixed. A fix for Bug 1 on its own would have replaced one problem with another. Brad's comment on the report was kind and I think accurate: "Bug 3 in particular mattered, it is hidden until Bug 1 is fixed, so a fix for Bug 1 on its own would have replaced one problem with another. Your guard is in the fix."

That sentence is the entire reason I write these reports with a patch series rather than a single patch. The bugs are siblings. Fixing one at a time, in isolation, is exactly how you ship a regression that looks like progress.

## Why these matter more than their CVSS says

The published advisories carry medium severity, and by the book that is defensible: the trigger requires an application that re-enters the API from a callback. But think about who those applications are. Node.js issues DNS from its event loop and cancels lookups when a socket gives up. curl cancels when a transfer times out. A resolver stack is at its most re-entrant precisely when the network is degraded, which is also when it is failing queries and firing callbacks. The precondition and the trigger condition arrive together.

And "usually crashing the process" reads differently when the process is a long-lived daemon on a hundred machines behind one flaky upstream resolver.

## Reporting hygiene, briefly

c-ares asks researchers to acknowledge their security policy before reports are processed, so I opened with that acknowledgment, a summary per bug, ASAN traces, minimal C reproductions, and a patch series closing all three with regression tests. Their turnaround was fast: fixes landed in c-ares 1.34.9 in October 2026 and the advisories went public on October 20. Brad answered the initial report within days, which is more than plenty of CNAs manage.

If you consume c-ares through a runtime, the action item is simple: 1.34.9 or later, and while you are at it, audit every place your code touches an ares callback. The library now tolerates cancel-from-callback. Your wrappers may not.

---

**Bugs:** 3 memory corruption issues in c-ares async query lifetime handling
**Advisories:** [GHSA-rf6g-ww74-97qh](https://github.com/c-ares/c-ares/security/advisories/GHSA-rf6g-ww74-97qh), [GHSA-97vq-4mxv-7vhm](https://github.com/c-ares/c-ares/security/advisories/GHSA-97vq-4mxv-7vhm), both crediting me as finder, CVEs pending
**Fixed in:** c-ares 1.34.9 (October 2026)
**Related:** CVE-2026-33630 / GHSA-6wfj-rwm7-3542, the July 2026 fix these bugs orbit`,
};

export default post;
