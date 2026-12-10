<?php
/**
 * Plugin Name: Block Almanac
 * Description: A managed front-end reference for your theme's blocks and design tokens.
 * Version: 1.0.1
 * Requires at least: 6.8
 * Requires PHP: 8.1
 * Author: colorful-tones
 * License: GPL-2.0-or-later
 * Text Domain: block-almanac
 *
 * @package BlockAlmanac
 */

namespace BlockAlmanac;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

require_once __DIR__ . '/includes/tokens.php';
require_once __DIR__ . '/includes/providers.php';
require_once __DIR__ . '/includes/patterns.php';
require_once __DIR__ . '/includes/navigation.php';

/**
 * Register the editor adapter, catalog navigation and native specimen assets.
 *
 * @return void
 */
function register_catalog() {
	$url = plugin_dir_url( __FILE__ );
	wp_register_script( 'block-almanac-discovery', $url . 'assets/discovery.js', array(), filemtime( __DIR__ . '/assets/discovery.js' ), true );
	wp_register_script( 'block-almanac-generator', $url . 'assets/generator.js', array( 'block-almanac-discovery', 'wp-blocks', 'wp-data', 'wp-block-editor', 'wp-editor', 'wp-preferences', 'wp-core-data' ), filemtime( __DIR__ . '/assets/generator.js' ), true );

	wp_add_inline_script(
		'block-almanac-generator',
		'window.BlockAlmanacConfig = ' . wp_json_encode(
			array(
				'safe'   => supported_blocks(),
				'sample' => $url . 'assets/sample.svg',
			)
		) . ';',
		'before'
	);
	$editor_asset = require __DIR__ . '/build/index.asset.php';
	wp_register_script( 'block-almanac-editor', $url . 'build/index.js', array_merge( array( 'block-almanac-generator' ), $editor_asset['dependencies'] ), $editor_asset['version'], true );
	wp_set_script_translations( 'block-almanac-editor', 'block-almanac' );
	wp_register_style( 'block-almanac-style', $url . 'assets/style.css', array(), filemtime( __DIR__ . '/assets/style.css' ) );
	wp_register_script( 'block-almanac-navigation', $url . 'assets/navigation.js', array(), filemtime( __DIR__ . '/assets/navigation.js' ), true );
	wp_register_style( 'block-almanac-editor-style', $url . 'build/index.css', array( 'wp-components' ), filemtime( __DIR__ . '/build/index.css' ) );
	wp_style_add_data( 'block-almanac-editor-style', 'rtl', 'replace' );
	register_block_type( __DIR__, array( 'render_callback' => __NAMESPACE__ . '\\render_catalog' ) );
}
add_action( 'init', __NAMESPACE__ . '\\register_catalog', 20 );

/**
 * Return explicit inert/core coverage. Unknown providers are not executed.
 *
 * @return string[] Supported core block names.
 */
function supported_blocks() {
	return array(
		'core/paragraph',
		'core/heading',
		'core/list',
		'core/list-item',
		'core/quote',
		'core/pullquote',
		'core/code',
		'core/preformatted',
		'core/verse',
		'core/table',
		'core/image',
		'core/gallery',
		'core/cover',
		'core/media-text',
		'core/buttons',
		'core/button',
		'core/columns',
		'core/column',
		'core/group',
		'core/separator',
		'core/spacer',
		'core/details',
		'core/accordion',
		'core/accordion-item',
		'core/accordion-heading',
		'core/accordion-panel',
	);
}

/**
 * Validate before any callbacks run; preserve required nested children.
 *
 * @param array      $blocks    Parsed blocks.
 * @param int        $remaining Shared remaining node budget, modified by reference.
 * @param int        $depth     Current nesting depth.
 * @param array|null $policy    Resolved context and trusted providers.
 * @param string[]   $ancestors Ancestor block names.
 * @return array|false Sanitized blocks, or false when the whole fixture is rejected.
 */
