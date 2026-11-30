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
        className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-6 py-4"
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
        <div className="flex items-center gap-3 sm:gap-4">
          <ul className="flex items-center gap-4 text-sm sm:gap-6">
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
