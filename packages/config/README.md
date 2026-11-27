# @revion/config

Shared TypeScript presets for every workspace package.

- `tsconfig.base.json` — strict library preset (ES2022, bundler resolution, `noUncheckedIndexedAccess`).
- `tsconfig.react.json` — preset for React apps (JSX, no emit).

ESLint is configured once at the repo root (`eslint.config.mjs`) and applies to all packages.
