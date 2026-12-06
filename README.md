# Block Almanac

A living front-end reference for your WordPress theme's blocks and design tokens, with reviewed showcase updates. **Version 0.3.5 — early MVP, not a WordPress.org-ready release.**

## Use it

1. Activate **Block Almanac**.
2. Create a page and insert the **Block Almanac** block.
3. Start with the defaults, or use the visible **Examples** and **Display** sections inside the block. Examples controls styles/variations for the next refresh; Display controls live tokens and category filters. The sidebar retains diagnostic reports and the saved-example inventory, not configuration switches.
4. Click **Generate showcase**, inspect additions/removals/changes and coverage in the review dialog, then **Apply showcase**. **Cancel**, the close button and Escape discard the proposal.
5. Preview the actual front end, then save/publish the page as appropriate. WordPress's draft, private, password and publication controls own page visibility.
6. Use **Refresh showcase** after changing example-generation options, plugins, allowed/hidden blocks or available styles. Review and apply the diff, then update the page. Changing generation options and saving alone does not replace existing examples.

In the review dialog, expand the **Added**, **Removed** or **Changed** counts to inspect example names in a two-column list that becomes one column on narrow screens. Empty change groups are omitted. Each group's **Show technical identifiers** checkbox reveals identifiers beside their names, wrapping underneath when needed; older examples without a title fall back to their identifier without duplicating it. Apply and Cancel stay visible while scrolling through long reviews. These presentation choices do not change which examples are generated or the checks required before applying them.

Use **View coverage** on the saved catalog summary to inspect the saved discovery inventory without refreshing or editing content. Block Almanac does not add custom sidebar panels; its settings and coverage access live in the block, while WordPress's native block controls remain available. The report uses compact status filters and responsive two-column rows, with each identifier, status and warning distinguished visually. Select a status to narrow the list; select it again or choose **All** to clear that filter. Search matches block names, status identifiers and warnings within the selected status. Counts always describe the full inventory, independent of search or selection. Closing the report resets search and selection; neither changes the saved inventory. The review dialog uses the same report for the proposed refresh. An unchanged specimen diff can still update coverage when applied.

Generation never publishes automatically. Applying a refresh changes the editor document; it does not modify the public page until that page is saved. The structure lives in the containing block's attributes in `post_content`, so it participates in ordinary post revisions. Theme CSS and effective token settings stay live at render time.

## Browsing the front-end reference

The rendered Almanac has separate **Design tokens**, **Blocks** and **Patterns** sections when their content is available. Block examples are grouped by block type; pattern examples retain their reviewed composition. The **On this page** index links to sections, token families and block/pattern groups. Unavailable or rejected specimens do not produce navigation entries.

The index also reports the whole showcase's admitted example total and distinct standalone block types. Styles and variations count as separate examples of one type; each pattern counts as one example, not its nested blocks. Live token swatches are separate and do not inflate the example count. These totals stay tied to the full showcase when visitors filter categories. If current safety/availability rules omit saved examples and at least one category remains, the summary reports available versus saved totals rather than claiming all saved examples rendered. If no category remains (all examples are unavailable and tokens are off), no index or count summary is shown. Compare against the saved editor summary, not an unsaved draft or the discovery inventory.

When the catalog has at least 1000 CSS pixels of content width, the index sits in a sticky sidebar. Narrower catalogs use a compact native disclosure above the content; selecting a destination closes that mobile disclosure and moves focus to the target. This depends on the catalog's available space, not just the viewport, so narrow theme templates do not inherit a cramped sidebar. All specimens are rendered once and remain in the document; navigation never refreshes the showcase. Printing omits the index.

Optionally turn on **Enable category filters** in the block's **Display** section, then save the page. It is off by default and does not require regenerating the showcase or invalidate a pending generation review. When at least two categories render, readers get native **All / Tokens / Blocks / Patterns** filter buttons; unavailable categories are omitted, and **All** is initially selected. Selecting a category hides the other sections and their index entries without recreating specimens. Selection belongs to that catalog's current page view, not saved content or visitor storage. A fragment/history destination in a hidden category restores All and exposes/focuses the target; selecting a filter clears an existing fragment only if its destination would become hidden.

