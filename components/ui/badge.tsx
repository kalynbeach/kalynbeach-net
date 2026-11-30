"use client";

import type * as React from "react";
import {
  mergeProps,
  renderElement,
  type RenderProp,
} from "@ui-sdk/react/primitive";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";

const badgeVariants = cva(
  "group/badge inline-flex h-5 w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-none border border-transparent px-1.5 py-0.5 type-pixel whitespace-nowrap transition-[color,background-color] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring focus-visible:aura-focus has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 aria-invalid:border-destructive aria-invalid:not-focus-visible:ring-destructive/20 dark:aria-invalid:not-focus-visible:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground [a]:hover:bg-primary-hover",
        secondary:
          "bg-secondary text-secondary-foreground [a]:hover:bg-secondary-hover",
        destructive:
          "bg-destructive-subtle text-destructive [a]:hover:bg-destructive-subtle-hover",
        success:
          "bg-success-subtle text-success [a]:hover:bg-success-subtle-hover",
        warning:
          "bg-warning-subtle text-warning [a]:hover:bg-warning-subtle-hover",
        outline:
          "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
        ghost: "[a]:hover:bg-muted [a]:hover:text-muted-foreground",
        link: "text-link link-underline hover:underline",
      },
      // A badge is a value in the pixel face. A label badge, such as a
      // status or a tag, keeps the size and takes --font-label.
      face: {
        value: "",
        label: "font-label",
      },
    },
    defaultVariants: {
      variant: "default",
      face: "value",
    },
  }
);

function Badge({
  className,
  variant = "default",
  face = "value",
  render,
  ...props
}: React.ComponentProps<"span"> & {
  render?: RenderProp;
} & VariantProps<typeof badgeVariants>) {
  return renderElement(
    "span",
    mergeProps(
      {
        "data-slot": "badge",
        "data-variant": variant,
        className: cn(badgeVariants({ variant, face }), className),
      },
      props
    ),
    render
  );
}

export { Badge, badgeVariants };
