# Block Almanac

A developer-facing front-end reference for the active theme's blocks and design tokens. **Version 0.1.0 — early MVP, not a WordPress.org-ready release.**

## Use it

1. Activate **Block Almanac**.
2. Create a page and insert the **Block Almanac** block.
3. In the block settings sidebar, choose whether to include live tokens, block styles and supported inserter variations.
4. Click **Generate showcase**, inspect additions/removals/changes and coverage in the review dialog, then **Apply showcase**. **Cancel**, the close button and Escape discard the proposal.
5. Preview the actual front end, then save/publish the page as appropriate. WordPress's draft, private, password and publication controls own page visibility.
6. Use **Refresh showcase** after changing plugins, allowed/hidden blocks or available styles. Review and apply the diff, then update the page.

Use **View coverage** on the saved catalog summary, or **Open coverage report** in its sidebar panel, to inspect the saved discovery inventory without refreshing or editing content. Search matches block names, status identifiers and warnings. The review dialog also offers searchable coverage for the proposed refresh. An unchanged specimen diff can still update coverage when applied.

Generation never publishes automatically. Applying a refresh changes the editor document; it does not modify the public page until that page is saved. The structure lives in the containing block's attributes in `post_content`, so it participates in ordinary post revisions. Theme CSS and effective token settings stay live at render time.

## MVP coverage

- Discovers the current page editor's JavaScript block registrations.
- Respects `allowedBlockTypes`, normal insertion checks, and the editor's `core/hiddenBlockTypes` preference during generation.
- Generates core examples through public block factory/serialization APIs, with complete fallback specimens for headings, paragraph, Buttons and accordion.
- Adds registered block styles and up to eight safe inserter variations per block. Block styles, block variations and whole-theme style variations are distinct; whole-theme switching is not implemented.
- Keeps required child blocks inside parent fixtures, even if they are not independently insertable.
- Shows coverage/exclusion reasons rather than claiming universal previews.
- Displays colors, gradients, font families/sizes, spacing and shadows via the theme's CSS variables, plus layout/custom settings. Disabled core defaults are omitted from the primary token inventory.

For safety, the renderer accepts an explicit core-block subset. Queries, post content, forms, embeds, synced blocks, arbitrary HTML and third-party callbacks are not executed. Cover specimens are image-only: embed/video and featured-image behavior is rejected before callbacks, and the generator replaces media with the bundled local sample. Missing or unsupported nested registrations cause the whole affected specimen to be omitted. Hidden/allowed editor settings are authoring policies, not frontend authorization; third-party custom hiding mechanisms may need integrations.

The front end uses normal WordPress block rendering and assets—no public editor application or custom REST renderer. Static saved HTML and attributes are sanitized before rendering; bindings/references are removed. Fixtures are bounded to 120 specimens, 30KB per specimen, 1MB per render, 64 nodes per specimen and depth 12.

## Development

The editor uses JSX modules and the default `@wordpress/scripts` build/lint configuration. Use Node 24 LTS and the pinned pnpm 9.15.0 package manager. The lockfile records the development toolchain; WordPress supplies runtime React and editor packages (they are externalized, not bundled).

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm test
pnpm check
pnpm lint:js
pnpm lint:css
php -l block-almanac.php
php -l includes/tokens.php
wp eval-file tests/integration.php
```

Use `pnpm start` to rebuild while editing. `src/index.js` registers the block; `src/edit.jsx` coordinates inspector settings, toolbar and review/coverage dialogs. `src/catalog-summary.jsx` provides the shared native placeholder/summary; `src/coverage.jsx` provides searchable diagnostics. Review data is ephemeral and invalidated by option changes, including undo/external attribute updates. Generation and Apply never save or publish the page.

Deploy `build/index.js`, `build/index.asset.php`, `build/index.css` and `build/index-rtl.css` with the plugin's PHP, `block.json`, `includes/` and `assets/`. Do not deploy `node_modules/`. No Node runtime or package installation is needed on the WordPress host once built. PHP merges the generated editor dependency list with the existing generator handle to preserve its discovery/configuration loading order. Frontend styles remain in `assets/style.css`; editor-only CSS is loaded through `block.json` metadata.

`pnpm test` runs focused discovery/diff/limit tests and editor behavior tests via the WordPress scripts Vitest runner. Component tests stub editor slots and missing browser measurement APIs, not WordPress UI components; they do not replace real-editor or frontend verification. Prefer risk-based tests over coverage targets or assertions about WordPress internals; small copy/styling changes can use focused manual verification.

Run the WP command from this plugin on a local WordPress installation (or use the local host's WP-CLI wrapper). Integration tests register and unregister one request-local test block; they do not create posts or modify saved settings.

Keep real-browser verification lightweight: `tests/editor-workflow.js` is an optional, read-only generation/serialization smoke check for an authenticated page editor (`runBlockAlmanacEditorChecks()`). It does not change page content, preferences or registrations. The short [manual checklist](tests/README.md) covers the remaining editor, frontend and publication checks without site-specific automation.

## Verification and limitations

Initial execution: local Noma theme 2.0.0 on WordPress 7.2-beta5 / PHP 8.5. Verified discovery, style/variation generation, allowed/hidden policy, private/public saved-snapshot lifecycle, native fonts/button styling, accordion interaction, and 1280px/375px rendering. Broader WordPress/PHP/browser compatibility is not established. Minimum-version headers are implementation targets, not a tested support matrix.

Specimens are intentionally in theme context, not CSS-isolated. Wide/non-wrapping examples can scroll within their preview. Editor examples are not always usable frontend examples: core's accordion example lacks panels, which is why this plugin supplies a complete fallback. Newly installed blocks do not silently join an already-published snapshot. No automatic background reconciliation, per-specimen editing, screenshot testing, ACF provider or Pro licensing exists yet.

All code is GPL-2.0-or-later. Local planning/research belongs in the ignored `.ai/` directory and is not part of the distributable plugin.