With tokens off and no opted-in patterns, only Blocks is available, so no filter buttons are shown even if the setting is enabled. Patterns are currently an optional developer integration, not automatically included from the active theme; see the registered-pattern contract below.

Ordinary fragment links and native disclosures work without JavaScript; all categories stay visible and filter controls remain hidden. The small dependency-free frontend script adjusts the index to available width, opens/focuses jump targets and optionally filters categories. Printing shows every category regardless of the screen selection, without resetting that selection afterward. Theme specimen styles and native interaction scripts remain authoritative. Themes with fixed headers can override `--ba-sticky-offset` on `.block-almanac`; the WordPress admin-bar height is included by default.

Anchors use identity hashes within a catalog-occurrence prefix. Reordering examples or changing their titles does not change their identity suffix; repeated saved IDs are disambiguated. Adding another catalog earlier in the same rendered document can change that occurrence prefix. These are page-navigation anchors, not a versioned public manifest or permanent cross-page identifier API.

## Editor identity

The Typesetter monogram and Allo wordmark identify the block in the editor. Only the wordmark uses Allo; controls and body text retain WordPress typography and admin colors. The bundled Allo SemiBold font is self-hosted, editor-only, and licensed under the SIL Open Font License (see `assets/fonts/OFL.txt`). No external font service is used. Frontend specimens and tokens remain styled by the active theme, not the plugin's brand.

## MVP coverage

- Discovers the current page editor's JavaScript block registrations.
- Respects contextual PHP allowlists, effective `allowedBlockTypes`, destination insertion checks, registration/unregistration, inserter support and the editor's `core/hiddenBlockTypes` preference during generation.
- Generates core examples through public block factory/serialization APIs, with complete fallback specimens for headings, paragraph, Buttons and accordion.
- Adds registered block styles and up to eight safe inserter variations per block. Block styles, block variations and whole-theme style variations are distinct; whole-theme switching is not implemented.
- Keeps required child blocks inside parent fixtures, even if they are not independently insertable.
- Shows coverage/exclusion reasons rather than claiming universal previews.
- Displays colors, gradients, font families/sizes, spacing and shadows via the theme's CSS variables, plus layout/custom settings. Disabled core defaults are omitted from the primary token inventory.

For safety, the renderer accepts an explicit core-block subset plus explicitly approved developer providers. Unapproved third-party callbacks, queries, post content, forms, embeds, synced blocks and arbitrary HTML are not executed. Cover specimens are image-only: embed/video and featured-image behavior is rejected before callbacks, and the generator replaces media with the bundled local sample. Missing, excluded or unsupported nested registrations cause the whole affected specimen to be omitted before any block rendering. Hidden/allowed editor settings are authoring policies, not frontend authorization; third-party custom hiding mechanisms may need integrations.

The front end uses normal WordPress block rendering and assets—no public editor application or custom REST renderer. Static saved HTML and attributes are sanitized before rendering; bindings/references are removed. Fixtures are bounded to 120 specimens, 30KB per specimen, 1MB per render, 64 nodes per specimen and depth 12.

## Verified compatibility baseline

The declared WordPress 6.8 / PHP 8.1 floor has been smoke-tested on **WordPress 6.8 / PHP 8.1.34**, using Ollie and the existing site-owned native/ACF v3 fixture integrations. Native insertion, Generate/Review/Cancel/Apply/Save/reload, frontend specimens/tokens/media and private-page access passed. The existing editor smoke checks and PHP integration suite pass on that setup; newer blocks unavailable in the older editor are not invented or imported.

This establishes a bounded working minimum, not every theme/plugin/version combination or every feature permutation. Prefer a maintained PHP release for deployment; a compatibility floor is not a recommendation to use an unsupported runtime. The test site was restored to its original WordPress/PHP/database state afterward.

## Developer providers and block governance

