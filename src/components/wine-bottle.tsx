import type { WineType } from "@/lib/content";

/**
 * A drawn bottle, coloured by type (ADR-0009): stands in for a photo until
 * there is one. Decorative (the card names the type in text), so it's
 * hidden from screen readers. The outline uses currentColor, so it shows
 * on both themes, even for a dark red bottle on a dark background.
 */
export function WineBottle({
  type,
  className = "",
}: {
  type: WineType;
  className?: string;
}) {
  const sparkling = type === "sparkling";
  return (
    <svg
      viewBox="0 0 40 120"
      aria-hidden="true"
      focusable="false"
      className={`shrink-0 text-foreground ${className}`}
    >
      {/* Glass */}
      <path
        d="M16 4h8v26c0 9 10 13 10 23v57a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5V53c0-10 10-14 10-23z"
        fill={`var(--wine-${type})`}
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.5"
      />
      {/* Capsule (foil, or a sparkling wine's cage) */}
      <path
        d={sparkling ? "M15 3h10v17H15z" : "M15.5 3h9v12h-9z"}
        fill="currentColor"
        fillOpacity={sparkling ? 0.55 : 0.4}
      />
      {/* Label */}
      <rect
        x="10"
        y="64"
        width="20"
        height="28"
        rx="2"
        fill="var(--background)"
        fillOpacity="0.9"
        stroke="currentColor"
        strokeOpacity="0.25"
      />
      <path
        d="M14 72h12M14 78h12M16 84h8"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Bubbles */}
      {sparkling && (
        <g fill="var(--background)" fillOpacity="0.8">
          <circle cx="15" cy="56" r="1.6" />
          <circle cx="22" cy="50" r="1.2" />
          <circle cx="26" cy="58" r="1.4" />
          <circle cx="19" cy="99" r="1.2" />
          <circle cx="25" cy="104" r="1.6" />
        </g>
      )}
    </svg>
  );
}
