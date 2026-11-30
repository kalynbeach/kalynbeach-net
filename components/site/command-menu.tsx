"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { commandItems } from "@/lib/site";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandGroupLabel,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";

const sections = ["Pages", "Admin"] as const;

export function CommandMenu() {
  const [open, setOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((open) => !open);
      }
    };
    document.addEventListener("keydown", toggle);
    return () => document.removeEventListener("keydown", toggle);
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Palette
        onPick={(href) => {
          setOpen(false);
          router.push(href);
        }}
        onClose={() => setOpen(false)}
      />
    </CommandDialog>
  );
}

/**
 * The search field and its results. The dialog unmounts its closed content,
 * so the query clears each time the palette opens.
 */
function Palette({
  onPick,
  onClose,
}: {
  onPick: (href: string) => void;
  onClose: () => void;
}) {
  const [query, setQuery] = useState("");

  return (
    <Command
      query={query}
      onQueryChange={(next, details) => {
        // Command clears a query on Escape and keeps the key from the dialog.
        // Close the palette on the first Escape instead, query or not.
        if (details.reason === "escape-key") {
          details.cancel();
          onClose();
        } else {
          setQuery(next);
        }
      }}
      onAction={onPick}
    >
      <CommandInput aria-label="Go to a page" placeholder="Go to a page" />
      <CommandEmpty>No page matches.</CommandEmpty>
      <CommandList>
        {sections.map((section) => (
          <CommandGroup key={section}>
            <CommandGroupLabel>{section}</CommandGroupLabel>
            {commandItems
              .filter((item) => item.section === section)
              .map((item) => (
                <CommandItem
                  key={item.href}
                  value={item.href}
                  label={item.label}
                >
                  {item.label}
                </CommandItem>
              ))}
          </CommandGroup>
        ))}
      </CommandList>
    </Command>
  );
}
