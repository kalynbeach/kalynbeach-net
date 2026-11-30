"use client";

/*
 * The card, on a Kevelle Card. It fills its container up to 340 wide, as in
 * the Paper frame, and shrinks below that without overflowing. Its rows are
 * the title, the screen, the byline, the tag, the bar-waveform seek bar, and
 * the transport. The title row holds the title alone. The title stays on one
 * line in a kevelle/marquee, so no title changes the card's height. An
 * overflowing title rests on an ellipsis and scrolls while the track plays
 * or while the card is hovered or keyboard-focused.
 */

import type { ReactNode } from "react";
import { cn } from "cn";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Marquee } from "@/components/ui/marquee";

import { formatOrdinal } from "./format";
import { Screen } from "./screen";
import { SeekBar } from "./seek-bar";
import { ScreenOverlay } from "./status";
import { PlayerRegion, Transport, type ViewInput } from "./transport";

export function CardView({
  state,
  playhead,
  onCommand,
  screen,
  className,
}: ViewInput & {
  /** What the screen box shows, such as a frame's dock of the provider's screen. Absent: an empty box. */
  readonly screen?: ReactNode;
  /** Layout classes only. */
  readonly className?: string;
}) {
  const current = state.current;

  const byline = [current?.track.artist, current?.track.record]
    .filter(Boolean)
    .join(" · ");

  return (
    <PlayerRegion
      state={state}
      onCommand={onCommand}
      className={cn(
        "flex w-full max-w-85 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:aura-focus",
        className
      )}
    >
      <Card className="w-full">
        <CardHeader>
          <CardTitle>
            <Marquee
              play={state.status.kind === "playing" ? "always" : "hover"}
            >
              {current?.track.title ?? "No tracks"}
            </Marquee>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3">
            <Screen
              size="card"
              overlay={<ScreenOverlay state={state} fit="full" />}
            >
              {screen}
            </Screen>
            {current ? (
              <div className="flex flex-col gap-1">
                <div className="flex min-h-5 items-start justify-between gap-2">
                  <p className="type-caption text-muted-foreground min-w-0">
                    {byline}
                  </p>
                  <span className="type-pixel font-label text-muted-foreground shrink-0 tabular-nums">
                    {formatOrdinal(current.index, state.tracks.length)}
                  </span>
                </div>
                {current.track.tag ? (
                  <Badge variant="outline" face="label">
                    {current.track.tag}
                  </Badge>
                ) : null}
              </div>
            ) : null}
            <SeekBar state={state} playhead={playhead} onCommand={onCommand} />
          </div>
        </CardContent>
        <CardContent>
          <Transport state={state} onCommand={onCommand} size="card" />
        </CardContent>
      </Card>
    </PlayerRegion>
  );
}
