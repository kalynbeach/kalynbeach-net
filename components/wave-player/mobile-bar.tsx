"use client";

/*
 * The bar for narrow screens, on a small Kevelle Card with the card's plain
 * edge. One row holds the screen, the title over the time, and the
 * transport; the thin progress line runs under it. No seek bar. The title
 * stays on one line in a kevelle/marquee and takes the row's free width, so
 * no title changes the bar's height. An overflowing title rests on an
 * ellipsis and scrolls while the track plays or while the bar is hovered or
 * keyboard-focused.
 */

import type { ReactNode } from "react";
import { cn } from "cn";

import { Card, CardContent } from "@/components/ui/card";
import { Marquee } from "@/components/ui/marquee";

import { ProgressLine } from "./progress-line";
import { Clock } from "./readouts";
import { Screen } from "./screen";
import { ScreenOverlay } from "./status";
import { timesKnown } from "./status-view";
import { PlayerRegion, Transport, type ViewInput } from "./transport";

export function MobileBarView({
  state,
  playhead,
  onCommand,
  screen,
  className,
}: ViewInput & {
  readonly screen?: ReactNode;
  /** Layout classes only: the site places the bar, such as fixed inset-x-3 bottom-8. */
  readonly className?: string;
}) {
  const current = state.current;
  const known = timesKnown(state);
  const duration = current?.track.duration ?? null;

  return (
    <PlayerRegion
      state={state}
      onCommand={onCommand}
      className={cn(
        "flex w-full focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:aura-focus",
        className
      )}
    >
      <Card size="sm" className="w-full">
        <CardContent>
          <div className="flex items-center justify-between gap-3">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <Screen
                size="bar"
                overlay={<ScreenOverlay state={state} fit="compact" />}
              >
                {screen}
              </Screen>
              {/* The Marquee adds no width of its own, so the column grows
                  to the transport and the title gets the row's free width. */}
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="type-heading-3">
                  <Marquee
                    play={state.status.kind === "playing" ? "always" : "hover"}
                  >
                    {current?.track.title ?? "No tracks"}
                  </Marquee>
                </p>
                <Clock
                  playhead={playhead}
                  known={known}
                  duration={duration}
                  size="bar"
                />
              </div>
            </div>
            <Transport
              state={state}
              onCommand={onCommand}
              size="bar"
              className="shrink-0"
            />
          </div>
        </CardContent>
        <CardContent>
          <ProgressLine
            playhead={playhead}
            duration={known ? duration : null}
            label="Track progress"
          />
        </CardContent>
      </Card>
    </PlayerRegion>
  );
}