Custom blocks remain unsupported until trusted PHP configuration approves them. Add providers from your own plugin or MU-plugin through `block_almanac_specimen_providers( $providers, $context )`, keyed by the exact registered block name:

```php
add_filter( 'block_almanac_specimen_providers', static function ( $providers, $context ) {
	$providers['my-plugin/badge'] = array(
		'type' => 'native', // 'native' or 'acf'.
		'attributes' => array( 'label' => 'Design system specimen' ),
		'validate_attributes' => static function ( $attributes, $context ) {
			return isset( $attributes['label'] ) && is_string( $attributes['label'] )
				&& strlen( $attributes['label'] ) <= 200;
		},
	);
	return $providers;
}, 10, 2 );
```

The name and attributes must match your own server/client registration; this example does not register a block. `validate_attributes` is mandatory and must return exactly `true`. Almanac first checks the registered attribute schemas, then the validator's domain rules; malformed data, unknown attributes, validator exceptions and withdrawn providers fail closed. Validators must be side-effect-free. Approval is a trust decision, **not a sandbox**: audit the block's callback and what site data it can read.

Optional `attributes` overrides the sample. Omit it to use the registered JavaScript example; absent/unusable examples report `needs-fixture` rather than inventing content. Only bounded data descriptors enter the editor—never PHP callables or executable provider definitions. Bindings/references are removed. Every descendant still requires registration, core/provider admission and applicable hard policy; being registered or having an example never grants approval. Core examples retain their existing composition behavior rather than treating standalone placement metadata as frontend authorization.

For a composition, supply optional `innerBlocks` **alongside explicit `attributes`**. It uses WordPress InnerBlocks template tuples: `array( array( 'core/paragraph', array( 'content' => 'Synthetic saved content.' ) ) )`. A tuple's optional third item supplies its children in the same format. Generation uses `createBlocksFromInnerBlocksTemplate`, then the existing normalization, recursive governance, serialization and fixture limits; the complete data descriptor is limited to 30KB. An empty template means no children; omitting it preserves existing attributes-only behavior. Templates without explicit root attributes or with a non-array template are rejected. Configure a valid composition for your block's own InnerBlocks constraints; this does not infer arbitrary client-only rules or approve custom children automatically. Give each custom descendant its own provider and validator. A denied, unregistered or unapproved descendant rejects the entire specimen, not just that child.

For ACF, use `type => 'acf'`. **Only ACF Blocks v3 is supported**: availability requires normalized `acf_block_version` to equal 3, independently of WordPress `apiVersion` and the ACF plugin release. ACF v2/other generations are unavailable even if a provider approves them; editor coverage reports `provider-unavailable`, and saved specimens are omitted before callbacks. Detection uses ACF's actual registration, not an `acf/` name prefix. The adapter accepts inline block data, respects ACF post-type authoring restrictions, and excludes `usePostMeta`. It does not fill fields automatically, persist field/meta records, borrow other posts, invoke templates directly or force admin preview mode. ACF remains optional; broader composition/context/repeater compatibility is not implied by an explicit mixed-tree fixture.

Native providers support saved-markup and dynamic blocks through the same pipeline. Static specimens need genuine JavaScript `save()` output: generation serializes real block instances, retaining HTML as well as delimiter attributes. HTML-sourced attributes are recovered by the client from markup, not automatically extracted by PHP into the delimiter attributes passed to provider validators; validate persisted attributes and retain the existing saved-HTML sanitization. A static parent can still contain dynamic descendants, so the whole tree remains subject to admission. Missing registrations/providers deliberately omit static fallback markup too. The verified native static-card fixture preserves rich text and links without requiring a special renderer or safety exception.

### Policy precedence and limits

