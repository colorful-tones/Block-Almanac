<?php
/**
 * Navigation for the admitted, rendered catalog only.
 *
 * @package BlockAlmanac
 */

namespace BlockAlmanac;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Derive a bounded anchor from identity, not a translated title or item order.
 *
 * @param string $prefix Catalog instance prefix.
 * @param string $key    Section, family or specimen identity.
 * @return string Anchor ID.
 */
function catalog_anchor( $prefix, $key ) {
	return $prefix . '-' . substr( hash( 'sha256', $key ), 0, 16 );
}

/**
 * Render ordinary links with optional, natively expandable child indexes.
 *
 * @param array $sections Rendered sections and their child targets.
 * @return string Escaped navigation markup, or empty when nothing rendered.
 */
function render_catalog_navigation( $sections ) {
	if ( ! $sections ) {
		return '';
	}
	$label = __( 'On this page', 'block-almanac' );
	$html  = '<nav class="ba-navigation" aria-label="' . esc_attr( $label ) . '"><details class="ba-navigation-disclosure" open><summary>' . esc_html( $label ) . '</summary><ul>';
	foreach ( $sections as $section ) {
		$html .= '<li><a href="' . esc_url( '#' . $section['id'] ) . '">' . esc_html( $section['label'] ) . '</a>';
		if ( $section['children'] ) {
			$html .= '<details class="ba-navigation-group"><summary>' . esc_html( $section['child_label'] ) . '</summary><ul>';
			foreach ( $section['children'] as $child ) {
				$html .= '<li><a href="' . esc_url( '#' . $child['id'] ) . '">' . esc_html( $child['label'] ) . '</a></li>';
			}
			$html .= '</ul></details>';
		}
		$html .= '</li>';
	}
	return $html . '</ul></details></nav>';
}
