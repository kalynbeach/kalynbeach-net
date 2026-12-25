"use client";

/**
 * The site shell. The root layout renders it once around every page.
 *
 * At 1200px and up there are three sections: the sidebar (the name, the mark
 * and the nav), section 1, and the rail, which mirrors the sidebar on the
 * right and holds only what is live. They sit centered as one block, so
 * section 1 is centered on the window (app/globals.css states the rule). The
 * site map entry for the pathname picks the layout: Home's stage, a page's
 * column, or an admin page's wide section, which takes section 1's and the
 * rail's place. Below 1200px the top bar, the nav sheet and the player bar
 * stand in for the sidebar and the rail. No section has a border, shadow or
 * fill of its own.
 *
 * It owns the public site's player and waveform: one WavePlayerProvider,
 * fed tracks.list live (useLiveTracks, seeded by the root layout's read;
 * Sound shows the player's skeleton until the first list arrives),
 * and one WaveformProvider fed by the player's audio, where the site's look
 * enters. The player draws its own waveform in its frames (PlayerScreen), so
 * the site's figure stays on Home's stage and in the mark. It reads playback
 * and the layout and draws what `place()` (lib/layout.ts) decides: the Home
 * stage, the mark and the player's one frame. Pages render section 1's
 * content, their header first; the shell adds what outlives a page.
 *
 * The top line: on desktop the sections start on one grid row, 96 below the
 * window's top. The name and a page's title trim to their cap tops
 * (role-name, role-title), and nothing sits above section 1's first child, so
 * the name's caps and the title's caps share one line on every page, and the
 * sidebar never moves between pages. Home's stage is the exception: it sits
 * dead center on the window.
 *
 * A client component because the pathname is only readable on the client.
 * It still renders on the server for the first request, with playback off
 * and the layout unknown.
 */
