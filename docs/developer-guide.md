# Developer guide

[Back to the overview](../README.md) · [User guide](user-guide.md)

This guide documents the current provider, policy and pattern contracts. These are explicit integrations, not automatic support for every registered block.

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

Run `pnpm package` from a prepared checkout to type-check and build all runtime scripts and create `block-almanac.zip`. Preserve any existing archive first: this command overwrites that filename. Upload it through **Plugins → Add Plugin → Upload Plugin**, or use `wp plugin install /absolute/path/block-almanac.zip --activate`.

Packaging uses the existing WordPress scripts tool and the explicit `package.json` file allowlist. The ZIP has one `block-almanac/` root and includes runtime PHP/assets, readable TypeScript source, editor build, `package.json`, `tsconfig.json`, `webpack.config.js`, documentation and GPL license text. It excludes local `.ai/` notes, Git data, dependencies, the pnpm lockfile (kept in the repository only), tests, agent instructions and lint/test configuration. The generated ZIP is Git-ignored; Node/pnpm/Composer are not required on the destination site.

Version metadata is 1.0.1; recent changes are recorded in `readme.txt` and the full history in the repository's `CHANGELOG.md`. A GitHub release does not publish to WordPress.org. The ZIP does not contain Noma/ACF test bridges, fixtures or licensed plugins. A clean install therefore demonstrates the core-block/token workflow; custom providers and patterns require explicit site-owned integration.

All handwritten runtime JavaScript uses TypeScript/TSX. Use Node 24 LTS and the pinned pnpm 9.15.0 package manager. The lockfile records the development toolchain; WordPress supplies runtime React and editor packages (they are externalized, not bundled). `webpack.config.js` extends the installed `@wordpress/scripts` pipeline, retaining editor dependency extraction, Babel's TypeScript support and CSS/font handling. It also generates the existing `assets/discovery.js`, `assets/generator.js` and `assets/navigation.js` URLs from `src/runtime/`; do not edit those generated files. PHP and frontend CSS are unchanged.

`pnpm typecheck` uses strict `tsc --noEmit` for every runtime source, including the adapters. `tsconfig.json` skips checking third-party declaration internals, not plugin source. Shared snapshot, provider, pattern and policy types live in `src/types.ts`; `src/globals.d.ts` describes the existing `BlockAlmanacDiscovery`, `BlockAlmanacEditor`, `BlockAlmanacConfig` and WordPress store bridges without adding runtime dependencies. Small, documented WordPress signature mismatches stay at their call sites or in `src/wordpress-compat.ts`. Discovery remains dependency-free and usable through standalone Node `require()` as well as its browser global.

```sh
pnpm install --frozen-lockfile
composer install
pnpm typecheck
pnpm build
pnpm test
pnpm check
pnpm lint
wp eval-file tests/integration.php
```

### Linting and formatting

- `pnpm lint` runs strict type checking and all three language checks without changing files.
- `pnpm lint:js` uses the installed WordPress recommended ESLint/formatting configuration, including its TypeScript parser and rules, across handwritten TypeScript/TSX, tests and tooling configuration. Generated `assets/*.js` and `build/` are excluded; their typed sources are checked instead. `eslint.config.cjs` also prohibits explicit `any` and TypeScript suppression comments in runtime source. Warnings fail the check.
- `pnpm lint:css` uses WordPress Stylelint rules for both `src/` and `assets/`.
- `pnpm lint:php` runs PHP syntax checks for the current PHP entry points, then PHP_CodeSniffer with the full **WordPress** standard (Core, Docs and Extra), plus closing-brace formatting. `phpcs.xml.dist` covers handwritten PHP recursively and excludes generated assets, dependencies and private planning. Production security checks stay enabled; three documented CLI-only output/exception lines in the integration test have narrow exceptions.
- To fix formatting: `pnpm lint:js --fix` (ESLint fixes), `pnpm format:js` (WordPress formatting), `pnpm format:css` (Stylelint fixes), and `pnpm format:php` (PHPCBF). Review the diff, then rerun `pnpm lint` and tests. PHPCBF conventionally exits **1 when it successfully changes files**; 0 means no fixes were needed, while 2/3 indicate unresolved errors or failure. Do not hide those failures.

`.editorconfig` supplies shared whitespace defaults. Composer installs only development tools; commit `composer.json` and `composer.lock`, never `vendor/`. No runtime Composer autoloader is required by the plugin. Do not deploy `vendor/` or `node_modules/`. Linting detects style and common mistakes, not all runtime, security or compatibility defects; keep the focused tests and real WordPress checks.

Use `pnpm start` to rebuild all scripts while editing; run `pnpm typecheck` separately for compiler diagnostics while watching. `pnpm build` always type-checks before generating deployable JavaScript. `src/index.ts` registers the block; `src/edit.tsx` coordinates in-block settings, toolbar and review/coverage dialogs. `src/catalog-summary.tsx` provides the shared native placeholder/summary; `src/coverage.tsx` provides searchable diagnostics. Review data is ephemeral and invalidated by generation-affecting option changes, including undo/external attribute updates; the presentation-only category-filter setting is excluded. Generation and Apply never save or publish the page.

Deploy the complete `build/` directory, including its generated `fonts/` assets, with the plugin's PHP, `block.json`, `includes/` and `assets/`. Do not deploy `node_modules/`. No Node runtime or package installation is needed on the WordPress host once built. PHP merges the generated editor dependency list with the existing generator handle to preserve its discovery/configuration loading order. Frontend styles remain in `assets/style.css`; editor-only CSS is loaded through `block.json` metadata.

`pnpm test` first builds the typed sources so discovery and navigation checks cannot silently exercise stale generated scripts, then runs focused discovery/diff/limit tests and editor behavior tests via the WordPress scripts Vitest runner. Component tests stub editor slots and missing browser measurement APIs, not WordPress UI components; they do not replace real-editor or frontend verification. Prefer risk-based tests over coverage targets or assertions about WordPress internals; small copy/styling changes can use focused manual verification.

Run the WP command from this plugin on a local WordPress installation (or use the local host's WP-CLI wrapper). Integration tests register and unregister one request-local test block; they do not create posts or modify saved settings.

Keep real-browser verification lightweight: `tests/editor-workflow.js` is an optional, read-only generation/serialization smoke check for an authenticated page editor (`runBlockAlmanacEditorChecks()`). It does not change page content, preferences or registrations. The short [manual checklist](../tests/README.md) (repository only) covers the remaining editor, frontend and publication checks without site-specific automation.

## Licensing

Plugin code is GPL-2.0-or-later. The bundled Allo font is licensed under the SIL Open Font License 1.1; its copyright notices and license are included in `assets/fonts/OFL.txt`.