- **Roots:** current PHP and JS registrations, contextual developer allowlist, user-hidden preferences, `supports.inserter`, and `canInsertBlockType` for the actual destination all apply. Provider approval never overrides them.
- **Descendants:** standalone visibility/preferences do not disqualify required children. A separately preserved pre-preference PHP allowlist, registration and explicit global exclusions still apply throughout the tree. An explicit empty allowlist means none—not all. Do not re-add hidden names to an effective allowlist to guess developer intent.
- **Global Almanac exclusions:** `block_almanac_block_enabled( $enabled, $block_name, $context )` can bridge proprietary governance. Return `false` to exclude core or custom blocks, including descendants and already-saved specimens. The context contains `phase` (`editor` or `render`), `post_id` and `post_type` (possibly unknown); editor evaluation also includes `editor_context`. Scope to `editor` if the rule is authoring-only. Normal editor allowlists/preferences are **not** automatically frontend per-viewer authorization.
- **Freshness:** Apply regenerates and compares the proposal before changing attributes; changed availability/sample data requires another review. PHP registration/settings changes require reloading the editor, as with WordPress itself. JS-only unregistration is checked during generation/Apply, but cannot be inferred by an independent PHP frontend registry.
- **Limits:** custom inserters, asynchronous rules and proprietary/client-only descendant policies have no universal discovery API. Reuse the explicit Almanac policy filter where needed. Unregistration/provider withdrawal or global exclusions omit saved specimens at render time; newly available blocks still require Generate → Review → Apply → ordinary Save/Update.

## Opted-in registered patterns

This is currently a developer-configured integration. A fresh installation does not automatically include theme patterns, and there is no general-purpose pattern picker in Almanac.

Add exact registered pattern names from a site-owned plugin or MU-plugin:

```php
add_filter( 'block_almanac_patterns', static function ( $names, $context ) {
	$names[] = 'my-theme/cta';
	return $names;
}, 10, 2 );
```

This does not register or import a pattern. The filter receives the same editor/render context as provider policy and considers at most twenty unique names. Each complete data descriptor and saved specimen is bounded to 30KB, with the existing shared specimen/node/depth/render budgets. Only registered unsynced source content is considered—not `wp_block` records, remote imports or live references.

Patterns retain authored colors, typography, spacing, custom classes and media rather than the neutral block-example substitutions. They use the same serialization, KSES, recursive admission and native rendering path. Invalid markup, bindings/references, anchors needing ID reconciliation, non-inert Cover modes, unsupported descendants and invalid declared parent/ancestor placement are rejected, not flattened or silently rewritten. Custom descendants still need their own provider/validator.

Generation requires both the explicit server source and an identical, available entry in WordPress's **already-loaded registered pattern catalog** (or legacy additional settings, in native precedence order). Almanac does not resolve/fetch that catalog or traverse user-created patterns. If coverage reports `pattern-catalog-unavailable`, the warning offers **Open Patterns**: it discards the pending review without applying, opens WordPress directly on its Patterns tab, and leaves content unchanged. Refresh the showcase manually after loading; there is no automatic regeneration, Apply or save. If this editor cannot open the tab programmatically, manual Block Inserter → Patterns instructions are shown. Conflicting source definitions instead require reloading the editor. Unresolved or conflicting (`pattern-source-changed`) definitions disable Apply so a temporary catalog state cannot remove a saved pattern. Hidden patterns and `postTypes` restrictions apply; an explicit empty post-type list excludes every post type. Template-constrained sources report `pattern-needs-context` in this first slice rather than guessing a page-template destination. Arbitrary third-party/client-only inserter presentation filters have no universal public API; this is a conservative catalog/metadata/block-policy check, not a promise of identical final UI visibility.

Saved pattern specimens have stable `pattern:<registered-name>` IDs and data-only `source.kind/name` provenance. Source edits produce reviewable snapshot diffs after editor settings/catalog reload; they do not rewrite saved output. Withdrawing the opt-in or unregistering the source omits its saved specimen before callbacks. Editor visibility/post-type rules remain authoring policy, not anonymous-viewer authorization. Existing block snapshots have no pattern source and retain their previous behavior. The block editor's ordinary Save and page visibility remain authoritative; no pattern picker or background synchronization is added.

## Development

### Installable development package

Run `pnpm package` from a prepared checkout to build the editor and create `block-almanac.zip`. Upload it through **Plugins → Add Plugin → Upload Plugin**, or use `wp plugin install /absolute/path/block-almanac.zip --activate`.

