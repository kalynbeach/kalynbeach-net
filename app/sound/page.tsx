import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { TrackSeed } from "@/components/site/seed";
import { api } from "@/convex/_generated/api";
import { fetchPublicQuery } from "@/lib/convex/server";
import Content, { metadata as page } from "@/content/sound.mdx";
import { served } from "@/lib/site";

export const unstable_dynamicStaleTime = 300;

const isServed = served("/sound");

/**
 * An unserved page sets no metadata, so its 404 keeps the root layout's
 * title. notFound() alone leaves the page's title on a client navigation,
 * because Next resolves metadata apart from the page's render.
 */
export const metadata: Metadata = isServed ? page : {};

export default function SoundPage() {
  if (!isServed) notFound();
  return (
    <>
      <Content />
      <Suspense fallback={null}>
        <SoundTracks />
      </Suspense>
    </>
  );
}

async function SoundTracks() {
  const tracks = await fetchPublicQuery(api.tracks.list, {}, []);
  return <TrackSeed tracks={tracks} />;
}
