import * as React from "react";
import { Input as InputPrimitive } from "@ui-sdk/react/input";
import { cn } from "cn";

const inputClasses =
  "h-8 w-full min-w-0 rounded-none border border-border alloy-well border-b-input bg-muted/50 px-2.5 py-1 text-base file:inline-flex file:h-6 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-foreground placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:not-in-data-[slot=input-group]:aura-focus disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:not-focus-visible:ring-destructive/20 md:text-sm dark:bg-background dark:aria-invalid:not-focus-visible:ring-destructive/40";

function Input({
  className,
  ...props
}: React.ComponentProps<typeof InputPrimitive>) {
  return <InputPrimitive className={cn(inputClasses, className)} {...props} />;
}

export { Input, inputClasses };
