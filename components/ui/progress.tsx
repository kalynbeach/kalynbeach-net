"use client";

import * as React from "react";
import {
  Progress as ProgressPrimitive,
  ProgressIndicator as ProgressIndicatorPrimitive,
  ProgressLabel as ProgressLabelPrimitive,
  ProgressTrack as ProgressTrackPrimitive,
  ProgressValue as ProgressValuePrimitive,
} from "@ui-sdk/react/progress";
import { cn } from "cn";

function Progress({
  className,
  children,
  size = "default",
  ...props
}: Omit<React.ComponentProps<typeof ProgressPrimitive>, "children"> & {
  children?: React.ReactNode;
  /**
   * "sm" is a 3px groove, a dithered progress line for a dense surface such
   * as a player bar. Its odd height starts and ends the groove's dither on
   * a lit row, as the default 8px groove cannot.
   */
  size?: "default" | "sm";
}) {
  return (
    <ProgressPrimitive
      data-size={size}
      className={cn("group/progress flex flex-wrap gap-3", className)}
      {...props}
    >
      {children}
      <ProgressTrack>
        <ProgressIndicator />
      </ProgressTrack>
    </ProgressPrimitive>
  );
}

function ProgressTrack({
  className,
  ...props
}: React.ComponentProps<typeof ProgressTrackPrimitive>) {
  return (
    <ProgressTrackPrimitive
      className={cn(
        "relative flex h-2 w-full items-center overflow-x-hidden rounded-none bg-muted dither-25 text-faint-foreground alloy-recessed group-data-[size=sm]/progress:h-0.75 dark:bg-background",
        className
      )}
      {...props}
    />
  );
}

function ProgressIndicator({
  className,
  ...props
}: React.ComponentProps<typeof ProgressIndicatorPrimitive>) {
  return (
    <ProgressIndicatorPrimitive
      className={cn(
        // A dithered signal ramp, sparse where it starts and solid at the
        // leading edge. rtl mirrors it with the indicator. The sweep's
        // translate is physical, so rtl reverses it and the mirrored bar runs
        // right to left, solid edge first. Under reduced motion a
        // still third-width bar would read as a third done, so indeterminate
        // progress fills the whole track with a still dither instead.
        // forced-fill opts the fill out of forced colors so it stays visible,
        // and the reduced-motion dither keeps its clear background there.
        "h-full forced-fill dither-ramp text-signal transition-[width] data-indeterminate:w-1/3 data-indeterminate:animate-progress-sweep motion-reduce:data-indeterminate:w-full motion-reduce:data-indeterminate:animate-none motion-reduce:data-indeterminate:bg-transparent motion-reduce:data-indeterminate:dither-50 motion-reduce:data-indeterminate:mask-none rtl:-scale-x-100 rtl:data-indeterminate:ms-auto rtl:data-indeterminate:[animation-direction:reverse] forced-colors:motion-reduce:data-indeterminate:bg-transparent!",
        className
      )}
      {...props}
    />
  );
}

function ProgressLabel({
  className,
  ...props
}: React.ComponentProps<typeof ProgressLabelPrimitive>) {
  return (
    <ProgressLabelPrimitive
      className={cn("type-label", className)}
      {...props}
    />
  );
}

function ProgressValue({
  className,
  ...props
}: React.ComponentProps<typeof ProgressValuePrimitive>) {
  return (
    <ProgressValuePrimitive
      className={cn(
        "ml-auto type-pixel text-muted-foreground tabular-nums",
        className
      )}
      {...props}
    />
  );
}

export {
  Progress,
  ProgressTrack,
  ProgressIndicator,
  ProgressLabel,
  ProgressValue,
};
