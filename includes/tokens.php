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
 * @return string Escaped token specimen markup.
 */
function render_tokens() {
	$settings = wp_get_global_settings();
	$html     = '<section class="ba-foundations"><h2 class="ba-heading">' . esc_html__( 'Design tokens', 'block-almanac' ) . '</h2>';
	foreach ( token_groups( $settings ) as $family => $presets ) {
		if ( ! $presets ) {
			continue;
		}
		$html .= '<details class="ba-token-family" open><summary class="ba-label">' . esc_html( $family ) . ' (' . count( $presets ) . ')</summary><div class="ba-token-grid">';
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
	$html .= '<details class="ba-token-family"><summary class="ba-label">' . esc_html__( 'Layout and custom settings', 'block-almanac' ) . '</summary><pre>' . esc_html(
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
