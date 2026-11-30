"use client";

/*
 * What covers a view's screen for a status the transport can't say on its
 * own: a spinner while a track loads, and a failure mark after it fails.
 * The provider's live region speaks every status, so the Spinner, the
 * Alert, and the mark stay out of the accessibility tree's live regions.
 */

import { WarningCircleIcon } from "@phosphor-icons/react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Spinner } from "@/components/ui/spinner";

import type { PlayerState } from "./model";
import { FAILURE, STATUS_VIEW } from "./status-view";

/**
 * Covers the screen box without replacing its slot. "full" is the card's:
 * a framed spinner, or the failure's Alert with its title and description.
 * "compact" fits the mini player's 72px box and the bar's 36px one: a bare
 * spinner, or a destructive warning mark that the transport's Retry key and
 * the --:-- times explain. Every view retries through the transport's
 * center key, so the overlay holds no Retry of its own.
 */
export function ScreenOverlay({
  state,
  fit,
}: {
  readonly state: PlayerState;
  readonly fit: "full" | "compact";
}) {
  const overlay = STATUS_VIEW[state.status.kind].overlay;

  if (overlay === "spinner")
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        {fit === "compact" ? (
          <Spinner aria-hidden="true" />
        ) : (
          <div className="border-input bg-background flex size-8 items-center justify-center border">
            <Spinner aria-hidden="true" />
          </div>
        )}
      </div>
    );

  if (overlay !== "failure" || state.status.kind !== "failed") return null;

  if (fit === "compact")
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <WarningCircleIcon
          data-slot="wave-player-failure"
          aria-hidden="true"
          className="text-destructive size-5"
        />
      </div>
    );

  const failure = FAILURE[state.status.reason];

  return (
    <div className="absolute inset-0 flex items-center justify-center p-3">
      <Alert role="note" variant="destructive">
        <WarningCircleIcon aria-hidden="true" />
        <AlertTitle>{failure.title}</AlertTitle>
        <AlertDescription>{failure.description}</AlertDescription>
      </Alert>
    </div>
  );
}
