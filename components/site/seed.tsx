"use client";

import { createContext, use, useEffect } from "react";
import type { PublicTrack } from "@/convex/lib/tracks";
import type { StoredValue } from "@/components/waveform/settings";

type Tracks = readonly PublicTrack[];

export const LookSeedContext = createContext<(look: StoredValue) => void>(
  () => {}
);
export const TrackSeedContext = createContext<(tracks: Tracks) => void>(
  () => {}
);

export function LookSeed({ liveLook }: { liveLook: StoredValue }) {
  const deliver = use(LookSeedContext);
  useEffect(() => deliver(liveLook), [deliver, liveLook]);
  return null;
}

export function TrackSeed({ tracks }: { tracks: Tracks }) {
  const deliver = use(TrackSeedContext);
  useEffect(() => deliver(tracks), [deliver, tracks]);
  return null;
}

/**
 * What a live hook settles this render. The subscription's answer wins
 * whenever there is one. The seed counts only while the hook holds nothing,
 * since it is the older read and must never replace a newer answer.
 * undefined means no news.
 */
export function news<T>(
  answer: T | undefined,
  seed: T | undefined,
  holding: boolean
): T | undefined {
  if (answer !== undefined) return answer;

  return holding ? undefined : seed;
}
