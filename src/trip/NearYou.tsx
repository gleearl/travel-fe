import { useMemo } from "react";
import type { Place } from "../lib/api/types";
import { NEARBY_KM, formatDistance, nearest, type Point } from "../lib/geo";
import { KindIcon } from "../lib/kindIcons";
import { useKinds } from "../lib/useKinds";
import { Stamp } from "../ui/Stamp";

/* What the locate button found: the trip's places closest to where you are
   standing, nearest first, each with how far. Sits at the top of the panel so
   it is the first thing the sheet shows after the map has zoomed to you.

   Rows rather than full cards: this answers "which one is closest?", and the
   full card for any of them is already in the list below. */
export function NearYou({
  here,
  places,
  selectedId,
  onSelect,
  onClose,
}: {
  here: Point;
  /** What the filters let through — the same set the map is drawing. */
  places: Place[];
  selectedId: number | null;
  onSelect: (id: number) => void;
  onClose: () => void;
}) {
  const { kindOf } = useKinds();
  const { within, items } = useMemo(() => nearest(places, here), [places, here]);

  return (
    <section aria-labelledby="near-you" className="mt-3.5 rounded-card border border-rule bg-surface">
      <div className="flex items-center justify-between gap-2 border-b border-rule py-1 pr-1 pl-3.5">
        <h2 id="near-you" className="flex items-center gap-2">
          <span aria-hidden="true" className="h-2 w-2 rounded-pill bg-you shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-you)_22%,transparent)]" />
          <Stamp className="!text-ink">{within ? "Near you" : "Nearest to you"}</Stamp>
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Hide places near you"
          className="grid h-9 w-9 place-items-center rounded-card text-ink-3 hover:bg-accent-soft hover:text-ink"
        >
          <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
            <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>

      {items.length === 0 ? (
        <p className="px-3.5 py-3 text-[0.875rem] text-ink-2">No places to measure from yet.</p>
      ) : (
        <>
          {!within ? (
            <p className="px-3.5 pt-2.5 text-[0.8125rem] text-ink-3">
              Nothing on this trip within {formatDistance(NEARBY_KM)}. These are the closest.
            </p>
          ) : null}
          <ul className="py-1">
            {items.map(({ place, km }) => {
              const kind = kindOf(place.category);
              const selected = place.id === selectedId;
              return (
                <li key={place.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(place.id)}
                    aria-current={selected ? "true" : undefined}
                    className={[
                      "flex min-h-11 w-full items-center gap-2.5 px-3.5 py-1.5 text-left hover:bg-accent-soft",
                      selected ? "bg-accent-soft" : "",
                    ].join(" ")}
                  >
                    <span
                      aria-hidden="true"
                      className="grid h-6 w-6 shrink-0 place-items-center rounded-pill"
                      style={
                        place.visited
                          ? { border: `2px solid ${kind.color}`, color: kind.color }
                          : { background: kind.color, color: "var(--color-paper)" }
                      }
                    >
                      <KindIcon id={kind.icon} size={13} />
                    </span>
                    <span className="min-w-0 flex-1 truncate font-display text-[1rem] text-ink">{place.name}</span>
                    <span className="shrink-0 text-[0.8125rem] text-ink-2 tabular-nums">{formatDistance(km)}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
