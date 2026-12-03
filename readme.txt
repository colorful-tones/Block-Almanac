=== Block Almanac ===
Contributors: colorfultones
Tags: blocks, style guide, theme, design tokens
Requires at least: 6.8
Tested up to: 7.1
Requires PHP: 8.1
Stable tag: 0.3.5
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A living front-end reference for your theme's blocks and design tokens, with reviewed showcase updates.

== Description ==

Early development MVP. Insert the Block Almanac block into a page, generate examples, review and apply changes, then use WordPress's normal save/publish controls.

The catalog uses native frontend block rendering, an explicit safe core-block subset and developer-approved specimen providers with mandatory attribute validation. It reports unsupported/contextual blocks instead of executing arbitrary callbacks. Theme design tokens remain live; changes to the specimen set require refreshing and saving the page.

== Installation ==

1. Place the plugin in wp-content/plugins/block-almanac.
2. Activate Block Almanac.
3. Insert the Block Almanac block into a new page.
4. Generate, review and apply the showcase. Preview before publishing.

== Frequently Asked Questions ==

= Does it support every installed block? =

No. The editor inventories registrations and explains exclusions. It renders a safe core-block subset plus explicitly approved static/dynamic native providers and inline-data ACF Blocks v3 providers. ACF v2/other block generations are unavailable even with provider approval; ACF's block version is independent of WordPress apiVersion. Provider approval never overrides supported block-governance policies. Arbitrary third-party callbacks and ACF post-meta specimens remain excluded; see README.md for contracts and limits.

= Does refresh immediately change a published page? =

No. Review and apply the refresh in the editor, then save/update the page.

= What has been tested? =

Historical focused checks include the local Noma theme on WordPress 7.2-beta5 / PHP 8.5, plus native dynamic badge/ACF v3 testimonial proof with Ollie and a custom static-card proof with Makani on WordPress 7.1.4 / PHP 8.5.12. These checks and the minimum-runtime check below are not a complete compatibility matrix. Not ready for directory submission.

On the same Makani test setup, an explicit ACF v3 section with native paragraph/buttons and an approved nested ACF v3 testimonial also passed editor save/reload, ordinary frontend equivalence and whole-tree governance checks. Providers may supply a bounded WordPress InnerBlocks template alongside explicit root attributes; all custom descendants still need their own approval. This is not arbitrary ACF composition/context/post-meta coverage.

The declared minimum was also smoke-tested on WordPress 6.8 / PHP 8.1.34 with Ollie and the existing native/ACF v3 test integrations: insertion, Generate/Review/Cancel/Apply/Save/reload, frontend assets and private-page access passed, along with six editor checks and 50 PHP assertions. This is a bounded baseline, not a complete compatibility matrix. Prefer a maintained PHP release for deployment.

The 0.3.3 navigation refinement was checked on WordPress 7.2-RC4 / PHP 8.4.27 with Ipsum: desktop/mobile navigation, keyboard target focus, no-JavaScript access, private-page protection and representative ordinary-block equivalence passed, alongside 57 PHP integration assertions and five discovery/eight editor tests. This is bounded current-site evidence, not a repeat of the historical minimum-runtime or complete multi-theme matrix.

= Can it include patterns? =

Registered unsynced patterns may be explicitly opted in through block_almanac_patterns. They retain authored styling, use reviewed saved snapshots and share recursive safety/governance limits. Load WordPress's native Patterns tab before generation; Almanac does not fetch the catalog itself. Apply is disabled while the registered catalog/source cannot be verified. User-created/synced patterns, live bindings/references, anchored compositions and template-specific sources remain outside this first slice. See README.md for the integration contract.

== Changelog ==

= Unreleased =
* Register editor-script translation loading with WordPress.
* Declare the tested WordPress 7.1 series; this is not a claim of full compatibility coverage or directory approval.

= 0.3.5 =
* Give the editor a compact overview, always-visible responsive Examples/Display groups with all four configuration switches, and a distinct Generate/Refresh action row using native WordPress controls.
* Separate display settings from example-generation choices; explain that refreshed examples still require Review, Apply and ordinary Save.
* Clarify that category filters require at least two available categories and that patterns currently require developer opt-in.
* Report admitted examples, distinct standalone block types and patterns in the frontend index, including available-versus-saved totals when examples are omitted.
* Avoid accidental scroll containers around text-only previews with tight theme line heights while retaining horizontal containment for mixed/layout examples.

= 0.3.4 =
* Add an optional, default-off Enable category filters setting with All and the available Tokens/Blocks/Patterns choices; ordinary Save controls delivery.
* Filter already-rendered sections and matching index entries without regenerating specimens or changing admission policies; preserve fragment/history focus and independent catalogs.
* Keep all content available without JavaScript and in print; retain native block interactions after hide/reveal.
* Verify the category refinement on WordPress 7.2-RC4 / PHP 8.4.27 with Ollie, including desktop/mobile, keyboard/history, no-JavaScript/print, ordinary Save/reload, two catalogs and representative ordinary-block equivalence. All 63 PHP integration assertions and five discovery/nine editor-navigation tests pass. The historical minimum-runtime matrix was not repeated for this slice.

= 0.3.3 =
* Group rendered tokens, blocks and opted-in patterns into navigable sections with per-catalog anchors.
* Add a sticky jump index when the catalog has room, a compact mobile disclosure, native keyboard/fragment navigation and a no-JavaScript fallback.
* Preserve native specimen rendering and omit navigation for unavailable examples; keep category filters and contrast tools outside this slice.

= 0.3.2 =
* Show readable example names in compact, expandable, responsive two-column review lists, with optional inline technical identifiers.
* Tighten modal spacing and improve typography with restrained WordPress admin styling while retaining native controls.
* Keep Apply and Cancel visible while scrolling long reviews; preserve existing pattern warnings and stale-proposal checks.
* Match coverage reports to the review dialog with compact spacing, larger text, responsive rows, status counts and distinct warning styling; retain existing search behavior.
* Make coverage counts single-select status filters that combine with search, retain full-inventory totals and reset when the report closes.

= 0.3.1 =
* Clarify first-use guidance and review/apply/save steps; place actions after the compact placeholder guidance.
* Add the Typesetter block icon and editor-only Allo wordmark while retaining native WordPress controls and theme-owned frontend styling.
* Bundle the self-hosted Allo font and its SIL Open Font License; no external font service is used.
* Verify the declared WordPress 6.8 / PHP 8.1 compatibility baseline and align integration checks with native block rendering.
* Include development ZIP packaging and document deployment of the complete build directory, including generated fonts.
* Add explicitly opted-in registered pattern snapshots with preserved composition styling and shared native rendering.
* Report pattern availability and prevent unresolved catalog/source states from removing saved patterns through Apply.

= 0.3.0 =
* Allow explicit provider child templates and verify one governed ACF v3/native mixed composition without a separate renderer.
* Bound the complete editor provider descriptor, including child templates, and preserve whole-tree governance and stale-review protection.

= 0.2.0 =
* Add developer-approved native and inline-data ACF specimen providers with mandatory attribute validation.
* Honor contextual block governance and explicit global exclusions without dropping children merely hidden from standalone insertion.
* Recheck availability and sample data before applying a reviewed proposal.
* Document provider integration, tested scope and compatibility limits.
* Restrict ACF adapter admission to Blocks v3 and verify a custom native static-card specimen through the shared provider pipeline.

= 0.1.0 =
* Initial local MVP: managed showcase, reviewable refresh, native specimens, token cards and coverage reporting.
