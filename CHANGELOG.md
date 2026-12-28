# Changelog

The WordPress.org listing shows recent releases from [readme.txt](readme.txt). This file keeps the full history.

## 1.0.1

- Leave the development lockfile out of the plugin ZIP. Readable source and build configuration still ship.
- Mark the plugin as tested up to WordPress 7.2.

## 1.0.0

- First 1.0 release.
- Move the editor, discovery, generation and navigation sources to TypeScript. Saved references and the Generate, Review, Apply and Save steps are unchanged.

## 0.3.5

- Keep the editor review-state helper as standard ES-module source instead of CommonJS for directory submission.
- Register editor-script translation loading with WordPress.
- Declare the tested WordPress 7.1 series; this is not a claim of full compatibility coverage or directory approval.
- Refine the directory description, setup instructions and common questions; add captions for real product screenshots.
- Remove redundant Coverage and Saved specimens sidebar panels; retain in-block and review coverage access and native WordPress controls.
- Consolidate editor styling without changing frontend styling or saved content.
- Separate user and developer guides and include an illustrated getting-started overview.
- Give the editor a compact overview, always-visible responsive Examples/Display groups with all four configuration switches, and a distinct Generate/Refresh action row using native WordPress controls.
- Separate display settings from example-generation choices; explain that refreshed examples still require Review, Apply and ordinary Save.
- Clarify that category filters require at least two available categories and that patterns currently require developer opt-in.
- Report admitted examples, distinct standalone block types and patterns in the frontend index, including available-versus-saved totals when examples are omitted.
- Avoid accidental scroll containers around text-only previews with tight theme line heights while retaining horizontal containment for mixed/layout examples.

## 0.3.4

- Add an optional, default-off Enable category filters setting with All and the available Tokens/Blocks/Patterns choices; ordinary Save controls delivery.
- Filter already-rendered sections and matching index entries without regenerating specimens or changing admission policies; preserve fragment/history focus and independent catalogs.
- Keep all content available without JavaScript and in print; retain native block interactions after hide/reveal.
- Verify the category refinement on WordPress 7.2-RC4 / PHP 8.4.27 with Ollie, including desktop/mobile, keyboard/history, no-JavaScript/print, ordinary Save/reload, two catalogs and representative ordinary-block equivalence. All 63 PHP integration assertions and five discovery/nine editor-navigation tests pass. The historical minimum-runtime matrix was not repeated for this slice.

## 0.3.3

- Group rendered tokens, blocks and opted-in patterns into navigable sections with per-catalog anchors.
- Add a sticky jump index when the catalog has room, a compact mobile disclosure, native keyboard/fragment navigation and a no-JavaScript fallback.
- Preserve native specimen rendering and omit navigation for unavailable examples; keep category filters and contrast tools outside this slice.

## 0.3.2

- Show readable example names in compact, expandable, responsive two-column review lists, with optional inline technical identifiers.
- Tighten modal spacing and improve typography with restrained WordPress admin styling while retaining native controls.
- Keep Apply and Cancel visible while scrolling long reviews; preserve existing pattern warnings and stale-proposal checks.
- Match coverage reports to the review dialog with compact spacing, larger text, responsive rows, status counts and distinct warning styling; retain existing search behavior.
- Make coverage counts single-select status filters that combine with search, retain full-inventory totals and reset when the report closes.

## 0.3.1

- Clarify first-use guidance and review/apply/save steps; place actions after the compact placeholder guidance.
- Add the Typesetter block icon and editor-only Allo wordmark while retaining native WordPress controls and theme-owned frontend styling.
- Bundle the self-hosted Allo font and its SIL Open Font License; no external font service is used.
- Verify the declared WordPress 6.8 / PHP 8.1 compatibility baseline and align integration checks with native block rendering.
- Include development ZIP packaging and document deployment of the complete build directory, including generated fonts.
- Add explicitly opted-in registered pattern snapshots with preserved composition styling and shared native rendering.
- Report pattern availability and prevent unresolved catalog/source states from removing saved patterns through Apply.

## 0.3.0

- Allow explicit provider child templates and verify one governed ACF v3/native mixed composition without a separate renderer.
- Bound the complete editor provider descriptor, including child templates, and preserve whole-tree governance and stale-review protection.

## 0.2.0

- Add developer-approved native and inline-data ACF specimen providers with mandatory attribute validation.
- Honor contextual block governance and explicit global exclusions without dropping children merely hidden from standalone insertion.
- Recheck availability and sample data before applying a reviewed proposal.
- Document provider integration, tested scope and compatibility limits.
- Restrict ACF adapter admission to Blocks v3 and verify a custom native static-card specimen through the shared provider pipeline.

## 0.1.0

- Initial local MVP: managed showcase, reviewable refresh, native specimens, token cards and coverage reporting.
