import Link from "next/link";
import { siteConfig } from "@/lib/site";

export function SiteFooter() {
  // Evaluated at build time (static export); a yearly rebuild keeps it current.
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-border">
      <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-x-6 gap-y-2 px-6 py-6 text-sm text-muted">
        <p>
          © {year} {siteConfig.name}. Built by the Calderon Patiño family.
        </p>
        <Link
          href="/privacy/"
          className="underline underline-offset-2 hover:text-foreground"
        >
          Privacy
        </Link>
      </div>
    </footer>
  );
}
