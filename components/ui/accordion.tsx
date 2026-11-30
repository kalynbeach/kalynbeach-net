"use client";

import type * as React from "react";
import * as AccordionPrimitive from "@ui-sdk/react/accordion";
import { cn } from "cn";
import { CaretDownIcon, CaretUpIcon } from "@phosphor-icons/react";

function Accordion({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Accordion>) {
  return (
    <AccordionPrimitive.Accordion
      className={cn("flex w-full flex-col", className)}
      {...props}
    />
  );
}

function AccordionItem({
  className,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.AccordionItem>) {
  return (
    <AccordionPrimitive.AccordionItem
      className={cn("not-last:border-b", className)}
      {...props}
    />
  );
}

function AccordionTrigger({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof AccordionPrimitive.AccordionTrigger>,
  "children"
> & { children?: React.ReactNode }) {
  return (
    <AccordionPrimitive.AccordionHeader className="flex">
      <AccordionPrimitive.AccordionTrigger
        className={cn(
          "group/accordion-trigger relative flex flex-1 items-start justify-between rounded-none border border-transparent py-2.5 text-start text-sm font-medium hover:underline focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden focus-visible:aura-focus focus-visible:after:border-ring **:data-[slot=accordion-trigger-icon]:ms-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground data-disabled:pointer-events-none data-disabled:opacity-50",
          className
        )}
        {...props}
      >
        {children}
        <CaretDownIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none shrink-0 group-aria-expanded/accordion-trigger:hidden"
        />
        <CaretUpIcon
          data-slot="accordion-trigger-icon"
          className="pointer-events-none hidden shrink-0 group-aria-expanded/accordion-trigger:inline"
        />
      </AccordionPrimitive.AccordionTrigger>
    </AccordionPrimitive.AccordionHeader>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: Omit<
  React.ComponentProps<typeof AccordionPrimitive.AccordionPanel>,
  "children"
> & { children?: React.ReactNode }) {
  return (
    <AccordionPrimitive.AccordionPanel
      className="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-(--duration-large) ease-out data-ending-style:h-0 data-starting-style:h-0 motion-reduce:transition-none"
      {...props}
    >
      <div
        className={cn(
          "pt-0 pb-2.5 [&_a]:text-link [&_a]:underline [&_a]:link-underline [&_p:not(:last-child)]:mb-4",
          className
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.AccordionPanel>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
