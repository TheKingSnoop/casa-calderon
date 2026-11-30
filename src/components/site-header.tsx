import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { Logo } from "./logo";
import { NavLink } from "./nav-link";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="border-b border-border">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-6"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-lg font-semibold tracking-tight"
        >
          <Logo size={40} />
          {/* On small phones the logo alone leads home, so the nav fits; the
              name stays in the link for screen readers. */}
          <span className="sr-only whitespace-nowrap min-[480px]:not-sr-only">
            {siteConfig.name}
          </span>
        </Link>
        {/* Tighter padding and gaps on phones: with three links the header
            has little room at 360px, and Linux fonts render a few px wider
            than Windows (about 10px here). The e2e test demands 4px spare. */}
        <div className="flex items-center gap-2 sm:gap-4">
          <ul className="flex items-center gap-3 text-sm sm:gap-6">
            <li>
              <NavLink href="/projects/">Projects</NavLink>
            </li>
            <li>
              <NavLink href="/achievements/">Achievements</NavLink>
            </li>
            <li>
              <NavLink href="/contact/">Contact</NavLink>
            </li>
          </ul>
          <ThemeToggle />
        </div>
      </nav>
    </header>
  );
}
