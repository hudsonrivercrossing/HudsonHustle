# Docs Index

This folder separates long-lived product docs from versioned playtest artifacts. The rules for working in the repo are in [CLAUDE.md](../CLAUDE.md).

## Product
- [Design Entry](../DESIGN.md)
- [PRD](product/prd.md)
- [Tech Spec](product/tech-spec.md) (partly historical)
- [Design System](product/design-system.md)
- [Design Principles](product/design-principles.md)
- [Color System](product/color-system.md)
- [Typography And Layout](product/typography-and-layout.md)
- [Layout Rhythm](product/layout-rhythm.md)
- [Component System](product/component-system.md) (historical)
- [Map Language Boundary](product/map-language-boundary.md)
- [V2 Docs Index](product/v2/README.md)

## Gameplay
- [Player Guide](gameplay/player-guide.md)
- [Onboarding Script](gameplay/onboarding-script.md)
- [Agent-vs-Agent Playtesting Guide](gameplay/agent-vs-agent-playtest.md)

## Map
- [Cartography Workflow](map/cartography-workflow.md)
- [Hudson Map Rubric](map/hudson-map-rubric.md)

## Config
- [Config Snapshots README](../configs/hudson-hustle/README.md): how to add a map
- [Config Snapshot Guide](config/config-snapshot-guide.md)

## Planning
- [V1 Status](archive/planning/v1-status.md)
- [V2 Status](planning/v2-status.md)

## Branch Workflow
- `main`: stable production branch
- working branches: short-lived branches off `main`, merged back by PR
- deployment details live in [V2 Deployment](product/v2/v2-deployment.md)

## Playtests

### v0.4
- [Balance Review](playtests/v0.4/balance-review.md)
- [Keep / Tune / Cut](playtests/v0.4/keep-tune-cut.md)
- [Tuning Candidates](playtests/v0.4/tuning-candidates.md)
- [2-Player Central Choke Checklist](playtests/v0.4/2p-central-choke-checklist.md)
- [Agent-vs-Agent Playtest](playtests/v0.4/agent-vs-agent-playtest.md)
- Raw logs:
  - [Seed 42](playtests/v0.4/raw/seed-42-raw.md)
  - [Seed 1337](playtests/v0.4/raw/seed-1337-raw.md)

### V2.0
- [V2.0 Playtests Index](playtests/v2.0/README.md)
- [Staging Smoke Checklist](playtests/v2.0/staging-smoke-checklist.md) (historical: staging was retired in November 2026)

## Assets
- `docs/assets/` stores README and docs illustration assets.

## Structure
- `docs/product/` stores long-lived product and engineering references.
- `docs/product/v2/` stores multiplayer-specific architecture, flow, deployment references, and versioned design rationale.
- `docs/gameplay/` stores player-facing and strategy-facing rules guides.
- `docs/map/` stores map-design process and rubric docs.
- `docs/config/` stores snapshot/versioning workflow docs.
- `docs/playtests/` stores versioned playtest artifacts and raw logs.
- `docs/planning/` stores milestone and status tracking docs.
- `docs/archive/` stores finished design passes, shipped v2 slices, specs for shipped work, and superseded planning notes.
