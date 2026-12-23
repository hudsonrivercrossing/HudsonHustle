import { lazy, Suspense, type ComponentProps } from "react";
import type { JSX } from "react";

// The rulebook and the replay are pages most visits never open, so their code is fetched when they
// are. While it arrives each shows its own empty shell, so the page does not jump when it does.
const LoadedGuidebook = lazy(() => import("./GuidebookScreen").then((module) => ({ default: module.GuidebookScreen })));
const LoadedReplay = lazy(() => import("./replay/ReplayScreen").then((module) => ({ default: module.ReplayScreen })));

export function GuidebookScreen(props: ComponentProps<typeof LoadedGuidebook>): JSX.Element {
  return (
    <Suspense fallback={<main className="guidebook-shell" aria-busy="true" />}>
      <LoadedGuidebook {...props} />
    </Suspense>
  );
}

export function ReplayScreen(props: ComponentProps<typeof LoadedReplay>): JSX.Element {
  return (
    <Suspense fallback={<div className="app-shell app-shell--gameplay-hud replay-screen" aria-busy="true" />}>
      <LoadedReplay {...props} />
    </Suspense>
  );
}
