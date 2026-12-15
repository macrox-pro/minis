# ADR 0001: Yarn 4 with the node-modules linker

Status: accepted

Context: `@macrox-pro/minis` uses Yarn and the same toolchain family as
[unibridge](https://github.com/macrox-pro/unibridge)
([ADR 0001](https://github.com/macrox-pro/unibridge/blob/main/docs/decisions/0001-yarn-node-modules.md)).
Yarn 4 defaults to Plug'n'Play, which has no `node_modules/`. Vite 8, Tailwind CSS v4
`@source` scanning, Storybook 11, TypeScript 7 `tsc`, Oxlint, and inspection of installed
packages all expect a real `node_modules/` directory.

Decision: Pin `yarn@4.19.0` through Corepack (`packageManager`). In `.yarnrc.yml` set
`nodeLinker: node-modules`, `enableGlobalCache: false`, `enableTelemetry: false`, and
`npmMinimalAgeGate: 1440`. Preapprove `@unibridge/*` so a coordinated first-party release
is not held by the 24-hour quarantine.

Consequences: The lockfile is Yarn 4 with the `workspace:^` protocol. Installs are larger
than PnP. A package version younger than 24 hours is quarantined; pin the newest version
older than a day.
