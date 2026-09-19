"use client";

import { useEffect } from "react";

import { capturePostHogEvent } from "@/lib/analytics/client";

/**
 * Copy-code button — progressively enhances every <pre> block in a blog post.
 * Injected via JS (not SSR'd) so the static HTML stays clean; if JS fails,
 * the code is still perfectly readable.
 */
export function CopyCodeButtons() {
  useEffect(() => {
    const pres = document.querySelectorAll<HTMLPreElement>(
      ".post-body pre:not([data-no-copy])",
    );
    const cleanups: (() => void)[] = [];

    pres.forEach((pre) => {
      if (pre.dataset["copyEnhanced"]) return;
      pre.dataset["copyEnhanced"] = "true";

      const wrapper = document.createElement("div");
      wrapper.className = "code-block-wrapper";
      pre.parentNode?.insertBefore(wrapper, pre);
      wrapper.appendChild(pre);

      // Horizontal-scroll fade hint for wide blocks.
      const updateFade = () => {
        const atEnd = pre.scrollLeft + pre.clientWidth >= pre.scrollWidth - 4;
        wrapper.classList.toggle("is-scroll-end", atEnd);
      };
      wrapper.classList.toggle(
        "has-overflow",
        pre.scrollWidth > pre.clientWidth,
      );
      pre.addEventListener("scroll", updateFade, { passive: true });
      window.addEventListener("resize", updateFade, { passive: true });
      updateFade();

      const button = document.createElement("button");
      button.type = "button";
      button.className = "code-copy-btn";
      button.setAttribute("aria-label", "Copy code to clipboard");
      button.textContent = "copy";

      const onClick = async () => {
        const code =
          pre.querySelector("code")?.textContent ?? pre.textContent ?? "";

        let copied = false;
        try {
          await navigator.clipboard.writeText(code);
          copied = true;
        } catch {
          // Fallback for browsers/contexts without the async clipboard API.
          try {
            const field = document.createElement("textarea");
            field.value = code;
            field.setAttribute("readonly", "");
            field.style.position = "fixed";
            field.style.left = "-9999px";
            document.body.appendChild(field);
            field.select();
            copied = document.execCommand("copy");
            document.body.removeChild(field);
          } catch {
            copied = false;
          }
        }

        if (copied) {
          capturePostHogEvent("blog_code_copied");
          button.textContent = "copied";
          button.dataset["copied"] = "true";
          setTimeout(() => {
            button.textContent = "copy";
            button.dataset["copied"] = "false";
          }, 1500);
        } else {
          button.textContent = "failed";
          setTimeout(() => {
            button.textContent = "copy";
          }, 1500);
        }
      };
      button.addEventListener("click", onClick);

      wrapper.appendChild(button);

      cleanups.push(() => {
        button.removeEventListener("click", onClick);
        pre.removeEventListener("scroll", updateFade);
        window.removeEventListener("resize", updateFade);
      });
    });

    return () => {
      cleanups.forEach((cleanup) => cleanup());
    };
  }, []);

  return null;
}
