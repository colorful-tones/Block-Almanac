# Block Almanac — agent instructions

## Keep the scope small

- Read `README.md` and the local `.ai/README.md` before changing behavior. `.ai/` is private, Git-ignored planning material; never commit it or secrets.
- Prefer straightforward WordPress APIs and native editor components. Keep UI, generation/discovery and PHP rendering separate; avoid new frameworks or dependencies without a concrete need.
- Preserve the block name, saved attributes and existing content compatibility unless a migration is explicitly approved.
- Generate → review → apply changes the editor only. Normal WordPress saving and page visibility control publication. Never silently refresh or publish a site.
- Keep the renderer's validation, sanitization, bounded fixtures and fail-closed handling of unsupported blocks intact.

## Test pragmatically

- Use risk-based testing, not mandatory test-first development or coverage quotas. Do not add a test for every change.
- Favor a small behavioral test for meaningful logic, a real bug regression, security, or potential content loss. Keep existing high-value safety tests.
- Small copy, styling and straightforward wiring changes can use focused manual/browser verification. Do not retest WordPress component internals, assert private CSS classes, or create duplicate test suites.
- Reuse the existing tests and the brief checklist in `tests/README.md`. Avoid site-specific page IDs and one-off browser scripts in the repository.
- Run checks relevant to the changed files and report what actually ran. Never claim browser or compatibility verification from a build alone.

## Tooling and delivery

- Use the configured nvm runtime and pinned pnpm version; check `packageManager`. Do not substitute npm/npx or install global tooling.
- `pnpm build` regenerates deployable `build/` assets. Include changed build assets with editor source changes; do not commit `node_modules/`.
- Main checks: `pnpm test`, `pnpm check`, `pnpm lint:js`, `pnpm lint:css`. For renderer changes, also run `tests/integration.php` inside real local WordPress.
- Use a local disposable page for mutating checks; take a site snapshot first. Do not publish an existing private page just to test.
- Commit only when asked, in focused logical commits. Do not push or tag a release unless asked. Keep plugin/package/readme versions consistent.
