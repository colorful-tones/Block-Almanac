=== Block Almanac ===
Contributors: colorful-tones
Tags: blocks, style guide, theme, design tokens
Requires at least: 6.8
Tested up to: 7.2
Requires PHP: 8.1
Stable tag: 1.0.1
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A living front-end reference for your theme's blocks and design tokens, with reviewed showcase updates.

== Description ==

See how your theme's blocks look together, with its colors, typography and spacing in one reference page.

Add the Block Almanac block to an ordinary WordPress page. Generate examples, review the proposal and apply it to the editor. Save the page when you are ready. WordPress's normal page settings control who can see the reference.

Block Almanac can:

* Generate examples for supported core blocks, including registered block styles and supported inserter variations.
* Display live theme colors, gradients, typography, spacing and shadows.
* Show added, removed and changed examples before you refresh a saved reference.
* Group examples with jump links and optional category filters.
* Report unsupported blocks and exclusions in a searchable coverage report.

Examples use WordPress's native frontend rendering and the active theme's styles. Theme styling and live tokens follow the site; replacing the saved examples requires Refresh, Review, Apply and an ordinary page save.

Developers can opt in custom block specimens and registered patterns through PHP filters. Custom providers require attribute validation. ACF is optional; the adapter supports inline-data ACF Blocks v3 specimens. See docs/developer-guide.md for the integration contracts and limits.

This is an early release with bounded block coverage. Source code, documentation and issue tracking are available at https://github.com/colorful-tones/Block-Almanac. Once listed, use the WordPress.org plugin support forum for public support.

== Installation ==

1. Upload the complete plugin ZIP through Plugins > Add New Plugin > Upload Plugin, then activate Block Almanac. You can also place the plugin folder in wp-content/plugins/block-almanac.
2. Create a page and insert the Block Almanac block.
3. Choose Generate showcase, review the proposed examples and choose Apply showcase.
4. Choose the page visibility, save it and view the reference. Use private visibility if the page should not be public.

Start with the defaults. Examples settings control the next generation; Display settings control live tokens and optional category filters. You do not need ACF, Node or Composer to use the packaged plugin.

== Frequently Asked Questions ==

= Does it support every installed block? =

No. Block Almanac renders a supported core-block subset and reports exclusions. Forms, queries, embeds and other blocks that need site content or context are not automatically previewed. Custom blocks require a developer-approved provider and validation; registration alone is not approval.

= Does refresh immediately change a published page? =

No. Review and apply the refresh in the editor, then save/update the page.

= Why didn't changing Examples settings change my saved examples? =

Those settings apply to the next generation. Choose Refresh showcase, review the changes, apply them and save the page. Saving the settings alone keeps your existing examples. Display settings only need a page save.

= Why don't category filters appear? =

Enable category filters is off by default. When enabled, the frontend shows filters only if at least two categories are available: Tokens, Blocks or Patterns. With live tokens off and no opted-in patterns, only Blocks remains, so the plugin omits the redundant filters.

= Can it include patterns? =

Yes, through developer opt-in using the block_almanac_patterns filter. It supports registered unsynced patterns, not automatic inclusion of every theme pattern or user-created/synced patterns. Load WordPress's native Patterns tab before generating. Apply stays disabled if the selected pattern source cannot be verified. See docs/developer-guide.md for the contract and exclusions.

= Can I add custom blocks or ACF blocks? =

Developers can use block_almanac_specimen_providers to supply samples and mandatory attribute validators. Native static/dynamic blocks and inline-data ACF Blocks v3 providers share the same rendering checks. ACF v2 and ACF post-meta specimens are not supported. ACF is not required for the core-block reference.

= Why is my custom block missing from the reference? =

Registration is not approval. Approve the block with a provider through block_almanac_specimen_providers, including a validate_attributes callback that returns exactly true. In the coverage report, needs-fixture means there is no usable sample and provider-unavailable means the block type is not supported, such as an ACF v2 block. A rejected descendant rejects the whole specimen.

= How do I exclude a block everywhere? =

Return false from the block_almanac_block_enabled filter. It applies to core and custom blocks, including descendants and already-saved specimens, and its context says whether the phase is editor or render.

= Will it match my theme's styling? =

Examples use native rendering and the active theme's styles, with no CSS isolation. Wrapping depends on the width of the containing page and template, so it is not pixel-identical in every theme.

= What happens if I deactivate the plugin? =

The saved catalog data stays in the page. Its managed reference does not render while Block Almanac is inactive. Reactivate the plugin to render the saved reference again, subject to current block availability and validation.

= What has been tested? =

Version 1.0.1 was checked on WordPress 7.2, 7.1.5, 7.0.9 and 6.9.12 (PHP 8.4.28): the plugin's integration assertions pass, the block registers, and generate, review, cancel and apply work in the editor, and a saved catalog renders on the frontend. Earlier versions were checked on an independent installation with WordPress 7.1.5 / Twenty Twenty-Five, on WordPress 7.2-RC4 with Ollie (editor workflow, keyboard and RTL), and at the declared WordPress 6.8 / PHP 8.1 floor. These are bounded checks, not a complete compatibility matrix. Prefer a maintained PHP release for deployment.

== Screenshots ==

1. Configure Examples and Display settings in the block editor, with separate refresh and coverage actions.
2. Review proposed examples before applying them to the editor. Saving the page is a separate step.
3. Browse live theme tokens and jump to grouped block examples. Shown with Ollie, optional category filters and full-width block alignment.

== Changelog ==

= 1.0.1 =
* Leave the development lockfile out of the directory ZIP; readable source and build configuration still ship.
* Declare WordPress 7.2 as the tested-up-to version; this is not a claim of full compatibility coverage or directory approval.

= 1.0.0 =
* Prepare the first 1.0.0 GitHub release for continued WordPress.org submission review; directory approval is not claimed.
* Migrate editor, discovery, generation and navigation sources to strict TypeScript with WordPress linting and reproducible generated JavaScript; preserve saved data and separate Generate, Review, Apply and native Save steps.

= 0.3.5 =
* Keep the editor review-state helper as standard ES-module source instead of CommonJS for directory submission.
* Register editor-script translation loading with WordPress.
* Declare the tested WordPress 7.1 series; this is not a claim of full compatibility coverage or directory approval.
* Refine the directory description, setup instructions and common questions; add captions for real product screenshots.
* Remove redundant Coverage and Saved specimens sidebar panels; retain in-block and review coverage access and native WordPress controls.
* Consolidate editor styling without changing frontend styling or saved content.
* Separate user and developer guides and include an illustrated getting-started overview.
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
