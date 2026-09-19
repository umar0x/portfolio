import Link from "next/link";

import {
  StatusPageShell,
  statusLinkClassName,
  statusMutedLinkClassName,
} from "@/app/_shared/status-page-shell";

export default function NotFound() {
  return (
    <StatusPageShell
      mark="404"
      title="Page not found"
      description="That link doesn't go anywhere. Try the blog, or go home."
      actions={
        <>
          <Link href="/blog" className={statusLinkClassName}>
            Read the blog
          </Link>
          <Link href="/" className={statusMutedLinkClassName}>
            Home
          </Link>
        </>
      }
    />
  );
}
