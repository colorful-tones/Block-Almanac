# Block Almanac — agent instructions

## Read before changing

- Read `README.md` and `CONTRIBUTING.md`; use `docs/developer-guide.md` for setup, extension contracts and packaging, and `tests/README.md` for verification. Link to these sources rather than duplicating their recipes here.
- Read the local `.ai/README.md` when present. `.ai/` is private, Git-ignored context, not a requirement for a public clone; never commit it or secrets. Verify current implementation and delivery state against Git and the relevant external service, not historical notes.
- Check the current branch, working tree and recent history before editing. Keep unrelated work intact and use a focused branch; do not bypass repository protections.

## Keep the scope small

- Prefer straightforward WordPress APIs and native editor components. Keep UI, generation/discovery and PHP rendering separate; avoid new frameworks or dependencies without a concrete need.
- Preserve the block name, saved attributes and existing content compatibility unless a migration is explicitly approved.
- Generate → review → apply changes the editor only. Normal WordPress saving and page visibility control publication. Never silently refresh or publish a site.
- Keep the renderer's validation, sanitization, bounded fixtures and fail-closed handling of unsupported blocks intact.

## Source and build boundaries

- `src/*.ts` / `src/*.tsx` own the editor; `src/runtime/*.ts` own discovery, generation and frontend navigation. Shared domain types and browser/WordPress bridge declarations live in `src/types.ts` and `src/globals.d.ts`.
- Edit typed source, not generated `assets/*.js` or `build/` output. Preserve strict checking, public browser globals, standalone discovery exports and script dependency/loading order; do not hide errors with blanket `any` or TypeScript suppression directives.
- `webpack.config.js` extends the WordPress scripts pipeline. Preserve its editor dependency extraction and CSS/font handling. Do not enable output cleaning on `assets/`, which also holds handwritten CSS, media and licenses.
- PHP behavior lives in `block-almanac.php` and `includes/`; `block.json` defines the saved block schema. Frontend specimens remain theme-owned, not restyled to match the plugin's editor/marketing identity.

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

- Use nvm and the Node runtime documented in the developer guide, with the pnpm version pinned by `packageManager`. Verify the active runtime/package manager before running commands; do not substitute npm/npx or install global tooling.
- `pnpm typecheck` checks runtime TypeScript without emitting files. `pnpm build` type-checks and regenerates deployable `build/` and `assets/*.js`; include changed generated outputs with source changes. `pnpm test` also builds first so it cannot test stale adapters.
- `pnpm lint` runs strict type checking, WordPress ESLint/Stylelint and PHP syntax/full WordPress Coding Standards; `pnpm check` checks generated script syntax. Choose checks according to the policies above. For renderer changes, also run `tests/integration.php` inside real local WordPress through the site's hosting wrapper.
- Use a local disposable page for mutating checks and proportional rollback. On existing test sites, prefer a recorded version/settings baseline and a small database backup appropriate to the local host over routine full-site snapshots; disk space is limited. Use a full snapshot only when file/data risk justifies it and its storage scope is approved. Follow the site's hosting instructions and restore temporary version/data changes afterward. Do not publish an existing private page just to test.

## Packaging and publication

- Use the existing `pnpm package` command and `package.json` file allowlist. It overwrites `block-almanac.zip`; preserve an existing candidate before rebuilding. Inspect the actual ZIP, not just the manifest. Include required readable source, generated files and licenses; exclude private context, dependencies, site fixtures and agent instructions.
- Keep installed-package proof separate from canonical-checkout/browser checks. Built installers must work without Node or Composer on the destination site. Do not commit dependencies, local site data or generated ZIPs.
- Commit only when asked, in focused logical commits. Push, PR merge, version bump, tag, GitHub release and WordPress.org upload/deployment are separate actions requiring user authorization; authorization for one does not imply the others.
- When a release is authorized, reconcile the PHP header, package version, readme Stable tag, changelog and relevant download links. Bind the installer to the exact tagged commit and verify uploaded assets by downloading them again. A GitHub release is not WordPress.org approval or SVN publication.
- Inspect the current branch's workflows and operator documentation before using automation; do not assume an unmerged workflow or an environment name enables protected deployment. Never enable publication, change repository settings or configure credentials as a side effect of preparing code.
