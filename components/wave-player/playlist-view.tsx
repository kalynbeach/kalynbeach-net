"use client";

/*
 * The Playlist view. It lists the tracks a site passes, in play order, and a
 * row plays its track. Rows are 32px, 44px under a coarse pointer. Each
 * title stays on one line in a kevelle/marquee, so no title changes a row's
 * height. An overflowing title rests on an ellipsis and scrolls while its
 * track plays, or while its row is hovered or keyboard-focused. The list's
 * title is a
 * paragraph that names the section, not a heading, so a site's own outline
 * decides where the player sits in it.
 */

import { useId } from "react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import { Empty, EmptyDescription } from "@/components/ui/empty";
import { Marquee } from "@/components/ui/marquee";

import { formatClock, formatCount } from "./format";
import { timesKnown } from "./status-view";
import { statusAttribute, type ViewInput } from "./transport";

/** The list shows no progress, so it takes no playhead and never renders per frame. */
export function PlaylistView({
  state,
  onCommand,
  className,
}: Omit<ViewInput, "playhead"> & {
  /** Layout classes only. */
  readonly className?: string;
}) {
  const title = useId();
  const playing = state.status.kind === "playing";
  const known = timesKnown(state);

  return (
    <section
      aria-labelledby={title}
      data-status={statusAttribute(state)}
      className={cn("flex w-full flex-col", className)}
    >
      <div className="flex h-13 items-center gap-2 pt-0.5 pr-3 pl-4">
        <p id={title} className="type-heading-3 text-foreground">
          Playlist
        </p>
        <span className="type-pixel font-label text-muted-foreground tabular-nums">
          {formatCount(state.tracks.length)}
        </span>
      </div>
      {state.tracks.length === 0 ? (
        <Empty>
          <EmptyDescription>No tracks yet.</EmptyDescription>
        </Empty>
      ) : (
        <ol className="flex flex-col px-1.5 pt-2 pb-3">
          {state.tracks.map((track, index) => {
            const current = index === state.current?.index;

            return (
              <li key={track.id}>
                <Button
                  variant={current ? "secondary" : "ghost"}
                  aria-current={current ? "true" : undefined}
                  onClick={() =>
                    onCommand({ type: "play-track", id: track.id })
                  }
                  className="w-full justify-between pointer-coarse:h-11"
                >
                  <Marquee play={current && playing ? "always" : "hover"}>
                    {track.title}
                  </Marquee>
                  <span className="flex shrink-0 items-center gap-2">
                    {current && playing ? (
                      <span aria-hidden="true" className="led" />
                    ) : null}
                    <span
                      className={cn(
                        "type-pixel tabular-nums",
                        current && known
                          ? "text-signal"
                          : "text-muted-foreground"
                      )}
                    >
                      {formatClock(current && !known ? null : track.duration)}
                    </span>
                  </span>
                </Button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