function sanitize_tree( $blocks, &$remaining, $depth = 0, $policy = null, $ancestors = array() ) {
	if ( $depth > 12 && ! empty( $blocks ) ) {
		return false;
	}
	if ( null === $policy ) {
		$context = policy_context( 'render' );
		$policy  = array(
			'context'   => $context,
			'providers' => specimen_providers( $context ),
		);
	}
	$clean = array();
	foreach ( $blocks as $block ) {
		$name = $block['blockName'];
		if ( ! $name && '' === trim( $block['innerHTML'] ) ) {
			continue;
		}
		if ( --$remaining < 0 ) {
			return false;
		}
		$core     = in_array( $name, supported_blocks(), true );
		$provider = $policy['providers'][ $name ] ?? null;
		if ( ! block_enabled( $name, $policy['context'] ) || ( ! $core && ( ! $provider || ! provider_available( $name, $provider, $policy['context'] ) ) ) ) {
			return false;
		}
		$type        = \WP_Block_Type_Registry::get_instance()->get_registered( $name );
		$composition = ! empty( $policy['composition'] );
		if ( $composition && ( isset( $block['attrs']['metadata']['bindings'] ) || array_key_exists( 'ref', $block['attrs'] ) || ! empty( $block['attrs']['anchor'] ) ) ) {
			return false;
		}
		if ( ( ! $core || $composition ) && ! empty( $type->parent ) && ! in_array( end( $ancestors ), $type->parent, true ) ) {
			return false;
		}
		if ( ( ! $core || $composition ) && ! empty( $type->ancestor ) && ! array_intersect( $type->ancestor, $ancestors ) ) {
			return false;
		}
		// Cover's renderer can fetch oEmbeds or site featured images. Only its
		// inert image mode is permitted, before any block callbacks execute.
		if ( 'core/cover' === $name && (
			( array_key_exists( 'backgroundType', $block['attrs'] ) && 'image' !== $block['attrs']['backgroundType'] ) ||
			( array_key_exists( 'useFeaturedImage', $block['attrs'] ) && false !== $block['attrs']['useFeaturedImage'] )
		) ) {
			return false;
		}
		$block['attrs'] = filter_block_kses_value( $block['attrs'], 'post' );
		// Bindings can pull real site data. Specimens are intentionally self-contained.
		unset( $block['attrs']['metadata'], $block['attrs']['ref'] );
		if ( ! $core && ! provider_attributes_valid( $name, $block['attrs'], $provider, $policy['context'] ) ) {
			return false;
		}
		$children = sanitize_tree( $block['innerBlocks'], $remaining, $depth + 1, $policy, array_merge( $ancestors, array( $name ) ) );
		if ( false === $children ) {
			return false;
		}
		$block['innerBlocks'] = $children;
		if ( isset( $block['attrs']['tagName'] ) && ! in_array( $block['attrs']['tagName'], array( 'div', 'section', 'article', 'aside', 'main', 'header', 'footer' ), true ) ) {
			unset( $block['attrs']['tagName'] );
		}
		$block['innerHTML']    = wp_kses_post( $block['innerHTML'] );
		$block['innerContent'] = array_map( static fn( $chunk ) => is_string( $chunk ) ? wp_kses_post( $chunk ) : null, $block['innerContent'] );
		$clean[]               = $block;
	}
	return $clean;
}

/**
 * Render the saved structural snapshot, not a live registry expansion.
 *
 * @param array $attributes Saved catalog attributes.
 * @return string Sanitized catalog markup.
 */
