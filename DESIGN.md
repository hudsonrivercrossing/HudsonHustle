# Hudson Hustle Design

Start here if you need the shortest possible entry into Hudson Hustle design decisions.

This file is an orientation contract, not the full design system. The rules that are enforced live in [CLAUDE.md](CLAUDE.md) and in `apps/web/src/styles/theme.css`; the running app is the reference. The documents under [docs/product/](docs/product) give the reasoning, and some of them describe the `v2.1` system rather than today's.

## Visual Stance

- Hudson Hustle should feel map-first, shell-first, tactile, warm, and legible.
- Keep the transit nostalgia original. Do not copy Ticket to Ride art, copy, or branding.
- Favor clear hierarchy over dense decoration.

## Typography Contract

- `IBM Plex Sans = work`
- `Fraunces = ceremony`

Use `IBM Plex Sans` for:
- controls
- labels
- row metadata
- stats
- form inputs

Use `Fraunces` for:
- approved hero titles
- ceremony moments
- summary and reveal emphasis

## Core Boundaries

Keep these families distinct:

- `StatusBanner` for horizontal shell status
- `StateSurface` for larger state blocks
- `Panel` for structural shell containers
- `SurfaceCard` for nested object/detail surfaces
- `Badge` for compact object-level state marks
- `ChoiceChipButton` for a choice among a few options

## Working Rules

- Start with the smallest slice that proves the change.
- Keep gameplay rules in shared code, not React components.
- UI changes must not silently change gameplay behavior.
- Update player-facing docs when gameplay behavior changes.

## Canonical Docs

- [Design System](docs/product/design-system.md)
- [Design Principles](docs/product/design-principles.md)
- [Typography And Layout](docs/product/typography-and-layout.md)
- [Layout Rhythm](docs/product/layout-rhythm.md)
- [Component System](docs/product/component-system.md) (historical: several components it names are gone)
- [Design Implementation Backlog](docs/archive/design-passes/design-implementation-backlog.md)
- [Design Showcases](docs/product/showcase/README.md)
- [V2 Docs Index](docs/product/v2/README.md)

## Current Phase

The `v2.1` shell freeze is over, and the maps are not frozen.

Since November 2026 the work has been the table and the maps:
- the table is one tabletop layout, shared by local and online play, at desktop and phone width
- there are nine released maps, each with its own basemap
- the interface reads in English or Chinese

Map work is ordinary work now. To add or change a map, follow [configs/hudson-hustle/README.md](configs/hudson-hustle/README.md).
