# ADR 0005: Bridge capabilities stay in unibridge

Status: accepted

Context: [Unibridge ADR 0004](https://github.com/macrox-pro/unibridge/blob/main/docs/decisions/0004-capability-based-api.md)
exposes a `FeatureMap`: a missing host capability is `undefined`, and `require()` throws
`unsupported_feature`. Platform-only APIs stay behind `bridge.native()` / `nativeOf(id)`.
[Unibridge ADR 0002](https://github.com/macrox-pro/unibridge/blob/main/docs/decisions/0002-build-time-platform-flags.md)
strips other platforms with compile-time flags.
[Unibridge ADR 0005](https://github.com/macrox-pro/unibridge/blob/main/docs/decisions/0005-platform-options-and-storage.md)
owns device, cloud, and secure storage.
[Unibridge ADR 0006](https://github.com/macrox-pro/unibridge/blob/main/docs/decisions/0006-signed-payload-recipes.md)
keeps signed launch verification on the server (`@unibridge/signed-payload`). Minis is the
UI kit on `@unibridge/react`, not a second bridge.

Decision: Minis does not define a `FeatureMap`, compile-time platform flags, storage
features, or signed-payload verification. Callers use `@unibridge/react` for host
capabilities. A missing capability stays `undefined` in the bridge; Minis does not turn
it into a silent no-op. `MinisProvider` composes `<UnibridgeProvider>` (or nests under an
existing one) and does not reimplement detection or native adapters.

Alternatives rejected: copying those unibridge decisions into this repository as
Minis-owned APIs.

Consequences: Universal host behavior grows only in unibridge. A Minis screen that needs
haptics, storage, QR, share, or launch verification depends on `@unibridge/react` or
`@unibridge/signed-payload` directly. Single-platform bundles stay the unibridge Vite
plugin's job (`@unibridge/core/vite` in the playground).
