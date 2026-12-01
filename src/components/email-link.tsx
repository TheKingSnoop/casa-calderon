"use client";

import { useState } from "react";
import { decodeEmail } from "@/lib/format";

/**
 * Email link without the address in the page's HTML (NFR-6). The server
 * renders an encoded value, and the address is decoded only when a visitor
 * clicks "Show email". Scrapers that read the HTML never see it.
 * With `copyable`, a "Copy" button follows the revealed address (handy when
 * a visitor has no mail app set up, so `mailto:` does nothing).
 */
export function EmailLink({
  encoded,
  className,
  copyable = false,
}: {
  encoded: string;
  className?: string;
  copyable?: boolean;
}) {
  const [email, setEmail] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  if (!email) {
    return (
      <button
        type="button"
        className={`${className ?? ""} cursor-pointer`}
        onClick={() => setEmail(decodeEmail(encoded))}
      >
        Show email
      </button>
    );
  }

  const link = (
    <a href={`mailto:${email}`} className={className}>
      {email}
    </a>
  );
  if (!copyable) return link;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
    } catch {
      // Clipboard blocked (old browser, permissions): the address is still
      // on screen to select by hand.
    }
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1">
      {link}
      <button
        type="button"
        onClick={copy}
        className="cursor-pointer rounded-md border border-border px-2.5 py-1 text-sm text-muted hover:text-foreground"
      >
        {copied ? "Copied" : "Copy"}
      </button>
      {/* Announce the copy to screen readers */}
      <span role="status" className="sr-only">
        {copied ? "Email address copied" : ""}
      </span>
    </span>
  );
}
