# Focused verification

Keep automation for plugin-owned behavior, not WordPress internals or a target coverage percentage.

- `pnpm typecheck`: strict checking of every runtime TypeScript/TSX source and its shared bridge contracts.
- `pnpm test`: builds current typed sources, then checks standalone Node/browser discovery exports, discovery policy, structural diffs, fixture limits, a small set of editor workflows (review/apply, cancel, stale proposals, search and errors), and one generated frontend category/navigation workflow.
- Run `wp eval-file tests/integration.php` from the plugin directory in local WordPress when rendering, sanitization, tokens or fixture validation changes. These tests use request-local fixtures; they do not save posts/settings or contact oEmbed providers.
- Optional real-editor smoke check: load `tests/editor-workflow.js` into an authenticated page editor, then call `runBlockAlmanacEditorChecks()`. It generates proposals in memory without changing page attributes, preferences, registrations or publication. Use a normal page context with at least one supported block available. This complements, rather than replaces, checking the UI.

## Short manual checklist

For meaningful editor/frontend changes, use a disposable local page:

1. Generate → review → cancel leaves content intact; Apply requires a separate save. Changed generation options invalidate pending review.
   All four configuration switches belong in visible Examples/Display groups inside the block, without a disclosure or duplicate sidebar controls. Changing/saving generation options alone must preserve the existing snapshot; only Refresh → Review → Apply → Save replaces examples. Display-only token/filter changes must not invalidate review. Frontend counts describe admitted examples, separately from saved records, distinct types and token swatches.
2. In-block settings, refresh and coverage search work. No Almanac-specific Coverage or Saved specimens sidebar panels are present; WordPress's native block controls remain available. Keyboard dismissal/focus return and narrow layouts remain usable.
3. Preview uses the active theme's fonts/styles; native interactive specimens work and the frontend loads no Almanac editor assets.
   When checking text overflow, wait for the actual theme fonts: fallback fonts can hide glyph-ink overflow at tight line heights. Confirm text-only previews do not become scroll containers and mixed/nonwrapping layout examples still contain horizontal overflow at narrow widths, without resetting native descendants.
4. Check the changed area at desktop/mobile widths. Existing saved catalogs still load without block-validation errors.
   For frontend navigation, follow a token-family and block-group link with the keyboard; verify visible target focus/header clearance, sticky versus narrow layout, no dead links for rejected items, no-JS access and native specimen interaction. Compare representative ordinary blocks at the same available width; normalize native generated IDs and attribute order before treating markup differences as regressions.
   For optional category filters, verify default-off output, ordinary Save/reload, omitted empty/single-category controls, All → Blocks → Tokens → All and matching index entries. Follow hidden-category fragments/history with focus, check mobile/no-JS/print and independent catalogs, then exercise native interactive/layout examples after reveal. Visitor selection must not change saved content or specimen descendants.
5. Only when publication behavior changes: snapshot the site, explicitly publish a disposable test page, verify anonymous saved/unsaved behavior, then restore/remove it. Never publish a real private page just to test.

For provider/governance changes, use a site-only bridge (never bake fixture names into core): prove an approved native/ACF sample against equivalent ordinary blocks, an explicit sample override, empty/contextual allowlists, hidden required children versus hard descendant denial, PHP/global exclusions and client unregistration. Changing availability while review is open must prevent stale Apply. Withdraw approval and verify saved custom callbacks stop running; restore temporary rules and keep the proof page private. ACF post-meta remains excluded; do not seed records or persist fields as part of this check.

Small copy/styling changes need only the relevant checks. Record the actual result; do not turn this checklist into another exhaustive browser framework.
