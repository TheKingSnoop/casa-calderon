"use client";

import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { NavLink } from "./nav-link";
import { NAV_LINKS } from "./nav-links";

/**
 * The header links on phones (below `sm`): a "Menu" button that opens them
 * as a list under the header. A disclosure, not an ARIA menu: the links stay
 * ordinary links, reached with Tab.
 */
export function MobileMenu() {
  const pathname = usePathname();
  // The page the menu was opened on: navigating anywhere else closes it,
  // without an effect that resets state.
  const [openOn, setOpenOn] = useState<string | null>(null);
  const open = openOn === pathname;
  const close = () => setOpenOn(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const id = useId();

  useEffect(() => {
    if (!open) return;
    // Escape closes it and puts focus back on the button
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenOn(null);
      button.current?.focus();
    };
    // So does a tap anywhere outside the menu
    const onPointer = (event: PointerEvent) => {
      const target = event.target as Node;
      if (button.current?.contains(target) || panel.current?.contains(target))
        return;
      setOpenOn(null);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [open]);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpenOn(open ? null : pathname)}
        className="flex size-9 cursor-pointer items-center justify-center rounded-md text-muted hover:bg-surface hover:text-foreground sm:hidden"
      >
        <span className="sr-only">Menu</span>
        <MenuIcon open={open} />
      </button>
      {/* Positioned against the <header>, full width under it */}
      <div
        ref={panel}
        id={id}
        hidden={!open}
        // A link to the page you're already on doesn't change the path
        onClick={(event) => {
          if ((event.target as Element).closest("a")) close();
        }}
        className="absolute inset-x-0 top-full z-20 border-b border-border bg-background shadow-md sm:hidden"
      >
        <ul className="mx-auto flex max-w-5xl flex-col px-4 py-2">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              {/* Full-width rows, at least 44px tall to tap (WCAG 2.5.8) */}
              <NavLink href={link.href} className="block py-3 text-base">
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

/** Three bars, or a cross when open */
function MenuIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden="true"
    >
      {open ? (
        <path d="M6 6l12 12M18 6L6 18" />
      ) : (
        <path d="M4 7h16M4 12h16M4 17h16" />
      )}
    </svg>
  );
}
