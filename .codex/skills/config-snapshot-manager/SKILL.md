---
name: config-snapshot-manager
description: Use when switching Hudson Hustle config snapshots, exporting the current working draft, promoting snapshots toward releases, or validating the config registry and current.json pointer workflow.
---

# Config Snapshot Manager

Use this skill when the task touches Hudson Hustle config snapshots under `configs/hudson-hustle/`.

## What This Skill Covers
- Switching the active runtime config
- Exporting the current working config snapshot
- Regenerating the config registry
- Freezing a coherent draft into a release snapshot
- Keeping `current.json`, generated registry, and runtime behavior aligned

## Core Principle
- The source of truth for active runtime selection is `configs/hudson-hustle/current.json`.
- Do not hand-edit generated registry files.
- Prefer script-driven updates over manual file juggling when switching or exporting.

## Standard Commands
- Refresh the generated registry:
  - `pnpm config:registry`
- `pnpm config:export` is broken (its script reads a build path that does not exist). Do not use it.
- Switch the active config pointer to an existing draft or release and refresh the registry first:
  - `pnpm config:switch <config-id>`
- Inspect available draft/release ids:
  - `pnpm config:switch --list`
- Preview one snapshot without changing `current.json`:
  - `pnpm config:preview <config-id>`
- Freeze a draft into a release snapshot:
  - `pnpm config:release <draft-id> <release-id> <version>`
- After switching, validate the app/runtime state:
  - `pnpm build`
  - optionally `pnpm dev`

## Switching Workflow
1. Confirm the target config id exists under `configs/hudson-hustle/drafts/` or `configs/hudson-hustle/releases/`.
2. Run `pnpm config:switch <config-id>`.
3. Run `pnpm build`.
4. If the user is actively inspecting the board, also run `pnpm dev`.

## Adding A Map
The maps added since November 2026 did not go through a draft. Each has a source script, `scripts/config/<id>-map-source.mjs`, that writes its release folder directly. Follow the checklist in `configs/hudson-hustle/README.md`.

## Release Workflow
1. Start from a draft folder under `configs/hudson-hustle/drafts/`.
2. Copy the working draft into a new release folder under `configs/hudson-hustle/releases/`.
3. Update the new release `meta.json`:
  - stable `id`
  - release `version`
  - `status: "released"`
  - `basedOn`
  - release-specific summary and notes
4. Prefer `pnpm config:release <draft-id> <release-id> <version>` over hand-copying folders.
5. Refresh registry with `pnpm config:registry` if you changed folders manually.
6. If the release should become active, run `pnpm config:switch <release-id>`.

## Guardrails
- `current.json` should be the only moving pointer.
- Release folders are frozen snapshots; do not silently mutate them.
- If a new config folder is added, regenerate the registry before trying to switch to it.
- If build/test fails after a switch, treat that as a config compatibility issue, not just a UI issue.
- Snapshot-level visual settings are real runtime inputs:
  - verify `backdropMode`
  - verify `boardLabelMode`

## When To Update Docs
- If the switching workflow changes, update:
  - `configs/hudson-hustle/README.md`
  - `docs/product/tech-spec.md`
- If snapshot schema changes, update both docs in the same task.