Packaging uses the existing WordPress scripts tool and the explicit `package.json` file allowlist. The ZIP has one `block-almanac/` root and includes runtime PHP/assets, editor build/source, package/lock metadata, documentation and GPL license text. It excludes local `.ai/` notes, Git data, dependencies, tests, agent instructions and development-only configuration. The generated ZIP is Git-ignored; Node/pnpm/Composer are not required on the destination site.

This is a development snapshot, not a tagged release or WordPress.org submission. Version metadata is 0.3.5; changes are recorded in `readme.txt`. The ZIP does not contain Noma/ACF test bridges, fixtures or licensed plugins. A clean install therefore demonstrates the core-block/token workflow; custom providers and patterns require explicit site-owned integration.

The editor uses JSX modules and the default `@wordpress/scripts` build/lint configuration. Use Node 24 LTS and the pinned pnpm 9.15.0 package manager. The lockfile records the development toolchain; WordPress supplies runtime React and editor packages (they are externalized, not bundled).

```sh
pnpm install --frozen-lockfile
composer install
pnpm build
pnpm test
pnpm check
pnpm lint
wp eval-file tests/integration.php
```

### Linting and formatting

- `pnpm lint` runs all three language checks without changing files.
- `pnpm lint:js` uses WordPress's recommended ESLint/formatting rules across handwritten JavaScript/JSX, browser adapters, tests and tooling configuration—not just `src/`. `eslint.config.cjs` declares the browser bridge globals without disabling undefined-variable checks. Warnings fail the check.
- `pnpm lint:css` uses WordPress Stylelint rules for both `src/` and `assets/`.
- `pnpm lint:php` runs PHP syntax checks for the current PHP entry points, then PHP_CodeSniffer with the full **WordPress** standard (Core, Docs and Extra), plus closing-brace formatting. `phpcs.xml.dist` covers handwritten PHP recursively and excludes generated assets, dependencies and private planning. Production security checks stay enabled; three documented CLI-only output/exception lines in the integration test have narrow exceptions.
- To fix formatting: `pnpm lint:js --fix` (ESLint fixes), `pnpm format:js` (WordPress formatting), `pnpm format:css` (Stylelint fixes), and `pnpm format:php` (PHPCBF). Review the diff, then rerun `pnpm lint` and tests. PHPCBF conventionally exits **1 when it successfully changes files**; 0 means no fixes were needed, while 2/3 indicate unresolved errors or failure. Do not hide those failures.

`.editorconfig` supplies shared whitespace defaults. Composer installs only development tools; commit `composer.json` and `composer.lock`, never `vendor/`. No runtime Composer autoloader is required by the plugin. Do not deploy `vendor/` or `node_modules/`. Linting detects style and common mistakes, not all runtime, security or compatibility defects; keep the focused tests and real WordPress checks.

Use `pnpm start` to rebuild while editing. `src/index.js` registers the block; `src/edit.jsx` coordinates inspector settings, toolbar and review/coverage dialogs. `src/catalog-summary.jsx` provides the shared native placeholder/summary; `src/coverage.jsx` provides searchable diagnostics. Review data is ephemeral and invalidated by generation-affecting option changes, including undo/external attribute updates; the presentation-only category-filter setting is excluded. Generation and Apply never save or publish the page.

Deploy the complete `build/` directory, including its generated `fonts/` assets, with the plugin's PHP, `block.json`, `includes/` and `assets/`. Do not deploy `node_modules/`. No Node runtime or package installation is needed on the WordPress host once built. PHP merges the generated editor dependency list with the existing generator handle to preserve its discovery/configuration loading order. Frontend styles remain in `assets/style.css`; editor-only CSS is loaded through `block.json` metadata.

`pnpm test` runs focused discovery/diff/limit tests and editor behavior tests via the WordPress scripts Vitest runner. Component tests stub editor slots and missing browser measurement APIs, not WordPress UI components; they do not replace real-editor or frontend verification. Prefer risk-based tests over coverage targets or assertions about WordPress internals; small copy/styling changes can use focused manual verification.

