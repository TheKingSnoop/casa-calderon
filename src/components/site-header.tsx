import Link from "next/link";
import { siteConfig } from "@/lib/site";
import { Logo } from "./logo";
import { MobileMenu } from "./mobile-menu";
import { NavLink } from "./nav-link";
import { NAV_LINKS } from "./nav-links";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    // relative: the phone menu opens just under the header, full width
    <header className="relative border-b border-border">
      <nav
        aria-label="Main"
        className="mx-auto flex max-w-5xl items-center justify-between gap-2 px-4 py-4 sm:gap-4 sm:px-6"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2.5 text-lg font-semibold tracking-tight"
        >
          <Logo size={40} />
          <span className="whitespace-nowrap">{siteConfig.name}</span>
        </Link>
        <div className="flex items-center gap-1 sm:gap-4">
          {/* From tablet width up the links sit in the bar; on phones they
              move into the menu (mobile-menu.tsx) */}
          <ul className="hidden items-center gap-6 text-sm sm:flex">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <NavLink href={link.href}>{link.label}</NavLink>
              </li>
            ))}
          </ul>
          <ThemeToggle />
          <MobileMenu />
        </div>
      </nav>
    </header>
  );
}
