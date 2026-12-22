# User guide

[Back to the overview](../README.md) · [Developer guide](developer-guide.md)

## Generate, review, apply and save

Block Almanac creates a reviewed snapshot of supported examples on an ordinary page. Generation never publishes anything.

1. Insert the block and start with its defaults.
2. Choose **Generate showcase**. On an existing reference, choose **Refresh showcase** instead.
3. In the review dialog, expand **Added**, **Removed** or **Changed** to inspect example names. **Show technical identifiers** reveals their IDs when needed.
4. Choose **Apply showcase** to update the editor document. **Cancel**, the close button or Escape discards the proposal.
5. Save the page separately and view the frontend reference.

Use WordPress's draft, private, password and publication controls to choose who can see the page. Applying a proposal is not a save or permission change. The block's saved attributes participate in normal post revisions.

All Almanac settings live inside the block, in **Examples** and **Display**. It adds no custom sidebar panels; WordPress's native block controls remain available.

### What needs a refresh?

Changes to example-generation options, block availability, supported variations or registered styles need a new generation, review, Apply and Save. Changing those options and saving alone does not replace the existing examples.

Theme CSS and effective design-token values stay live. **Show live design tokens** and **Enable category filters** are display settings; they do not require regeneration or invalidate a pending generation review.

Apply checks that the proposal is still current. If available blocks, samples or policy changed, generate and review again. PHP registration/settings changes require reloading the editor, as with WordPress itself.

## Coverage and exclusions

Choose **View coverage** in the saved block summary to inspect its discovery inventory without refreshing or changing content. The generation review contains the same report for the proposed inventory.

- Choose a status to filter the list. Choose it again, or choose **All**, to clear the status filter.
- Search matches names, status identifiers and warnings within that status.
- Counts describe the full inventory independently of the active filter.
- Closing the report resets its search and selection.

An unchanged example diff can still have updated coverage. Discovery counts are not frontend example counts: one block type may have several style/variation examples, some discovered types cannot be previewed, and tokens are counted separately.

## Browse the frontend reference

The reference has **Design tokens**, **Blocks** and **Patterns** sections when content is available. Block examples are grouped by type; patterns retain their reviewed composition. The **On this page** index links to sections, token families and block/pattern groups. Rejected or unavailable examples do not get navigation entries.

The index reports admitted examples and distinct standalone block types. Each style/variation is an example of its block type. A pattern counts as one example, not as its nested blocks. Token swatches do not inflate these totals. If safety/availability rules omit saved examples, the summary distinguishes available versus saved totals when content remains. If no categories remain, there is no index or count summary.

At 1000 CSS pixels of catalog content width, the index becomes a sticky sidebar. Narrower references use a disclosure above the content. This responds to the space inside the page template, not just the viewport. Jumping from the narrow index closes it and moves focus to the destination. Printing omits the index.

Themes with fixed headers can override `--ba-sticky-offset` on `.block-almanac`; the WordPress admin-bar height is included by default.

### Optional category filters

Turn on **Enable category filters** under **Display**, then save. When at least two categories render, readers get **All / Tokens / Blocks / Patterns** buttons for the available categories. Otherwise the controls are omitted.

Filters hide sections and their index entries without recreating specimens. Selection belongs to the current page view, not saved content or visitor storage. A fragment/history destination in a hidden category restores **All** and exposes the target. A filter clears the fragment only when its destination would become hidden.

Without JavaScript, ordinary links and disclosures work, all categories remain visible and filter controls stay hidden. Printing shows all categories without changing the reader's selection afterward.

### Patterns are opt-in

A fresh installation does not automatically include theme patterns. A developer must opt in exact registered patterns and approve any custom descendants. See the [registered-pattern contract](developer-guide.md#opted-in-registered-patterns).

If a proposed pattern reports `pattern-catalog-unavailable`, **Open Patterns** discards that proposal and opens the native Patterns tab without changing content. After the catalog loads, refresh manually. Conflicting or unresolved source data prevents Apply; Almanac does not silently remove a saved pattern because the catalog has not loaded.

## Scope and limitations

- Examples use the active theme, not CSS isolation. The catalog's available width can change wrapping and full-width geometry. Wide/nonwrapping examples can scroll within their preview.
- Supported core blocks can include registered styles and up to eight safe inserter variations per block. Block styles, block variations and whole-theme style variations are different; whole-theme switching is not implemented.
- Forms, queries, embeds, synced blocks, arbitrary HTML and unapproved third-party callbacks are not executed. Cover examples are image-only and use bundled local sample media.
- Saved fixtures are bounded to 120 specimens, 30 KB per specimen, a shared 1 MB budget, 64 nodes per specimen and depth 12. Required children stay inside valid parent examples; a denied or unsupported descendant rejects the affected specimen.
- Editor availability is authoring policy, not frontend per-viewer authorization. Current registration, provider approval and explicit render exclusions can still omit saved specimens.
- Custom providers are a trust decision, not a sandbox. ACF remains optional and supports only approved inline-data ACF Blocks v3 specimens, not ACF post-meta storage or arbitrary field/template arrangements.
- New plugins, blocks and source changes do not silently replace a published snapshot. There is no automatic reconciliation, per-specimen editing, screenshot testing or accessibility certification.
- Navigation anchors are page-local. Repeated identities are disambiguated; moving catalogs can change their occurrence prefixes. They are not a permanent cross-page API.

## Compatibility

The declared floor is WordPress 6.8 and PHP 8.1. A recorded smoke check on WordPress 6.8 / PHP 8.1.34 with Ollie covered insertion, generation/review/cancel/apply/save/reload, frontend examples/tokens/media, private access and the then-current integration suite. It included existing site-owned native/ACF v3 fixtures; those fixtures are not bundled with the plugin. This is historical bounded evidence, not a fresh test of every subsequent change.

Version 1.0.1 was rechecked on WordPress 7.2, 7.1.5, 7.0.9 and 6.9.12 (PHP 8.4.28) on one site: the integration assertions passed, the block registered, generate, review, cancel and apply worked in the editor, and a saved catalog rendered on the frontend with no PHP errors from the plugin. The number of generated examples differs between releases because each release registers a different set of core blocks. The 6.8 floor was not rechecked in that round.

Additional recorded checks used later WordPress/PHP setups with Noma, Ollie and Makani, including selected native static/dynamic blocks, one ACF v3 child composition and one registered CTA pattern. They do not establish generic third-party, pattern or ACF compatibility. A complete WordPress/PHP/theme/browser matrix has not been established. Use a maintained PHP release for deployment; a minimum is not a recommendation to use an unsupported runtime.

## Branding and licensing

The editor's monogram and Allo wordmark use the Typesetter with Allo identity. Native controls and body copy retain WordPress's typography, admin colors and interactions. The self-hosted Allo font loads only in the editor; frontend specimens and tokens retain the active theme's styling. No external font service is used.

Plugin code is [GPL-2.0-or-later](../LICENSE). Allo is covered by the [SIL Open Font License 1.1](../assets/fonts/OFL.txt).
