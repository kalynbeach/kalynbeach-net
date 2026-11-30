"use client";

import type * as React from "react";
import {
  Radio as RadioPrimitive,
  RadioGroup as RadioGroupPrimitive,
  RadioIndicator,
} from "@ui-sdk/react/radio";
import { cn } from "cn";

function RadioGroup({
  className,
  ...props
}: React.ComponentProps<typeof RadioGroupPrimitive>) {
  return (
    <RadioGroupPrimitive
      className={cn("group/radio-group grid w-full gap-2", className)}
      {...props}
    />
  );
}

// A Field marks its radio group invalid, not each radio, so a radio takes the
// invalid edge from its group as well as from its own aria-invalid.
function RadioGroupItem({
  className,
  ...props
}: React.ComponentProps<typeof RadioPrimitive>) {
  return (
    <RadioPrimitive
      className={cn(
        // oxlint-disable-next-line kkb/design-radius -- Radio controls are round under DESIGN.md Radius. (expires 2027-04-22, approved: Kalyn)
        "group/radio-group-item peer relative flex aspect-square size-4 shrink-0 rounded-full border border-input bg-background alloy-raised group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input group-aria-invalid/radio-group:border-destructive group-aria-invalid/radio-group:ring-2 group-aria-invalid/radio-group:not-focus-visible:ring-destructive/20 after:absolute after:-inset-x-3 after:-inset-y-2 not-data-checked:not-data-disabled:hover:alloy-hover focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:aura-focus active:translate-y-px aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:not-focus-visible:ring-destructive/20 dark:group-aria-invalid/radio-group:not-focus-visible:ring-destructive/40 dark:aria-invalid:not-focus-visible:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary group-aria-invalid/radio-group:data-checked:border-destructive aria-invalid:data-checked:border-destructive data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      )}
      {...props}
    >
      <RadioIndicator className="flex size-4 items-center justify-center">
        {/* oxlint-disable-next-line kkb/design-radius -- The selected radio dot is round. (expires 2027-04-22, approved: Kalyn) */}
        <span className="bg-primary-foreground absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full" />
      </RadioIndicator>
    </RadioPrimitive>
  );
}

export { RadioGroup, RadioGroupItem };
