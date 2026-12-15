# ADR 0001: Yarn 4 with `nodeLinker: node-modules`

Status: accepted

## Context

`@macrox-pro/minis` uses Yarn as its package manager and shares conventions with `macrox-pro/unibridge`. Yarn Plug'n'Play (PnP) breaks or complicates Vite 8 resolution, Tailwind CSS v4 `@source` scanning, Storybook 11, TypeScript 7 native `tsc`, Oxlint, and AI agent file inspection of `node_modules`.

## Decision

Pin `yarn@4.19.0` via Corepack (`packageManager`) and set `nodeLinker: node-modules`, `enableGlobalCache: false`, `enableTelemetry: false`, and `npmMinimalAgeGate: 1440` in `.yarnrc.yml`.

## Consequences

- Deterministic Yarn 4 lockfile, workspace `workspace:^` protocol, and 24-hour npm supply-chain quarantine.
- Standard `node_modules/` directory compatible with every tool in the stack and identical to `macrox-pro/unibridge`.