Run the WP command from this plugin on a local WordPress installation (or use the local host's WP-CLI wrapper). Integration tests register and unregister one request-local test block; they do not create posts or modify saved settings.

Keep real-browser verification lightweight: `tests/editor-workflow.js` is an optional, read-only generation/serialization smoke check for an authenticated page editor (`runBlockAlmanacEditorChecks()`). It does not change page content, preferences or registrations. The short [manual checklist](tests/README.md) covers the remaining editor, frontend and publication checks without site-specific automation.

## Verification and limitations

Initial execution: local Noma theme 2.0.0 on WordPress 7.2-beta5 / PHP 8.5. Verified discovery, style/variation generation, allowed/hidden policy, private/public saved-snapshot lifecycle, native fonts/button styling, accordion interaction, and 1280px/375px rendering. At that stage, minimum-version headers were implementation targets. The subsequent [minimum-baseline smoke check](#verified-compatibility-baseline) now covers the documented older configuration; a broad WordPress/PHP/browser support matrix is still not established.

The initial provider slice was also exercised on WordPress 7.1.4 / PHP 8.5.12 with Ollie and ACF PRO: native dynamic badge and inline-data ACF testimonial generation/review/save, native frontend HTML/CSS equivalence at desktop/mobile, governance exclusions and provider withdrawal. Native provider integration also passes with ACF absent. This is a narrow compatibility proof, not general third-party/ACF coverage.

A subsequent custom static-card proof on the same WordPress/PHP versions with Makani verified real JS serialization, editor save/reload, preserved rich text/links, desktop/mobile frontend equivalence, and safe exclusion/removal. Its fixture plugin and site-only provider bridge are separate from Almanac. The ACF v3-only boundary was also checked against installed v2/v3 registrations; legacy fixtures remain available to other consumers but are not Almanac-supported.

The explicit child-template follow-up on Makani proves one ACF v3 section with native paragraph/buttons and a separately approved ACF v3 testimonial. Real review/cancel/apply/save/reload, stale-child-data rejection, equivalent ordinary/specimen frontend HTML and representative styles at 1280px/375px, distinct nested/standalone field data, and whole-tree callback rejection were checked. Removing child approval or denying a required native child omits the composition; node/depth limits still apply. This is one self-contained inline-data tree, not a generic pattern importer or proof of arbitrary ACF layouts, repeaters, ancestor context or post-meta support.

The first registered-pattern proof uses one explicitly selected Noma CTA on WordPress 7.2-beta5. Its actual native inserter control and Almanac snapshot have equivalent markup apart from WordPress-generated element-style counter classes, with matching representative colors, typography, padding and button styles at 1280px/375px. Authored heading styles, paragraph font size and custom button class survive; no destination was invented for the source's URL-less button. Review/cancel/stale Apply, source-change diffs, ordinary save/reload, source withdrawal/unregistration and whole-tree callback rejection were checked. A fresh unloaded catalog produces no Almanac-initiated pattern request and disables Apply until the native Patterns tab is loaded. This is one self-contained source, not broad pattern or media/hook-transform compatibility.

Specimens are intentionally in theme context, not CSS-isolated. The catalog frames previews at its own available width: the CTA proof measured 860px versus the ordinary insertion's 1280px at desktop, and 343px versus 375px at mobile. Preserved styling is not a promise of identical wrapping, full-bleed geometry or pixel equivalence. Wide/non-wrapping examples can scroll within their preview. Editor examples are not always usable frontend examples: core's accordion example lacks panels, which is why this plugin supplies a complete fallback. Newly installed blocks do not silently join an already-published snapshot. No automatic background reconciliation, per-specimen editing, screenshot testing or Pro licensing exists yet.

Plugin code is GPL-2.0-or-later. The bundled Allo font is licensed separately under the SIL Open Font License 1.1; its copyright notices and license are included in `assets/fonts/OFL.txt`. Local planning/research belongs in the ignored `.ai/` directory and is not part of the distributable plugin.
