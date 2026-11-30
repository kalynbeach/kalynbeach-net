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
  const [{ open, session }, setPalette] = useState({ open: false, session: 0 });
  const router = useRouter();

  const setOpen = (next: boolean) =>
    setPalette((current) => ({
      open: next,
      session: next && !current.open ? current.session + 1 : current.session,
    }));

  useEffect(() => {
    const toggle = (event: KeyboardEvent) => {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setPalette((current) => ({
          open: !current.open,
          session: current.open ? current.session : current.session + 1,
        }));
      }
    };
    document.addEventListener("keydown", toggle);
    return () => document.removeEventListener("keydown", toggle);
  }, []);

  return (
    <CommandDialog open={open} onOpenChange={setOpen}>
      <Palette
        key={session}
        onPick={(href) => {
          setOpen(false);
          router.push(href);
        }}
        onClose={() => setOpen(false)}
      />
    </CommandDialog>
  );
}

function rankSection(
  items: readonly (typeof commandItems)[number][],
  query: string
) {
  const needle = query.trim().toLowerCase();
  if (!needle) return items;
  // ui-sdk keeps composed items in source order, so a gapped match like
  // "Software / kkb-audio" would outrank "Sound" for "sou". Lift contiguous
  // matches ahead of gapped ones while keeping source order within each tier.
  return [...items].sort(
    (a, b) =>
      Number(b.label.toLowerCase().includes(needle)) -
      Number(a.label.toLowerCase().includes(needle))
  );
}

/**
 * The search field and its results. Keyed by each open, so reopening mid-exit
 * clears the query without flashing the full list while the dialog fades out.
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
            {rankSection(
              commandItems.filter((item) => item.section === section),
              query
            ).map((item) => (
              <CommandItem key={item.href} value={item.href} label={item.label}>
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        ))}
      </CommandList>
    </Command>
  );
}
