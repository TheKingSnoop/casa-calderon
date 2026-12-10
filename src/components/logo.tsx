import type { SVGProps } from "react";
import { CAULDRON_PATH } from "./logo-path";

/**
 * Casa Calderon logo: a cauldron (a nod to "Calderon") with a rubber duck
 * and bubbles, traced by Israel. The family chose it on 2026-12-09, replacing
 * the geometric dog badge.
 * Source of truth (unchanged original): assets/logo/logo-cauldron.svg
 *
 * Two versions, picked by size unless `variant` says otherwise:
 * - Full (64px and up): the original path, cropped close to the drawing.
 *   It's taller than wide, so it keeps its own width at the given height.
 * - Simple (under 64px, e.g. the 40px header): a simplified, bolder redraw
 *   (pot, rim, handles, legs, duck and one bubble). At small sizes the
 *   original's thin lines, eye and four bubbles blur into specks. The hero
 *   uses it at 72px too (the family preferred it there, 2026-12-09).
 *
 * Colour follows the surrounding text (`currentColor`), so it works in light
 * mode, dark mode and on the cover photo. The original's holes (evenodd)
 * show whatever is behind it, so no background colour is needed.
 *
 * The browser tab icon (src/app/icon.svg) is the small version with its own
 * theme colours; update it too if the logo changes.
 *
 * Decorative: it always sits next to the site name, so screen readers skip it.
 */
export function Logo({
  size = 40,
  variant = size >= 64 ? "full" : "simple",
  className,
}: {
  /** Height in pixels (and width, for the simple square version) */
  size?: number;
  /** Defaults to "full" from 64px and "simple" below that */
  variant?: "full" | "simple";
  className?: string;
}) {
  const common = {
    "aria-hidden": true,
    focusable: false,
    className,
    "data-logo": "cauldron",
  } as const;

  if (variant === "full") {
    return (
      <svg
        {...common}
        viewBox="278 212 452 600"
        height={size}
        width={Math.round((size * 452) / 600)}
      >
        <path fill="currentColor" fillRule="evenodd" d={CAULDRON_PATH} />
      </svg>
    );
  }

  return <LogoSmall {...common} size={size} />;
}

/** The simplified version; keep in step with src/app/icon.svg */
function LogoSmall({
  size,
  ...rest
}: { size: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...rest}
      viewBox="266 340 476 476"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {/* bubble */}
      <circle cx="602" cy="392" r="32" strokeWidth="24" />
      {/* duck: beak, head and body */}
      <g fill="currentColor" stroke="none">
        <path d="M428 402 L392 414 L426 426 Z" />
        <circle cx="454" cy="410" r="29" />
        <path d="M410 482 C408 454 428 438 454 438 C474 438 484 448 502 446 C514 444 520 432 528 430 C538 448 540 470 536 482 Z" />
      </g>
      {/* rim */}
      <rect
        x="302"
        y="478"
        width="404"
        height="40"
        rx="20"
        fill="currentColor"
        stroke="none"
      />
      {/* pot */}
      <path
        d="M350 518 C308 585 304 696 372 752 C440 804 568 804 636 752 C704 696 700 585 658 518"
        strokeWidth="30"
      />
      {/* handles */}
      <path d="M326 568 C292 566 290 614 324 618" strokeWidth="22" />
      <path d="M682 568 C716 566 718 614 684 618" strokeWidth="22" />
      {/* legs */}
      <path d="M400 778 L392 800" strokeWidth="28" />
      <path d="M608 778 L616 800" strokeWidth="28" />
    </svg>
  );
}
