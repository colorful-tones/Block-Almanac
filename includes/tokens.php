<?php
/**
 * Theme token discovery and native frontend token specimens.
 *
 * @package BlockAlmanac
 */

namespace BlockAlmanac;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Keep preset origin labels and disabled-default settings intact.
 *
 * @param array $settings Effective merged theme settings.
 * @return array Token groups keyed by preset family.
 */
function token_groups( $settings ) {
	$families = array(
		'color'       => array( 'color', 'palette', 'defaultPalette', 'color' ),
		'gradient'    => array( 'color', 'gradients', 'defaultGradients', 'gradient' ),
		'font-family' => array( 'typography', 'fontFamilies', null, 'fontFamily' ),
		'font-size'   => array( 'typography', 'fontSizes', 'defaultFontSizes', 'size' ),
		'spacing'     => array( 'spacing', 'spacingSizes', 'defaultSpacingSizes', 'size' ),
		'shadow'      => array( 'shadow', 'presets', 'defaultPresets', 'shadow' ),
	);
	$result   = array();
	foreach ( $families as $family => list( $section, $key, $flag, $value_key ) ) {
		$result[ $family ] = array();
		foreach ( $settings[ $section ][ $key ] ?? array() as $origin => $presets ) {
			if ( 'default' === $origin && $flag && false === ( $settings[ $section ][ $flag ] ?? true ) ) {
				continue;
			}
			if ( ! is_array( $presets ) ) {
				continue;
			}
			foreach ( $presets as $preset ) {
				if ( ! is_array( $preset ) || ! is_string( $preset['slug'] ?? null ) ) {
					continue;
				}
				$result[ $family ][] = array(
					'slug'     => $preset['slug'],
					'name'     => $preset['name'] ?? $preset['slug'],
					'value'    => $preset[ $value_key ] ?? '',
					'origin'   => $origin,
					'variable' => '--wp--preset--' . $family . '--' . sanitize_title( $preset['slug'] ),
				);
			}
		}
	}
	return $result;
}

/**
 * Read effective settings on each render; no stale rendered-HTML cache.
 *
 * @param string     $prefix Catalog instance prefix.
 * @param array|null $groups Effective preset groups, or null to read them.
 * @return string Escaped token specimen markup.
 */
function render_tokens( $prefix = '', $groups = null ) {
	$settings = wp_get_global_settings();
	$prefix   = $prefix ? $prefix : wp_unique_id( 'ba-tokens-' );
	$groups   = $groups ?? token_groups( $settings );
	$labels   = token_family_labels();
	$html     = '<section class="ba-foundations"><h2 class="ba-heading ba-anchor" id="' . esc_attr( catalog_anchor( $prefix, 'tokens' ) ) . '" tabindex="-1">' . esc_html__( 'Design tokens', 'block-almanac' ) . '</h2>';
	foreach ( $groups as $family => $presets ) {
		if ( ! $presets ) {
			continue;
		}
		$html .= '<details class="ba-token-family ba-anchor" id="' . esc_attr( catalog_anchor( $prefix, 'token-' . $family ) ) . '" tabindex="-1" open><summary class="ba-label">' . esc_html( $labels[ $family ] ) . ' (' . count( $presets ) . ')</summary><div class="ba-token-grid">';
		foreach ( $presets as $preset ) {
			$var    = 'var(' . $preset['variable'] . ')';
			$styles = array(
				'color'       => 'background:' . $var,
				'gradient'    => 'background:' . $var,
				'font-family' => 'font-family:' . $var,
				'font-size'   => 'font-size:' . $var,
				'spacing'     => 'width:' . $var,
				'shadow'      => 'box-shadow:' . $var,
			);
			$sample = in_array( $family, array( 'font-family', 'font-size' ), true ) ? 'Aa Bb 0123' : '';
			$html  .= '<div class="ba-token"><div class="ba-token-sample ba-token-sample--' . esc_attr( $family ) . '" style="' . esc_attr( $styles[ $family ] ) . '" aria-hidden="true">' . $sample . '</div>';
			$html  .= '<strong class="ba-label">' . esc_html( (string) $preset['name'] ) . '</strong><code>' . esc_html( $preset['variable'] ) . '</code><small>' . esc_html( (string) $preset['origin'] . ': ' . (string) $preset['value'] ) . '</small></div>';
		}
		$html .= '</div></details>';
	}
	$html .= '<details class="ba-token-family ba-anchor" id="' . esc_attr( catalog_anchor( $prefix, 'token-custom' ) ) . '" tabindex="-1"><summary class="ba-label">' . esc_html__( 'Layout and custom settings', 'block-almanac' ) . '</summary><pre>' . esc_html(
		wp_json_encode(
			array(
				'layout' => $settings['layout'] ?? array(),
				'custom' => $settings['custom'] ?? array(),
			),
			JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES
		)
	) . '</pre></details>';
	return $html . '</section>';
}

/**
 * Human-readable labels shared by token headings and their navigation.
 *
 * @return string[] Labels keyed by preset family.
 */
function token_family_labels() {
	return array(
		'color'       => __( 'Colors', 'block-almanac' ),
		'gradient'    => __( 'Gradients', 'block-almanac' ),
		'font-family' => __( 'Font families', 'block-almanac' ),
		'font-size'   => __( 'Font sizes', 'block-almanac' ),
		'spacing'     => __( 'Spacing', 'block-almanac' ),
		'shadow'      => __( 'Shadows', 'block-almanac' ),
	);
}
