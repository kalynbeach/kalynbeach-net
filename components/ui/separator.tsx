"use client";

import type * as React from "react";
import * as SeparatorPrimitive from "@ui-sdk/react/separator";
import { cn } from "cn";

function Separator({
  className,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Separator>) {
  return (
    <SeparatorPrimitive.Separator
      className={cn(
        "shrink-0 bg-border data-horizontal:h-px data-horizontal:w-full data-vertical:w-px data-vertical:self-stretch",
        className
      )}
      {...props}
    />
  );
}

export { Separator };