import Link from "next/link";
import {
  ViewTransition,
  useDeferredValue,
  useEffect,
  useLayoutEffect,
  useRef,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { desktopMedia, place, type Layout } from "@/lib/layout";
import { resolve, type SiteEntry } from "@/lib/site";
import { Waveform, WaveformProvider } from "@/components/waveform/waveform";
import {
  parseWaveformConfig,
  type StoredValue,
} from "@/components/waveform/settings";
import {
  LiveFigure,
  LiveLookArrived,
  useLiveLook,
} from "@/components/looks/live";
import {
  WavePlayerBar,
  WavePlayerCard,
  WavePlayerMini,
  WavePlayerProvider,
  WavePlayerPlaylist,
  useWavePlayer,
  type WavePlayerTrack,
} from "@/components/wave-player/wave-player";
import {
  CardSkeleton,
  PlaylistSkeleton,
} from "@/components/site/player-skeleton";
import { Identity, NavSheet, NavTree } from "@/components/site/nav";
import { PageHeader } from "@/components/site/page-header";
import { CommandMenu } from "@/components/site/command-menu";
import {
  WaveformControls,
  WaveformGhost,
  pointerZone,
  useWaveformControls,
} from "@/components/site/waveform-controls";
import { useLiveTracks } from "@/components/site/live-tracks";
import { SeedContext, type ShellSeed } from "@/components/site/seed";

const columns = {
  stage: "desktop:grid-cols-three",
  page: "desktop:grid-cols-three",
  wide: "desktop:grid-cols-wide",
} as const satisfies Record<SiteEntry["kind"], string>;

export function SiteShell({
  seed: seedSlot,
  children,
}: {
  /** The root layout's reads in their own <Suspense>, rendering a <Seed>. */
  seed: ReactNode;
  children: ReactNode;
}) {
  const [seed, setSeed] = useState<ShellSeed | null>(null);
  const tracks = useLiveTracks(seed?.tracks);

  return (
    <SeedContext value={setSeed}>
      {seedSlot}
      <WavePlayerProvider
        tracks={tracks ?? NO_TRACKS}
        screen={<PlayerScreen />}
      >
        <PublicWaveform liveLook={seed?.liveLook}>
          <Sections tracks={tracks}>{children}</Sections>
        </PublicWaveform>
      </WavePlayerProvider>
    </SeedContext>
  );
}

/** The provider's tracks until the first list arrives, one object so it never re-syncs. */
const NO_TRACKS: readonly WavePlayerTrack[] = [];

/**
 * The player's own waveform, which the block moves between the card, the
 * mini player and the bar. It draws the current track's look, or the
 * block's default player look, fed by the playing audio. Its canvas takes no
 * view-transition name: it rides inside the frame's morph, and the site's
 * figure already carries `waveform`.
 */
function PlayerScreen() {
  const { feed, look, hold } = useWavePlayer();
  const config = useMemo(() => parseWaveformConfig(look), [look]);

  return (
    <WaveformProvider
      config={config}
      audio={feed}
      hold={hold}
      viewTransitionName={null}
    >
      <Waveform form="screen" className="size-full" />
    </WaveformProvider>
  );
}

/**
 * The public site's one WaveformProvider, reacting to the player's audio.
 * It draws the live look. The Home stage's keys edit a copy that useLiveLook
 * holds and nothing saves; it takes back the exact object onConfigChange
 * gives, since the keys know their own commits by identity.
 */
function PublicWaveform({
  liveLook,
  children,
}: {
  /** The root layout's read of looks.live, undefined until it arrives. */
  liveLook: StoredValue | undefined;
  children: ReactNode;
}) {
  // An audio restart replaces the feed, so read it on every render.
  const { feed } = useWavePlayer();
  const look = useLiveLook(liveLook);

  return (
    <WaveformProvider
      config={look.config}
      onConfigChange={look.onConfigChange}
      audio={feed}
    >
      <LiveLookArrived value={look.arrived}>{children}</LiveLookArrived>
    </WaveformProvider>
  );
}

function Sections({
  tracks,
  children,
}: {
  /** The provider's tracks, or null until the first list arrives. */
  tracks: readonly WavePlayerTrack[] | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const entry = resolve(pathname);
  const { current: playlistLayout, deferred: layout } = useLayout();
  const player = useWavePlayer();
  const placement = place(entry, player.active, layout);
  // The provider takes a new list in an effect, so for one commit after the
  // list arrives its store can still be empty. Holding the skeleton until
  // the store has tracks keeps the empty player from flashing in between.
  const playerReady =
    tracks !== null && (tracks.length === 0 || player.status.kind !== "empty");
  const reducedMotion = useReducedMotion();
  const page = entry.kind === "page" ? entry : null;
  const sound = placement.frame === "card";
  // Home's waveform controls show on desktop only. Below 1200px the keys
  // still play, and the block's own key guide answers ?.
  const controlsShown = placement.stage && layout === "desktop";
  const controls = useWaveformControls(controlsShown);
  // What the rail holds, top to bottom: the mini player and the open
  // waveform controls, or Sound's Playlist. The controls' state closes only
  // in an effect after they unmount, so it counts only while they render.
  const railHolds =
    (controlsShown && controls.state.panel.kind === "open") ||
    placement.frame === "mini" ||
    sound;
  const shown = useRef({ pathname, frame: placement.frame });

  useScrollToTop(pathname);

  // Tells app/globals.css what this commit changed, on <html>, which the
  // view transition's pseudo-elements hang from. The browser styles them
  // after it captures the new page, so a transition this commit starts reads
  // this commit's value. Only a navigation fades section 1 in, so a mini
  // player or bar that comes or goes leaves the page still. When Sound's
  // card shrinks out into a mini player or bar on the way to Home, the mark
  // and the stage wait for the card together. Only a commit that moves the
  // page or the frame starts a transition, so only such a commit rewrites
  // the value: the selectors match live, and a re-render mid-transition, as
  // playback brings, would otherwise drop the running animations.
  useLayoutEffect(() => {
    const before = shown.current;
    if (before.pathname === pathname && before.frame === placement.frame)
      return;
    shown.current = { pathname, frame: placement.frame };
    const changes = [
      before.pathname !== pathname && "navigated",
      before.frame === "card" &&
        placement.stage &&
        placement.frame &&
        "after-card",
    ];
    document.documentElement.dataset.teleport = changes
      .filter(Boolean)
      .join(" ");
  });

  return (
    // .root (Kevelle) isolates the page. It is also the container the
    // geometry measures (cqi).
    <div className="root @container">
      {/* First in the tab order, ahead of the sidebar's nav. Hidden until focused. */}
      <a
        href="#site-primary"
        data-slot="skip-link"
        className="role-nav bg-background text-ramp-10 sr-only z-10 focus-visible:not-sr-only focus-visible:fixed focus-visible:top-3 focus-visible:left-3 focus-visible:px-3 focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Skip to content
      </a>
      {/*
       * React starts a browser view transition for a navigation only when
       * its commit places a ViewTransition, whatever its classes; a canvas's
       * CSS name never starts one. Keyed by whether Home's stage shows, this
       * one is placed only when the figure moves between the stage and the
       * mark, so a page to page navigation runs no transition unless a
       * player frame comes or goes. It wraps nothing, so it animates nothing
       * itself.
       */}
      {!reducedMotion && (
        <ViewTransition
          key={placement.stage ? "stage" : "page"}
          default="none"
        />
      )}
      <div
        data-slot="site-sections"
        className={cn(
          "flex min-h-dvh flex-col",
          "desktop:gap-x-gutter desktop:px-margin desktop:py-top desktop:grid desktop:items-start",
          columns[entry.kind]
        )}
      >
        <header className="h-header mx-edge mt-safe-top desktop:hidden flex items-center justify-between pr-3 pl-5">
          <Identity mark={placement.mark === "narrow"} />
          <NavSheet
            rows={entry.nav}
            mark={placement.mark === "narrow"}
            layout={layout}
          />
        </header>
        <div
          data-slot="site-sidebar"
          // 42 under the name's baseline puts the nav's first 28 row 55 under the top line, as drawn.
          className="max-desktop:hidden desktop:top-top desktop:sticky desktop:flex desktop:flex-col desktop:gap-10.5"
        >
          <Identity mark={placement.mark === "desktop"} />
          <nav data-slot="site-nav" aria-label="Site">
            <NavTree rows={entry.nav} />
          </nav>
        </div>
        {/* app/globals.css names this section and the stage's canvas for view transitions by their data-slots. */}
        <main
          id="site-primary"
          data-slot="site-primary"
          className={cn(
            // 64 from a page's header to what follows it here: a system page's body, Sound's card below 1200px.
            "max-desktop:mx-edge max-desktop:p-5 gap-opening flex min-w-0 flex-1 flex-col",
            // The frame's height, so the stage centers on the window.
            placement.stage && "desktop:min-h-frame desktop:justify-center",
            /*
             * Sound's card, dead center: its top is max((window - card) / 2,
             * header bottom + 32). The page's MDX body (.typeset) above the
             * card and main's ::after below it grow by equal shares from
             * flex bases that sum to 0: the body's -32 top margin offsets its
             * 32 bottom margin, the gap to the card, and its 32 ::before puts
             * the header back on the top line. The body never shrinks below
             * its content, so the card never rises above header bottom + 32,
             * and nothing under the card has a size of its own, so a card too
             * tall to center scrolls the page only as far as it must. A grid
             * can't do this: under an indefinite height its empty 1fr row
             * takes the header row's size.
             */
            sound &&
              "desktop:min-h-frame desktop:gap-0 desktop:after:flex-[1_1_0px] desktop:[&>.typeset]:-mt-8 desktop:[&>.typeset]:mb-8 desktop:[&>.typeset]:flex-[1_1_0px] desktop:[&>.typeset]:before:block desktop:[&>.typeset]:before:h-8"
          )}
        >
          {placement.stage && (
            // The stage's box, which the ghost sits under. The ghost comes
            // first, so it is the next tab stop after the nav.
            <div
              className="max-desktop:w-stage-compact desktop:w-stage max-desktop:my-auto relative aspect-square self-center"
              {...(controlsShown ? pointerZone(controls, "stage") : {})}
            >
              {controlsShown && <WaveformGhost controls={controls} />}
              <div data-slot="waveform-stage" className="size-full">
                {/* keys="page" even with page keys off: the provider's one setting decides (waveform-controls.tsx). No caption at any width: on desktop the ghost "?" is the cue. */}
                <LiveFigure
                  form="stage"
                  keys="page"
                  hint={false}
                  className="size-full"
                />
              </div>
            </div>
          )}
          {page?.title && <PageHeader title={page.title} />}
          {children}
          {sound && (
            // Below 1200px the Playlist follows the card; on desktop it is in the rail.
            <div className="desktop:contents flex flex-col items-center gap-5">
              {/* kevelle/wave-player's card fills this box up to 340px. */}
              <div
                data-slot="sound-card"
                className="w-full max-w-85 self-center"
              >
                {playerReady ? <WavePlayerCard /> : <CardSkeleton />}
              </div>
              <div className="desktop:hidden w-full">
                {playerReady && playlistLayout === "narrow" ? (
                  <WavePlayerPlaylist />
                ) : (
                  <PlaylistSkeleton />
                )}
              </div>
            </div>
          )}
        </main>
        {
          // Items stack 40 apart from the top line down, and the rail stays
          // within the frame. It starts 8 above the top line, padded back
          // down, so a labelled item's header, which rises 8 to put its
          // label's caps on the line, isn't clipped. The mini player goes
          // first, and the waveform controls open under it. A landmark only
          // while it holds something, so screen readers never land in an
          // empty one; the empty column keeps its box. It stays an aside,
          // role none while empty, so nothing above the mini player's
          // ViewTransition mounts with it and its fade in and out runs. A
          // wide page has no column for it and no player, so it stays
          // mounted there too, hidden, and leaving one for a page while
          // playback is active grows the mini player in.
          <aside
            data-slot="site-rail"
            role={railHolds ? undefined : "none"}
            aria-label={railHolds ? "Player and controls" : undefined}
            className={
              entry.kind === "wide"
                ? "hidden"
                : "max-desktop:hidden desktop:top-[calc(var(--spacing-top)-0.5rem)] desktop:max-h-[calc(var(--spacing-frame)+0.5rem)] desktop:sticky desktop:-mt-2 desktop:flex desktop:flex-col desktop:gap-10 desktop:overflow-y-auto desktop:pt-2"
            }
            {...(controlsShown ? pointerZone(controls, "rail") : {})}
          >
            {placement.frame === "mini" && (
              <WavePlayerMini expand={<Link href="/sound" />} />
            )}
            {controlsShown && (
              <WaveformControls
                controls={controls}
                underMini={placement.frame === "mini"}
              />
            )}
            {sound && (
              <div
                data-slot="rail-library"
                // The block's Playlist header is a 52 row that centers its
                // title, so the title's cap top sits about 21 below the row's
                // top. This lifts it onto the top line.
                className="-mt-5.25"
              >
                {playerReady && playlistLayout === "desktop" ? (
                  <WavePlayerPlaylist />
                ) : (
                  <PlaylistSkeleton />
                )}
              </div>
            )}
          </aside>
        }
        {placement.frame === "bar" && (
          // Sticky and last in the column: it rests on the window's bottom
          // edge and takes its own height at the end of the page, so nothing
          // ends up under it however its title wraps.
          <WavePlayerBar className="bottom-safe-bottom mx-edge mb-safe-bottom desktop:hidden sticky w-auto" />
        )}
      </div>
      <CommandMenu />
    </div>
  );
}

/**
 * The layout in script, for what CSS must not place: the mark and the
 * player's frame carry view-transition names, and an element CSS hides is
 * still mounted and still named. null on the server and through hydration.
 * Deferred, so crossing the breakpoint renders in a transition lane and the
 * arriving mini player or bar fades in. The media query hides the leaving
 * one first, so the two don't morph into each other.
 */
function useLayout() {
  const current = useSyncExternalStore(subscribeLayout, readLayout, () => null);
  return { current, deferred: useDeferredValue(current) };
}

function subscribeLayout(onChange: () => void) {
  const query = window.matchMedia(desktopMedia);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function readLayout(): Layout {
  return window.matchMedia(desktopMedia).matches ? "desktop" : "narrow";
}

const reducedMotionMedia = "(prefers-reduced-motion: reduce)";

/** true on the server, so the first render places no ViewTransition. */
function useReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia(reducedMotionMedia).matches,
    () => true
  );
}

function subscribeReducedMotion(onChange: () => void) {
  const query = window.matchMedia(reducedMotionMedia);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/**
 * Opens a page at its top after a forward navigation. Next.js scrolls only
 * when the page segment's top is out of view, and on desktop section 1
 * starts at the top line, 96 below the window's top, so a page opened from
 * one scrolled less than that opened partway down. Back and Forward keep the position the browser
 * restores.
 */
function useScrollToTop(pathname: string) {
  const traversedTo = useRef<string | null>(null);
  const shown = useRef(pathname);

  useEffect(() => {
    const note = () => {
      traversedTo.current = window.location.pathname;
    };
    // Capture, so the note lands before Next.js's own listener renders the page.
    window.addEventListener("popstate", note, { capture: true });
    return () =>
      window.removeEventListener("popstate", note, { capture: true });
  }, []);

  useLayoutEffect(() => {
    if (pathname === shown.current) return;
    shown.current = pathname;
    const traversal = traversedTo.current === pathname;
    traversedTo.current = null;
    if (!traversal) window.scrollTo(0, 0);
  }, [pathname]);
}
