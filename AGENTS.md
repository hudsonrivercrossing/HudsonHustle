# Hudson Hustle Agent Instructions

The rulebook for working in this repo is [CLAUDE.md](CLAUDE.md): the stack, the folder maps, the CSS rules, how to verify a change and how to run the project. Read it first. Where this file and CLAUDE.md disagree, CLAUDE.md is right.

This file keeps only what CLAUDE.md does not say.

## Product Intent
- Hudson Hustle is an original route-building strategy game. It began on a New York and New Jersey transit map and now has several maps.
- It is played on one laptop (pass and play), online with one screen per player, or against bots.
- Keep branding, copy, and visuals original even when mechanics feel familiar.

## Collaboration Rules
- Start with the smallest change that moves the work forward.
- Any rules or map-data change should include tests or a documented balance rationale.
- UI changes must not silently change gameplay behavior.
- Gameplay changes must update player-facing docs in the same task when behavior changes.
- Treat `docs/gameplay/player-guide.md` as a user-facing artifact: tone, sequencing, and clarity matter.

## Before And After A Merge
- A slice is shipped when the change is committed, any new export is imported by a caller, and `pnpm build` passes.
- If you cannot run installs or tests because of environment restrictions, say so explicitly.
- Before any merge into `main`, do a code review pass with findings-first reporting, and check whether docs in `docs/` need updates.
- There is one long-lived branch, `main`, and no staging environment. A merge to `main` is a release. Check the change in a real browser on the pull request's preview before merging.
- After merging to `main`, check the Vercel production deployment, the Railway `api` service, and production `/health`. Details are in [V2 Deployment](docs/product/v2/v2-deployment.md).

## Safety
- Do not copy official art, rulebook text, logos, or trademarks from Ticket to Ride.
- Do not add passwords or other security theater to the pass-and-play handoff.

## Skills
- `.codex/skills/` holds the repo-local skills. `.claude/commands/` is a set of links to them, so Claude Code sees the same files.
