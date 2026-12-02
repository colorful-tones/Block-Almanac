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
 * @param bool  $filters  Whether category filtering is enabled.
 * @param array $counts   Saved and admitted example totals; tokens are separate.
 * @return string Escaped navigation markup, or empty when nothing rendered.
 */
function render_catalog_navigation( $sections, $filters = false, $counts = array() ) {
	if ( ! $sections ) {
		return '';
	}
	$label = __( 'On this page', 'block-almanac' );
	$html  = '<nav class="ba-navigation" aria-label="' . esc_attr( $label ) . '"><details class="ba-navigation-disclosure" open><summary>' . esc_html( $label ) . '</summary>';
	if ( $counts ) {
		/* translators: %d: Number of admitted, rendered examples. */
		$summary = sprintf( _n( '%d example', '%d examples', $counts['rendered'], 'block-almanac' ), $counts['rendered'] );
		if ( $counts['saved'] !== $counts['rendered'] ) {
			/* translators: 1: Available examples, 2: Saved examples. */
			$summary = sprintf( _n( '%1$d of %2$d saved example available', '%1$d of %2$d saved examples available', $counts['saved'], 'block-almanac' ), $counts['rendered'], $counts['saved'] );
		}
		$labels = array( $summary );
		if ( $counts['block_types'] ) {
			/* translators: %d: Distinct standalone block types, excluding pattern descendants. */
			$labels[] = sprintf( _n( '%d block type', '%d block types', $counts['block_types'], 'block-almanac' ), $counts['block_types'] );
		}
		if ( $counts['patterns'] ) {
			/* translators: %d: Admitted pattern examples, included in the example total. */
			$labels[] = sprintf( _n( '%d pattern', '%d patterns', $counts['patterns'], 'block-almanac' ), $counts['patterns'] );
		}
		$html .= '<p class="ba-navigation-counts">' . implode( '<br>', array_map( 'esc_html', $labels ) ) . '</p>';
	}
	$html .= '<ul>';
	foreach ( $sections as $section ) {
		$category = $filters ? ' data-ba-category-link="' . esc_attr( $section['category'] ) . '"' : '';
		$html    .= '<li' . $category . '><a href="' . esc_url( '#' . $section['id'] ) . '">' . esc_html( $section['label'] ) . '</a>';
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

/**
 * Offer only admitted categories; keep controls hidden until JS is ready.
 *
 * @param array $sections Rendered sections.
 * @return string Escaped, progressively enhanced filter controls.
 */
function render_category_filters( $sections ) {
	$html = '<div class="ba-category-filters" role="group" aria-label="' . esc_attr__( 'Filter showcase categories', 'block-almanac' ) . '" hidden><button type="button" data-ba-category-filter="all" aria-pressed="true">' . esc_html__( 'All', 'block-almanac' ) . '</button>';
	foreach ( $sections as $section ) {
		$label = 'tokens' === $section['category'] ? __( 'Tokens', 'block-almanac' ) : $section['label'];
		$html .= '<button type="button" data-ba-category-filter="' . esc_attr( $section['category'] ) . '" aria-pressed="false">' . esc_html( $label ) . '</button>';
	}
	return $html . '</div>';
}
