"use client";

/*
 * The mini player, laid out for a narrow column rather than shrunk from the
 * card. It fills its container up to 240 wide, on a small Kevelle Card.
 *
 * A masthead spans the card: the title beside the expand control, then the
 * artist. The title stays on one line in a kevelle/marquee, so no title
 * changes the card's height. An overflowing title rests on an ellipsis and
 * scrolls while the track plays or while the player is hovered or
 * keyboard-focused. Under the masthead a deck sets the 72px screen beside a
 * large elapsed reading over the duration, with the transport under the
 * reading. A thin seek line closes the card. Below 240 the deck's reading
 * and transport wrap under the screen, so a narrower column never scrolls
 * sideways.
 */

import type { ReactElement, ReactNode } from "react";
import { ArrowsOutSimpleIcon } from "@phosphor-icons/react";
import { cn } from "cn";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Marquee } from "@/components/ui/marquee";

import { Clock } from "./readouts";
import { Screen } from "./screen";
import { SeekLine } from "./seek-bar";
import { ScreenOverlay } from "./status";
import { timesKnown } from "./status-view";
import { PlayerRegion, Transport, type ViewInput } from "./transport";

export function MiniView({
  state,
  playhead,
  onCommand,
  screen,
  expand,
  className,
}: ViewInput & {
  /** What the screen box shows, such as a frame's dock of the provider's screen. Absent: an empty box. */
  readonly screen?: ReactNode;
  /** The link the expand control renders as, such as <Link href="/music" />. Absent: no control. */
  readonly expand?: ReactElement;
  /** Layout classes only. */
  readonly className?: string;
}) {
  const current = state.current;
  const known = timesKnown(state);

  return (
    <PlayerRegion
      state={state}
      onCommand={onCommand}
      className={cn(
        "flex w-full max-w-60 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:aura-focus",
        className
      )}
    >
      <Card size="sm" className="w-full">
        <CardHeader>
          <CardTitle>
            <Marquee
              play={state.status.kind === "playing" ? "always" : "hover"}
            >
              {current?.track.title ?? "No tracks"}
            </Marquee>
          </CardTitle>
          {expand ? (
            <CardAction>
              {/* Button's render prop keeps the site's router element, so a
                  Next Link navigates on the client and playback carries on. */}
              <Button
                variant="outline"
                size="icon"
                render={expand}
                aria-label="Open player"
              >
                <ArrowsOutSimpleIcon aria-hidden="true" />
              </Button>
            </CardAction>
          ) : null}
          <p className="type-caption text-muted-foreground min-h-4 min-w-0">
            {current?.track.artist}
          </p>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-stretch gap-3">
              <Screen
                size="mini"
                overlay={<ScreenOverlay state={state} fit="compact" />}
              >
                {screen}
              </Screen>
              <div className="flex flex-1 flex-col justify-between gap-2">
                <Clock
                  playhead={playhead}
                  known={known}
                  duration={current?.track.duration ?? null}
                  size="mini"
                />
                <Transport
                  state={state}
                  onCommand={onCommand}
                  size="mini"
                  className="justify-start"
                />
              </div>
            </div>
            <SeekLine state={state} playhead={playhead} onCommand={onCommand} />
          </div>
        </CardContent>
      </Card>
    </PlayerRegion>
  );
}
