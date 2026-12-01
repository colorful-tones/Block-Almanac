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

## Lint at delivery boundaries

- Treat linting as a delivery gate, not a continuous agent habit. Do not routinely run full lint during implementation; use targeted checks when useful for diagnosis.
- When handing off code for review, the reviewer owns one `pnpm lint` run and reports the command, result and reviewed revision/diff. Reviewers report findings without modifying files.
- The implementer fixes reported issues and reruns affected checks. Fix issues in the current changes; report unrelated pre-existing failures rather than silently expanding into repository-wide cleanup or waiving failures.
- When the user requests a commit, the committing agent ensures the final lint-covered changes have a passing result. Reuse reviewer results if covered source, lint configuration and dependencies have not changed since verification. Do not rerun checks merely because another agent took over or another commit is being created.
- Without a reviewer or applicable passing result, the committing agent runs `pnpm lint`, fixes issues and verifies before committing. If known failures remain, report them and obtain direction rather than claiming the gate passed.
- Documentation-only changes outside linted inputs need diff/whitespace review, not code lint or tests. Linting never automatically triggers every test, browser check or integration suite; keep other verification risk-based. Do not add automatic Git hooks without an explicit request.

## Tooling and delivery

- Use the configured nvm runtime and pinned pnpm version; check `packageManager`. Do not substitute npm/npx or install global tooling.
- `pnpm build` regenerates deployable `build/` assets. Include changed build assets with editor source changes; do not commit `node_modules/`.
- Available checks: `pnpm lint` (JS/CSS/PHP), `pnpm test` and `pnpm check`; choose checks according to the policies above. For renderer changes, also run `tests/integration.php` inside real local WordPress.
- Use a local disposable page for mutating checks and proportional rollback. On existing test sites, prefer a recorded version/settings baseline and a small database backup appropriate to the local host over routine full-site snapshots; disk space is limited. Use a full snapshot only when file/data risk justifies it and its storage scope is approved. Follow the site's hosting instructions and restore temporary version/data changes afterward. Do not publish an existing private page just to test.
- Commit only when asked, in focused logical commits. Do not push or tag a release unless asked. Keep plugin/package/readme versions consistent.
