"use client";

import * as React from "react";
import { Label as LabelPrimitive } from "@ui-sdk/react/label";
import { cn } from "cn";

// FieldLabel renders ui-sdk's field label, not this part, so it takes these
// classes: rendering one ui-sdk part as another would replace its data-slot.
const labelClasses =
  "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50";

function Label({
  className,
  ...props
}: React.ComponentProps<typeof LabelPrimitive>) {
  return <LabelPrimitive className={cn(labelClasses, className)} {...props} />;
}

export { Label, labelClasses };
