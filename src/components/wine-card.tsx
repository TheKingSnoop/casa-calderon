import { drinkWindow, WINE_TYPE_LABELS } from "@/lib/cellar";
import type { Wine } from "@/lib/content";
import { Badge } from "./badges";
import { WineBottle } from "./wine-bottle";

/**
 * One wine in the Cellar (FR-48). No hooks, so the server page (the no-JS
 * fallback) and the client-side filtered list render the same card.
 */
export function WineCard({ wine, year }: { wine: Wine; year: number }) {
  const drink = drinkWindow(wine, year);
  const place = [wine.region, wine.country].filter(Boolean).join(", ");
  const bottle = [
    wine.bottleSize,
    wine.alcohol !== undefined ? `${wine.alcohol}% alcohol` : undefined,
  ].filter(Boolean);

  return (
    <article className="flex h-full gap-4 rounded-lg border border-border p-4">
      <WineBottle type={wine.type} className="h-28 w-10" />
      <div className="flex min-w-0 flex-col gap-2">
        <header>
          <h2 className="font-semibold leading-snug">{wine.name}</h2>
          <p className="text-sm text-muted">
            {wine.producer} ·{" "}
            {wine.vintage === "NV" ? "Non-vintage" : wine.vintage}
          </p>
          <p className="text-sm text-muted">{place}</p>
        </header>

        <div className="flex flex-wrap gap-2">
          <Badge>{WINE_TYPE_LABELS[wine.type]}</Badge>
          {drink && (
            <Badge>
              {drink.label}
              <span className="sr-only">: </span>
              <span aria-hidden="true">&nbsp;·&nbsp;</span>
              {drink.years}
            </Badge>
          )}
        </div>

        {wine.styleNotes && <p className="text-sm">{wine.styleNotes}</p>}

        <dl className="grid gap-1 text-sm">
          {wine.grapes && <Detail term="Grapes">{wine.grapes}</Detail>}
          {wine.foodPairing && (
            <Detail term="Pairs with">{wine.foodPairing}</Detail>
          )}
          {bottle.length > 0 && (
            <Detail term="Bottle">{bottle.join(" · ")}</Detail>
          )}
        </dl>
      </div>
    </article>
  );
}

function Detail({ term, children }: { term: string; children: string }) {
  return (
    <div>
      <dt className="inline font-medium">{term}: </dt>
      <dd className="inline text-muted">{children}</dd>
    </div>
  );
}

export function WineGrid({ wines, year }: { wines: Wine[]; year: number }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {wines.map((wine) => (
        <li key={wine.slug}>
          <WineCard wine={wine} year={year} />
        </li>
      ))}
    </ul>
  );
}
