import * as React from "react";
import {
  Slider as SliderPrimitive,
  SliderControl,
  SliderIndicator,
  SliderThumb,
  SliderTrack,
} from "@ui-sdk/react/slider";
import { cn } from "cn";

import type { AccessibleName } from "@/lib/accessible-name";

function Slider({
  className,
  defaultValue,
  value,
  min = 0,
  max = 100,
  thumbLabels,
  ticks,
  ...props
}: React.ComponentProps<typeof SliderPrimitive> & {
  /**
   * Accessible names for the thumbs, by index. Without them each thumb uses
   * the slider's aria-label, or its aria-labelledby when that is set instead.
   * Either beats the label of a Field around the slider.
   */
  thumbLabels?: string[];
  /**
   * The number of divisions to rule under a horizontal track. Pair it with
   * a step that divides the range into that many divisions so the thumb
   * stops on the ticks. Vertical sliders draw no ticks.
   */
  ticks?: number;
} & AccessibleName) {
  // One thumb per array entry. A number, or no value at all, is one thumb.
  const thumbCount = Array.isArray(value)
    ? value.length
    : Array.isArray(defaultValue)
      ? defaultValue.length
      : 1;

  return (
    <SliderPrimitive
      className={cn(
        "group/slider data-horizontal:w-full data-vertical:h-full",
        className
      )}
      defaultValue={defaultValue}
      value={value}
      min={min}
      max={max}
      {...props}
    >
      {/*
       * ui-sdk takes presses on the Control, which is as thin as the track
       * because the thumbs are absolutely positioned, and blocks touch
       * scrolling on it. Under a coarse pointer, each thumb's ::after grows
       * to 44px instead, 17px out from inside the thumb's 1px border, so a
       * vertical swipe that starts beside the thumb scrolls the page rather
       * than moving the value.
       */}
      <SliderControl className="relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col">
        {/*
         * ui-sdk centers each thumb on its value, so the track insets half a
         * thumb from each end and the rail, its ::before, reaches back out.
         * The thumbs then stop at the rail's edges, and the fill starts at
         * the rail's start.
         */}
        <SliderTrack className="text-faint-foreground before:dither-50 relative grow rounded-none select-none before:absolute data-horizontal:mx-1.5 data-horizontal:h-1 data-horizontal:before:-inset-x-1.5 data-horizontal:before:inset-y-0 data-vertical:my-1.5 data-vertical:w-1 data-vertical:before:inset-x-0 data-vertical:before:-inset-y-1.5">
          <SliderIndicator className="bg-primary box-content select-none data-horizontal:-ms-1.5 data-horizontal:h-full data-horizontal:ps-1.5 data-vertical:-mb-1.5 data-vertical:w-full data-vertical:pb-1.5" />
          {/*
           * ui-sdk focuses a hidden range input inside each thumb, so the
           * ring and the dark glow key on has-focus-visible, not
           * focus-visible. In dark the thumb's color is the signal, so the
           * glow draws in it, and the border takes the core step while
           * focused or dragged. A drag that starts on the track moves the
           * thumb without pressing it, so data-dragging keys the glow as
           * well as active.
           */}
          {Array.from({ length: thumbCount }, (_, index) => {
            const label = thumbLabels?.[index] ?? props["aria-label"];
            const labelledBy =
              thumbLabels?.[index] === undefined
                ? props["aria-labelledby"]
                : undefined;

            return (
              <SliderThumb
                key={index}
                index={index}
                aria-label={label}
                // A Field names its control with aria-labelledby, which would
                // beat this label. An empty one replaces it and names nothing.
                aria-labelledby={
                  labelledBy ?? (label === undefined ? undefined : "")
                }
                className="border-ring bg-background alloy-raised ring-ring has-focus-visible:aura-focus dark:text-signal dark:active:border-signal-bright dark:active:glow dark:has-focus-visible:border-signal-bright dark:has-focus-visible:glow dark:data-dragging:border-signal-bright dark:data-dragging:glow relative block size-3 shrink-0 rounded-none border shadow-none select-none after:absolute after:-inset-2 disabled:pointer-events-none disabled:opacity-50 has-focus-visible:ring-2 has-focus-visible:outline-hidden pointer-coarse:after:-inset-4.25"
              />
            );
          })}
        </SliderTrack>
      </SliderControl>
      {/*
       * The 12px thumb stops half a thumb in from each track edge. Inset the
       * strip by that amount, with a pitch one pixel short so the last tick
       * lands on the last pixel.
       */}
      {ticks !== undefined && props.orientation !== "vertical" ? (
        <div
          aria-hidden="true"
          data-slot="slider-ticks"
          className="tick-strip text-faint-foreground mx-1.5 mt-1.5 group-data-disabled/slider:opacity-50"
          style={
            {
              "--tick-pitch": `calc((100% - 1px) / ${ticks})`,
            } as React.CSSProperties
          }
        />
      ) : null}
    </SliderPrimitive>
  );
}

export { Slider };