function render_catalog( $attributes ) {
	static $rendering = false;
	static $instance  = 0;
	if ( $rendering ) {
		return '';
	}
	$rendering = true;
	try {
		++$instance;
		$prefix   = 'ba-catalog-' . $instance;
		$sections = array();
		$groups   = array(
			'blocks'   => array(),
			'patterns' => array(),
		);
		$anchors  = array();
		$rendered = 0;
		$html     = '<div ' . get_block_wrapper_attributes(
			array(
				'class' => 'block-almanac',
				'id'    => $prefix,
			)
		) . '>';
		if ( ! empty( $attributes['showTokens'] ) ) {
			$tokens   = token_groups( wp_get_global_settings() );
			$children = array();
			$labels   = token_family_labels();
			foreach ( $tokens as $family => $presets ) {
				if ( $presets ) {
					$children[] = array(
						'id'    => catalog_anchor( $prefix, 'token-' . $family ),
						'label' => $labels[ $family ],
					);
				}
			}
			$children[] = array(
				'id'    => catalog_anchor( $prefix, 'token-custom' ),
				'label' => __( 'Layout and custom settings', 'block-almanac' ),
			);
			$sections[] = array(
				'id'          => catalog_anchor( $prefix, 'tokens' ),
				'category'    => 'tokens',
				'label'       => __( 'Design tokens', 'block-almanac' ),
				'child_label' => __( 'Token families', 'block-almanac' ),
				'children'    => $children,
				'html'        => render_tokens( $prefix, $tokens ),
			);
		}
		$specimens = $attributes['specimens'] ?? array();
		if ( ! is_array( $specimens ) ) {
			$specimens = array();
		}
		$budget   = 1000000;
		$context  = policy_context( 'render' );
		$policy   = array(
			'context'   => $context,
			'providers' => specimen_providers( $context ),
		);
		$patterns = selected_patterns( $context );
		foreach ( array_slice( $specimens, 0, 120 ) as $specimen ) {
			if ( ! is_array( $specimen ) || ! is_string( $specimen['content'] ?? null ) ) {
				continue;
			}
			$fixture_policy                = $policy;
			$fixture_policy['composition'] = array_key_exists( 'source', $specimen );
			if ( $fixture_policy['composition'] ) {
				$source = $specimen['source'];
				if ( ! is_array( $source ) || 'pattern' !== ( $source['kind'] ?? null ) || ! is_string( $source['name'] ?? null ) || ! in_array( $source['name'], $patterns, true ) || ! \WP_Block_Patterns_Registry::get_instance()->is_registered( $source['name'] ) ) {
					continue;
				}
			}
			$content = $specimen['content'];
			$budget -= strlen( $content );
			if ( strlen( $content ) > 30000 || $budget < 0 ) {
				continue;
			}
			$remaining = 64;
			$tree      = sanitize_tree( parse_blocks( $content ), $remaining, 0, $fixture_policy );
			if ( false === $tree || empty( $tree ) ) {
				continue;
			}
			$title = is_string( $specimen['title'] ?? null ) ? $specimen['title'] : '';
			$name  = is_string( $specimen['name'] ?? null ) && '' !== $specimen['name'] ? $specimen['name'] : $tree[0]['blockName'];
			$kind  = $fixture_policy['composition'] ? 'patterns' : 'blocks';
			$key   = $fixture_policy['composition'] ? $source['name'] : $name;
			$type  = \WP_Block_Type_Registry::get_instance()->get_registered( $name );
			if ( ! isset( $groups[ $kind ][ $key ] ) ) {
				$group_label = 'patterns' === $kind ? $title : ( $type->title ?? '' );
				if ( '' === $group_label ) {
					$group_label = $key;
				}
				$groups[ $kind ][ $key ] = array(
					'id'    => catalog_anchor( $prefix, $kind . '-' . $key ),
					'label' => $group_label,
					'html'  => '',
				);
			}
			$identity           = is_string( $specimen['id'] ?? null ) && '' !== $specimen['id'] ? $specimen['id'] : $name . ':' . hash( 'sha256', $content );
			$anchor             = catalog_anchor( $prefix, 'specimen-' . $identity );
			$anchors[ $anchor ] = ( $anchors[ $anchor ] ?? 0 ) + 1;
			$anchor            .= $anchors[ $anchor ] > 1 ? '-' . $anchors[ $anchor ] : '';
			$preview            = '<section class="ba-specimen" id="' . esc_attr( $anchor ) . '"><div class="ba-label">' . esc_html( $title ) . ' <code>' . esc_html( $name ) . '</code></div><div class="ba-preview is-layout-constrained">';
			foreach ( $tree as $block ) {
				$preview .= render_block( $block );
			}
			$groups[ $kind ][ $key ]['html'] .= $preview . '</div></section>';
			++$rendered;
		}
		foreach ( $groups as $kind => $items ) {
			if ( ! $items ) {
				continue;
			}
			$id      = catalog_anchor( $prefix, $kind );
			$label   = 'patterns' === $kind ? __( 'Patterns', 'block-almanac' ) : __( 'Blocks', 'block-almanac' );
			$content = '<section class="ba-section"><h2 class="ba-heading ba-anchor" id="' . esc_attr( $id ) . '" tabindex="-1">' . esc_html( $label ) . '</h2>';
			foreach ( $items as $item ) {
				$content .= '<div class="ba-specimen-group"><h3 class="ba-group-heading ba-anchor" id="' . esc_attr( $item['id'] ) . '" tabindex="-1">' . esc_html( $item['label'] ) . '</h3>' . $item['html'] . '</div>';
			}
			$sections[] = array(
				'id'          => $id,
				'category'    => $kind,
				'label'       => $label,
				'child_label' => 'patterns' === $kind ? __( 'Pattern names', 'block-almanac' ) : __( 'Block types', 'block-almanac' ),
				'children'    => array_values( $items ),
				'html'        => $content . '</section>',
			);
		}
		if ( $sections ) {
			wp_enqueue_script( 'block-almanac-navigation' );
		}
		$filters = ! empty( $attributes['enableCategoryFilters'] ) && count( $sections ) > 1;
		$counts  = array(
			'saved'       => count( $specimens ),
			'rendered'    => $rendered,
			'block_types' => count( $groups['blocks'] ),
			'patterns'    => count( $groups['patterns'] ),
		);
		$content = '';
		foreach ( $sections as $section ) {
			$content .= $filters ? '<div class="ba-category" data-ba-category="' . esc_attr( $section['category'] ) . '">' . $section['html'] . '</div>' : $section['html'];
		}
		return $html . '<div class="ba-catalog-layout">' . render_catalog_navigation( $sections, $filters, $counts ) . '<div class="ba-catalog-content">' . ( $filters ? render_category_filters( $sections ) : '' ) . $content . '</div></div></div>';
	} finally {
		$rendering = false;
	}
}
