# Block Almanac

A living front-end reference for your WordPress theme's blocks and design tokens, with reviewed showcase updates.

Block Almanac brings supported block examples, registered styles and live theme tokens together on an ordinary WordPress page. Use it to inspect a theme, check styling changes or share a reference with a team.

**Version:** 1.0.1. **Requires:** WordPress 6.8+ and PHP 8.1+.

## Install

**[Download Block Almanac 1.0.1](https://github.com/colorful-tones/Block-Almanac/releases/download/1.0.1/block-almanac-1.0.1.zip)** · [All releases](https://github.com/colorful-tones/Block-Almanac/releases)

Use the packaged `block-almanac-1.0.1.zip`, not GitHub's automatic **Source code** archives.

Upload a complete plugin ZIP through **Plugins → Add New Plugin → Upload Plugin**, then activate it. A source checkout needs a build first; see [development and packaging](docs/developer-guide.md#development).

You do not need ACF, Node or Composer to use the packaged plugin. ACF and custom-block integrations are optional.

## Create your first reference

![Block Almanac: supported blocks and live design tokens, with Generate, Review, Apply and a separate page Save.](docs/images/getting-started.png)

1. Create a page and insert the **Block Almanac** block.
2. Start with the defaults. The block's **Examples** settings control generation; **Display** controls live tokens and optional category filters.
3. Choose **Generate showcase** and inspect the proposed examples and coverage.
4. Choose **Apply showcase** to put the proposal in the editor, or **Cancel** to leave it unchanged.
5. Choose the page visibility, save it and view the frontend reference. Use private visibility if it should not be public.

**Apply does not save or publish the page.** WordPress's normal page controls remain responsible for that.

After changing generation options, block availability, styles or variations, choose **Refresh showcase**, review the changes, apply them and save again. Saving changed generation options alone does not replace existing examples. Theme styling and live tokens follow the site's current settings.

## What you can inspect

- Supported core blocks, including registered block styles and supported inserter variations.
- Live theme colors, gradients, font families and sizes, spacing and shadows.
- Added, removed and changed examples before accepting an update.
- A searchable **View coverage** report explaining unsupported blocks and exclusions.
- A frontend index and optional **All / Tokens / Blocks / Patterns** category filters.

The reference uses native WordPress rendering and the active theme's styling. Its example layout has the width available in the containing page; it does not promise pixel-identical wrapping in every theme template.

## Coverage and safety

Block Almanac does not preview every block. It uses a bounded core subset and explicitly approved developer providers, rather than executing arbitrary queries, forms, embeds or third-party callbacks. It respects editor block policy during generation and validates saved specimens before rendering.

Custom blocks and registered patterns require explicit site-owned integration. ACF support is limited to approved inline-data ACF Blocks v3 specimens; ACF is not a dependency.

This is a reference tool, not an accessibility certification or a visual-regression testing service.

## FAQ

**Does it support every block?**
No. It renders a bounded set of core blocks and reports everything else in **View coverage**. Forms, queries, embeds, synced blocks and arbitrary HTML are not executed. See [scope and limitations](docs/user-guide.md#scope-and-limitations).

**Why is my custom block missing?**
Registration is not approval. A custom block appears only after trusted PHP approves it through the `block_almanac_specimen_providers` filter with a `validate_attributes` callback. If it is approved but still absent, check the coverage report: `needs-fixture` means there is no usable sample (add `attributes` or a JavaScript `example`), and a rejected descendant rejects the whole specimen. See [developer providers](docs/developer-guide.md#developer-providers-and-block-governance).

**How do I add a custom block?**
Add a provider from your own plugin or MU-plugin, keyed by the exact block name:

```php
add_filter( 'block_almanac_specimen_providers', static function ( $providers ) {
	$providers['my-plugin/badge'] = array(
		'type'                => 'native',
		'attributes'          => array( 'label' => 'Design system specimen' ),
		'validate_attributes' => static fn( $attributes ) => is_string( $attributes['label'] ?? null ),
	);
	return $providers;
} );
```

The validator must return exactly `true`. Approval is a trust decision, not a sandbox, so audit what the block's callback can read.

**Can I exclude a block everywhere?**
Yes. Return `false` from `block_almanac_block_enabled( $enabled, $block_name, $context )`. It applies to core and custom blocks, including descendants and already-saved specimens. The context's `phase` is `editor` or `render`.

**Does it work with ACF?**
Optionally, and only for inline-data **ACF Blocks v3** (`type => 'acf'`). ACF v2 blocks and `usePostMeta` are not supported, and ACF is never required.

**How do I include patterns?**
Opt in exact registered pattern names with the `block_almanac_patterns` filter (up to twenty, unsynced only). Theme patterns are not included automatically. If coverage reports `pattern-catalog-unavailable`, open the editor's Patterns tab and refresh. See [opted-in patterns](docs/developer-guide.md#opted-in-registered-patterns).

**Will it match my theme?**
Examples use native WordPress rendering and the active theme's styles, with no CSS isolation. Wrapping depends on the width of the containing page and template, so it is not pixel-identical in every theme.

**Will a plugin, theme or block update change my saved page?**
No. Nothing refreshes or publishes on its own. Choose **Refresh showcase**, review the diff, **Apply**, then save or update the page. Live tokens follow the site's current settings without a refresh.

**Is it safe on a public page?**
The saved examples are validated and sanitized before rendering and fail closed when a block is unregistered, unapproved or excluded. Editor availability is authoring policy, not per-viewer authorization, so use private visibility for anything you would not publish.

**What happens if I deactivate it?**
The saved catalog data stays in the page, but the reference does not render until you reactivate the plugin.

**Can I clone the repository and activate it?**
Not directly. A source checkout needs `pnpm build` first, and generated files are not hand-edited. Use the packaged ZIP, or see [development and packaging](docs/developer-guide.md#development).

## Documentation

- [User guide](docs/user-guide.md): refresh and coverage, frontend navigation, visibility and limitations.
- [Developer guide](docs/developer-guide.md): custom providers, ACF boundaries, block governance, opted-in patterns, development and packaging.
- Runtime JavaScript is generated from strict TypeScript sources; the developer guide covers type checking and reproducible WordPress-script builds. Packaged installations need no Node tooling.
- [Manual verification checklist](tests/README.md): focused checks for contributors (repository only).
- [Release ceremony](docs/releasing.md): candidate CI, explicit approval gates and future WordPress.org publication (repository only).
- [Contributing](CONTRIBUTING.md): reporting issues, suggesting improvements and sending pull requests (repository only).
- [Changelog and directory readme](readme.txt).

Recorded smoke testing covers WordPress 7.2, 7.1.5, 7.0.9 and 6.9.12 on PHP 8.4, plus an earlier check at the 6.8 / PHP 8.1.34 floor. This is bounded evidence, not a complete theme/plugin/browser compatibility matrix. See the [compatibility notes](docs/user-guide.md#compatibility).

## Feedback and support

For the current community test, report problems through [GitHub issues](https://github.com/colorful-tones/Block-Almanac/issues) or to the person who supplied the ZIP. Include your WordPress/PHP versions, theme, steps to reproduce and what you expected. Keep private data out of screenshots and reports.

Once the plugin is listed on WordPress.org, its plugin support forum will be the public support destination. This repository is not evidence of directory approval, and there is no listing claimed here yet.

## License

Plugin code: [GPL-2.0-or-later](LICENSE). The bundled Allo font uses the [SIL Open Font License 1.1](assets/fonts/OFL.txt).
