<?php
/**
 * Run inside the real local WordPress: wp eval-file tests/integration.php.
 *
 * @package BlockAlmanac
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit( 1 );
}
$almanac_plugin_file = dirname( __DIR__ ) . '/block-almanac.php';
if ( file_exists( $almanac_plugin_file ) ) {
	require_once $almanac_plugin_file;
}
$assertions = 0;
$check      = static function ( $condition, $message ) use ( &$assertions ) {
	if ( ! $condition ) {
		throw new RuntimeException( $message ); // phpcs:ignore WordPress.Security.EscapeOutput.ExceptionNotEscaped -- CLI assertion, not browser output.
	}
	++$assertions;
	echo "PASS: {$message}\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- CLI assertion, not browser output.
};
$check( function_exists( 'BlockAlmanac\\render_catalog' ), 'Native catalog renderer exists' );
$editor_script = wp_scripts()->registered['block-almanac-editor'] ?? null;
$check( $editor_script && 'block-almanac' === $editor_script->textdomain && in_array( 'wp-i18n', $editor_script->deps, true ), 'Editor script registers its translation domain and WordPress i18n dependency' );
$render_catalog = static function ( $attributes ) {
	// Use WordPress's real callback context, including block supports on older core.
	return render_block(
		array(
			'blockName'    => 'block-almanac/catalog',
			'attrs'        => $attributes,
			'innerBlocks'  => array(),
			'innerHTML'    => '',
			'innerContent' => array(),
		)
	);
};

$markup = '<!-- wp:paragraph --><p>Almanac integration specimen</p><!-- /wp:paragraph -->';
$html   = $render_catalog(
	array(
		'specimens'  => array(
			array(
				'id'      => 'core/paragraph:default',
				'name'    => 'core/paragraph',
				'title'   => 'Paragraph',
				'content' => $markup,
			),
		),
		'showTokens' => false,
	)
);
$check( str_contains( $html, 'Almanac integration specimen' ), 'Serialized paragraph renders through WordPress' );
$check( ! str_contains( $html, 'wp-block-editor' ), 'Public rendering needs no editor UI' );

// Navigation derives only from admitted output; exercise identity and omission together.
$navigation_specimens  = array(
	array(
		'id'      => 'paragraph:a/b',
		'name'    => 'core/paragraph',
		'title'   => 'First paragraph',
		'content' => $markup,
	),
	array(
		'id'      => 'paragraph:a-b',
		'name'    => 'core/paragraph',
		'title'   => 'Second paragraph',
		'content' => $markup,
	),
	array(
		'id'      => 'rejected',
		'name'    => 'missing/navigation-probe',
		'title'   => 'Rejected navigation probe',
		'content' => '<!-- wp:missing/navigation-probe /-->',
	),
);
$navigation_attributes = array(
	'showTokens' => true,
	'specimens'  => $navigation_specimens,
);
$navigation_html       = $render_catalog( $navigation_attributes );
preg_match( '/<nav class="ba-navigation".*?<\/nav>/s', $navigation_html, $navigation_match );
preg_match_all( '/href="#([^"]+)"/', $navigation_match[0] ?? '', $navigation_links );
$navigation_targets_valid = ! empty( $navigation_links[1] );
foreach ( $navigation_links[1] as $target ) {
	$navigation_targets_valid = $navigation_targets_valid && 1 === substr_count( $navigation_html, 'id="' . $target . '"' );
}
$check( $navigation_targets_valid, 'Each token and block navigation link has exactly one rendered target' );
$check( ! str_contains( $navigation_html, 'Rejected navigation probe' ) && ! str_contains( $navigation_html, 'missing/navigation-probe' ), 'Rejected specimens do not leak names or dead navigation entries' );
$check( str_contains( $navigation_html, '2 of 3 saved examples available' ) && str_contains( $navigation_html, '1 block type' ), 'Navigation counts admitted examples separately from saved records and unique block types' );
$combined_catalogs = $navigation_html . $render_catalog( $navigation_attributes );
preg_match_all( '/\bid="([^"]+)"/', $combined_catalogs, $catalog_ids );
$check( count( $catalog_ids[1] ) === count( array_unique( $catalog_ids[1] ) ), 'Multiple catalogs and slug-like identities retain unique IDs' );
$reordered = $render_catalog(
	array(
		'showTokens' => false,
		'specimens'  => array_reverse( $navigation_specimens ),
	)
);
preg_match_all( '/<section class="ba-specimen" id="([^"]+)"/', $navigation_html, $first_ids );
preg_match_all( '/<section class="ba-specimen" id="([^"]+)"/', $reordered, $reordered_ids );
$normalize_ids = static function ( $ids ) {
	$ids = preg_replace( '/^ba-catalog-\d+-/', '', $ids );
	sort( $ids );
	return $ids;
};
$check( $normalize_ids( $first_ids[1] ) === $normalize_ids( $reordered_ids[1] ), 'Specimen anchor identities survive ordering changes within a catalog' );
$duplicates = $render_catalog(
	array(
		'showTokens' => false,
		'specimens'  => array( $navigation_specimens[0], $navigation_specimens[0] ),
	)
);
preg_match_all( '/\bid="([^"]+)"/', $duplicates, $duplicate_ids );
$check( count( $duplicate_ids[1] ) === count( array_unique( $duplicate_ids[1] ) ), 'Duplicate saved specimen identities do not create duplicate IDs' );
$empty_navigation = $render_catalog(
	array(
		'showTokens' => false,
		'specimens'  => array( $navigation_specimens[2] ),
	)
);
$check( ! str_contains( $empty_navigation, 'ba-navigation' ) && ! str_contains( $empty_navigation, '>Blocks</h2>' ), 'Empty or wholly rejected catalogs have no misleading navigation sections' );

$check( ! str_contains( $navigation_html, 'data-ba-category' ), 'Existing catalogs do not opt into category controls or wrappers' );
$explicit_off       = $render_catalog( array_merge( $navigation_attributes, array( 'enableCategoryFilters' => false ) ) );
$normalize_prefix   = static fn( $value ) => preg_replace( '/ba-catalog-\d+/', 'ba-catalog-ID', $value );
$check( $normalize_prefix( $explicit_off ) === $normalize_prefix( $navigation_html ), 'An explicitly disabled category setting matches the existing catalog output' );
$enabled_categories = $render_catalog( array_merge( $navigation_attributes, array( 'enableCategoryFilters' => true ) ) );
$check( str_contains( $enabled_categories, 'aria-label="Filter showcase categories" hidden' ) && 2 === substr_count( $enabled_categories, 'class="ba-category"' ), 'Opted-in category controls start hidden while all admitted sections remain in server output' );
$check( str_contains( $enabled_categories, 'data-ba-category-filter="tokens"' ) && str_contains( $enabled_categories, 'data-ba-category-filter="blocks"' ) && ! str_contains( $enabled_categories, 'data-ba-category-filter="patterns"' ), 'Category choices include only rendered content, never an empty Patterns category' );
$single_category = $render_catalog(
	array(
		'enableCategoryFilters' => true,
		'showTokens'            => false,
		'specimens'             => $navigation_specimens,
	)
);
$check( ! str_contains( $single_category, 'data-ba-category' ), 'One-category catalogs omit redundant filter controls even when opted in' );
$check( str_contains( $single_category, '2 of 3 saved examples available' ), 'Category controls do not change the admitted example total' );

$render = static function ( $content ) use ( $render_catalog ) {
	return $render_catalog(
		array(
			'specimens'  => array(
				array(
					'name'    => 'core/paragraph',
					'content' => $content,
				),
			),
			'showTokens' => false,
		)
	);
};
$check( ! str_contains( $render( '<!-- wp:html --><script>unsafeProbe()</script><!-- /wp:html -->' ), 'unsafeProbe' ), 'Unsafe blocks are never rendered' );
$check( ! str_contains( $render( '<!-- wp:paragraph --><p onclick="unsafeProbe()">Safe<script>unsafeProbe()</script></p><!-- /wp:paragraph -->' ), '<script' ), 'Static markup is sanitized even when stored in JSON attributes' );
$check( ! str_contains( $render( '<!-- wp:paragraph --><p onclick="unsafeProbe()">Safe</p><!-- /wp:paragraph -->' ), 'onclick' ), 'Event-handler attributes are removed' );
$check( ! str_contains( $render( '<!-- wp:group --><div class="wp-block-group"><!-- wp:missing/block /--><p>Should omit whole fixture</p></div><!-- /wp:group -->' ), 'Should omit whole fixture' ), 'A missing nested registration omits the entire fixture' );
$check( ! str_contains( $render( str_repeat( 'oversized', 10000 ) ), 'oversized' ), 'Oversized fixture payloads are refused' );
$check(
	is_string(
		$render_catalog(
			array(
				'specimens'  => 'malformed',
				'showTokens' => false,
			)
		)
	),
	'Malformed attributes fail safely'
);
$check( ! str_contains( $render( '<!-- wp:block-almanac/catalog /-->' ), 'ba-specimen' ), 'Recursive catalog blocks are refused' );
$calls = 0;
register_block_type(
	'almanac-test/unsafe',
	array(
		'render_callback' => static function () use ( &$calls ) {
			++$calls;
			return 'unsafe';
		},
	)
);
$render( '<!-- wp:almanac-test/unsafe /-->' );
$check( 0 === $calls, 'Unsupported dynamic callbacks are not executed' );
unregister_block_type( 'almanac-test/unsafe' );

// Calibrate the request-local oEmbed probe independently of Cover: older core
// versions have no embed-video renderer. Never contact a real provider.
$oembed_calls = 0;
$oembed_probe = static function () use ( &$oembed_calls ) {
	++$oembed_calls;
	return '<iframe src="https://www.youtube.com/embed/almanac-probe"></iframe>';
};
add_filter( 'pre_oembed_result', $oembed_probe );
try {
	$embed_cover = '<!-- wp:cover {"backgroundType":"embed-video","url":"https://www.youtube.com/watch?v=almanac-probe"} --><div class="wp-block-cover"><figure class="wp-block-embed">Cover probe</figure></div><!-- /wp:cover -->';
	wp_oembed_get( 'https://www.youtube.com/watch?v=almanac-probe' );
	$check( 1 === $oembed_calls, 'Control: request-local oEmbed probe intercepts WordPress requests' );
	$oembed_calls   = 0;
	$rejected_cover = $render( $embed_cover );
	$check( 0 === $oembed_calls, 'Embedded-video Cover is rejected before oEmbed callbacks' );
	$check( ! str_contains( $rejected_cover, 'ba-specimen' ), 'Non-inert Cover omits the entire fixture' );
	$render_calls = 0;
	$render_probe = static function ( $pre_render, $parsed_block ) use ( &$render_calls ) {
		// Count specimen callbacks, not the outer catalog callback under test.
		if ( 'block-almanac/catalog' !== $parsed_block['blockName'] ) {
			++$render_calls;
		}
		return $pre_render;
	};
	add_filter( 'pre_render_block', $render_probe, 10, 2 );
	try {
		foreach ( array(
			array( 'backgroundType' => 'video' ),
			array( 'backgroundType' => 'embed-video' ),
			array( 'backgroundType' => 'unknown' ),
			array( 'backgroundType' => null ),
			array( 'useFeaturedImage' => true ),
			array(
				'backgroundType'   => 'image',
				'useFeaturedImage' => true,
			),
		) as $cover_attrs ) {
			$render_calls = 0;
			$unsafe_cover = '<!-- wp:cover ' . wp_json_encode( $cover_attrs ) . ' --><div class="wp-block-cover">Cover probe</div><!-- /wp:cover -->';
			$fixture      = '<!-- wp:group --><div class="wp-block-group">' . $markup . $unsafe_cover . '</div><!-- /wp:group -->';
			$rejected     = $render( $fixture );
			$check( 0 === $render_calls && ! str_contains( $rejected, 'ba-specimen' ), 'Nested non-inert Cover rejects the entire fixture before sibling callbacks: ' . wp_json_encode( $cover_attrs ) );
		}
	} finally {
		remove_filter( 'pre_render_block', $render_probe );
	}
	foreach ( array(
		array(),
		array(
			'backgroundType'   => 'image',
			'useFeaturedImage' => false,
		),
	) as $cover_attrs ) {
		$safe_cover = '<!-- wp:cover ' . wp_json_encode( (object) $cover_attrs ) . ' --><div class="wp-block-cover">Inert Cover probe</div><!-- /wp:cover -->';
		$check( str_contains( $render( $safe_cover ), 'Inert Cover probe' ) && 0 === $oembed_calls, 'Inert image Cover remains renderable: ' . wp_json_encode( (object) $cover_attrs ) );
	}
} finally {
	remove_filter( 'pre_oembed_result', $oembed_probe );
}

$check( function_exists( 'BlockAlmanac\\token_groups' ), 'Token normalization exists' );
$groups = \BlockAlmanac\token_groups(
	array(
		'color' => array(
			'defaultPalette' => false,
			'palette'        => array(
				'default' => array(
					array(
						'slug'  => 'red',
						'name'  => 'Default red',
						'color' => '#f00',
					),
				),
				'theme'   => array(
					array(
						'slug'  => 'brand',
						'name'  => 'Brand',
						'color' => '#123456',
					),
				),
			),
		),
	)
);
$check( 1 === count( $groups['color'] ) && 'brand' === $groups['color'][0]['slug'], 'Disabled core defaults are not presented as theme tokens' );
$with_tokens = $render_catalog(
	array(
		'specimens'  => array(),
		'showTokens' => true,
	)
);
$check( str_contains( $with_tokens, 'ba-foundations' ), 'Live token specimens render without a block snapshot' );
$aligned = do_blocks( '<!-- wp:block-almanac/catalog {"align":"wide","showTokens":false} /-->' );
$check( str_contains( $aligned, 'alignwide' ), 'Catalog honors native block alignment support' );

$deep = $markup;
for ( $i = 0; $i < 12; ++$i ) {
	$deep = '<!-- wp:group --><div class="wp-block-group">' . $deep . '</div><!-- /wp:group -->';
}
$check( str_contains( $render( $deep ), 'Almanac integration specimen' ), 'A leaf at depth 12 matches the editor fixture limit' );
$check( ! str_contains( $render( '<!-- wp:group --><div class="wp-block-group">' . $deep . '</div><!-- /wp:group -->' ), 'ba-specimen' ), 'A leaf beyond depth 12 is rejected' );
$check( str_contains( $render( str_repeat( $markup, 64 ) ), 'Almanac integration specimen' ), 'One shared fixture budget accepts 64 top-level nodes' );
$check( ! str_contains( $render( str_repeat( $markup, 65 ) ), 'ba-specimen' ), 'One shared fixture budget rejects 65 top-level nodes' );
$serialized_paragraphs = implode( "\n\n", array_fill( 0, 64, $markup ) );
$check( str_contains( $render( $serialized_paragraphs ), 'Almanac integration specimen' ), 'Serializer whitespace does not consume the 64-block budget' );
$check( ! str_contains( $render( $serialized_paragraphs . "\n\n" . $markup ), 'ba-specimen' ), 'Serializer-separated 65-block fixtures remain rejected' );
// One request-local provider exercises the admission boundary, not a second fixture library.
$provider_calls = 0;
$provider_name  = 'almanac-test/provider';
register_block_type(
	$provider_name,
	array(
		'attributes'      => array(
			'message' => array(
				'type' => 'string',
				'enum' => array( 'Approved provider' ),
			),
		),
		'render_callback' => static function ( $attrs ) use ( &$provider_calls ) {
			++$provider_calls;
			return '<p>' . esc_html( $attrs['message'] ) . '</p>';
		},
	)
);
$provider_content = '<!-- wp:almanac-test/provider {"message":"Approved provider"} /-->';
$provider_filter  = static function ( $providers ) use ( $provider_name ) {
	$providers[ $provider_name ] = array(
		'type'                => 'native',
		'attributes'          => array( 'message' => 'Approved provider' ),
		'innerBlocks'         => array( array( 'core/paragraph', array( 'content' => 'Nested sample' ) ) ),
		'validate_attributes' => static fn( $attrs ) => 'Approved provider' === ( $attrs['message'] ?? null ),
	);
	return $providers;
};
$deny_provider    = static fn( $enabled, $name ) => 'almanac-test/provider' === $name ? false : $enabled;
try {
	$render( $provider_content );
	$check( 0 === $provider_calls, 'Registered custom blocks require explicit provider approval' );
	add_filter( 'block_almanac_specimen_providers', $provider_filter );
	$check( str_contains( $render( $provider_content ), 'Approved provider' ) && 1 === $provider_calls, 'Approved native provider renders through WordPress' );
	$provider_calls = 0;
	$render( str_replace( 'Approved provider', 'Invalid provider', $provider_content ) );
	$check( 0 === $provider_calls, 'Invalid provider attributes fail before callbacks' );
	add_filter( 'block_almanac_block_enabled', $deny_provider, 10, 2 );
	$check( ! str_contains( $render( '<!-- wp:group --><div class="wp-block-group">' . $markup . $provider_content . '</div><!-- /wp:group -->' ), 'ba-specimen' ) && 0 === $provider_calls, 'Developer exclusions reject an entire nested fixture before rendering' );
	$settings = \BlockAlmanac\provider_editor_settings( array(), new WP_Block_Editor_Context() );
	$check( in_array( $provider_name, $settings['blockAlmanac']['disabled'], true ), 'Developer exclusions are exposed to the editor policy' );
	$descriptor = (array) $settings['blockAlmanac']['providers'];
	$check( array( array( 'core/paragraph', array( 'content' => 'Nested sample' ) ) ) === $descriptor[ $provider_name ]['innerBlocks'] && ! isset( $descriptor[ $provider_name ]['validate_attributes'] ), 'Child templates enter the editor as data without provider callbacks' );
	remove_filter( 'block_almanac_block_enabled', $deny_provider, 10 );
	$invalid_template = static function ( $providers ) use ( $provider_name ) {
		unset( $providers[ $provider_name ]['attributes'] );
		return $providers;
	};
	add_filter( 'block_almanac_specimen_providers', $invalid_template, 11 );
	$check( ! isset( \BlockAlmanac\specimen_providers( array() )[ $provider_name ] ), 'Child templates require an explicit root sample' );
	remove_filter( 'block_almanac_specimen_providers', $invalid_template, 11 );
	$oversized_template = static function ( $providers ) use ( $provider_name ) {
		$providers[ $provider_name ]['innerBlocks'][0][1]['content'] = str_repeat( 'x', 30001 );
		return $providers;
	};
	add_filter( 'block_almanac_specimen_providers', $oversized_template, 11 );
	$settings = \BlockAlmanac\provider_editor_settings( array(), new WP_Block_Editor_Context() );
	$check( in_array( $provider_name, $settings['blockAlmanac']['unavailable'], true ) && ! isset( ( (array) $settings['blockAlmanac']['providers'] )[ $provider_name ] ), 'The descriptor byte bound includes child templates' );
	remove_filter( 'block_almanac_specimen_providers', $oversized_template, 11 );
	remove_filter( 'block_almanac_specimen_providers', $provider_filter );
	$render( $provider_content );
	$check( 0 === $provider_calls, 'Provider withdrawal rejects saved specimens without executing callbacks' );
} finally {
	remove_filter( 'block_almanac_block_enabled', $deny_provider, 10 );
	remove_filter( 'block_almanac_specimen_providers', $provider_filter );
	unregister_block_type( $provider_name );
}
// Exercise installed ACF generations when available, without depending on fixture names or changing registrations.
if ( function_exists( 'acf_get_block_types' ) ) {
	$checked_versions = array();
	foreach ( acf_get_block_types() as $acf_name => $acf_definition ) {
		$acf_version = (int) ( $acf_definition['acf_block_version'] ?? 0 );
		if ( isset( $checked_versions[ $acf_version ] ) || ! empty( $acf_definition['use_post_meta'] ) || ! WP_Block_Type_Registry::get_instance()->is_registered( $acf_name ) ) {
			continue;
		}
		$check( ( 3 === $acf_version ) === \BlockAlmanac\provider_available( $acf_name, array( 'type' => 'acf' ), array( 'phase' => 'render' ) ), 'ACF block version ' . $acf_version . ' follows the v3-only adapter policy' );
		$checked_versions[ $acf_version ] = true;
	}
}
$pattern_name   = 'almanac-test/pattern';
$pattern_markup = '<!-- wp:paragraph {"style":{"color":{"text":"#123456"}}} --><p style="color:#123456">Pattern snapshot</p><!-- /wp:paragraph -->';
register_block_pattern(
	$pattern_name,
	array(
		'title'   => 'Pattern test',
		'content' => $pattern_markup,
	)
);
register_block_pattern(
	'almanac-test/hidden',
	array(
		'title'    => 'Hidden test',
		'content'  => $markup,
		'inserter' => false,
	)
);
register_block_pattern(
	'almanac-test/template',
	array(
		'title'         => 'Template test',
		'content'       => $markup,
		'templateTypes' => array( 'single' ),
	)
);
register_block_pattern(
	'almanac-test/post-type',
	array(
		'title'     => 'Post-type test',
		'content'   => $markup,
		'postTypes' => array(),
	)
);
$pattern_filter     = static fn() => array( $pattern_name, 'almanac-test/hidden', 'almanac-test/template', 'almanac-test/post-type' );
add_filter( 'block_almanac_patterns', $pattern_filter );
$pattern_attributes = array(
	'showTokens' => false,
	'specimens'  => array(
		array(
			'content' => $pattern_markup,
			'source'  => array(
				'kind' => 'pattern',
				'name' => $pattern_name,
			),
		),
	),
);
try {
	$settings = \BlockAlmanac\pattern_editor_settings( array(), new WP_Block_Editor_Context() );
	$rows     = $settings['blockAlmanac']['patterns'];
	$check( $pattern_markup === $rows[0]['content'] && 'candidate' === $rows[0]['status'], 'Explicit registered patterns transport their authored content unchanged' );
	$check( 'pattern-hidden' === $rows[1]['status'] && 'pattern-needs-context' === $rows[2]['status'] && 'pattern-disallowed' === $rows[3]['status'], 'Hidden, template-constrained and empty post-type pattern policies have explicit exclusions' );
	$html = $render_catalog( $pattern_attributes );
	$check( str_contains( $html, 'Pattern snapshot' ) && str_contains( $html, '#123456' ), 'Pattern snapshots preserve authored styling through the native renderer' );
	$check( str_contains( $html, '>Patterns</h2>' ) && ! str_contains( $html, '>Blocks</h2>' ), 'Admitted patterns have a distinct navigable section without an empty Blocks section' );
	$pattern_category_html = $render_catalog(
		array_merge(
			$pattern_attributes,
			array(
				'showTokens'            => true,
				'enableCategoryFilters' => true,
			)
		)
	);
	$check( str_contains( $pattern_category_html, 'data-ba-category-filter="patterns"' ) && ! str_contains( $pattern_category_html, 'data-ba-category-filter="blocks"' ), 'Opted-in patterns participate in category views without inventing a Blocks category' );
	$check( str_contains( $pattern_category_html, '1 example' ) && str_contains( $pattern_category_html, '1 pattern' ) && ! str_contains( $pattern_category_html, 'block type' ), 'Pattern examples count once without counting their child blocks or token swatches' );
	unregister_block_pattern( $pattern_name );
	register_block_pattern(
		$pattern_name,
		array(
			'title'   => 'Pattern test',
			'content' => str_replace( 'Pattern snapshot', 'Updated source', $pattern_markup ),
		)
	);
	$settings = \BlockAlmanac\pattern_editor_settings( array(), new WP_Block_Editor_Context() );
	$check( str_contains( $settings['blockAlmanac']['patterns'][0]['content'], 'Updated source' ) && str_contains( $render_catalog( $pattern_attributes ), 'Pattern snapshot' ), 'Updated pattern sources do not silently replace reviewed saved snapshots' );
	remove_filter( 'block_almanac_patterns', $pattern_filter );
	$withdrawn_pattern = $render_catalog( $pattern_attributes );
	$check( ! str_contains( $withdrawn_pattern, 'ba-specimen' ) && ! str_contains( $withdrawn_pattern, 'ba-navigation' ), 'Withdrawing pattern opt-in omits the saved pattern and its navigation' );
	add_filter( 'block_almanac_patterns', $pattern_filter );
	unregister_block_pattern( $pattern_name );
	$check( ! str_contains( $render_catalog( $pattern_attributes ), 'ba-specimen' ), 'Unregistering an opted-in source omits its saved pattern' );
	$remaining                                = 64;
	$tree                                     = parse_blocks( $pattern_markup );
	$tree[0]['attrs']['metadata']['bindings'] = array( 'content' => array( 'source' => 'core/post-meta' ) );
	$check(
		false === \BlockAlmanac\sanitize_tree(
			$tree,
			$remaining,
			0,
			array(
				'context'     => array( 'phase' => 'render' ),
				'providers'   => array(),
				'composition' => true,
			)
		),
		'Compositions reject bindings instead of silently stripping live dependencies'
	);
} finally {
	remove_filter( 'block_almanac_patterns', $pattern_filter );
	foreach ( array( $pattern_name, 'almanac-test/hidden', 'almanac-test/template', 'almanac-test/post-type' ) as $name ) {
		if ( WP_Block_Patterns_Registry::get_instance()->is_registered( $name ) ) {
			unregister_block_pattern( $name );
		}
	}
}
echo "Passed {$assertions} integration assertions.\n"; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- CLI summary, not browser output.
