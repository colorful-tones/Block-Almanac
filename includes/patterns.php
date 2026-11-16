<?php
/**
 * Explicitly selected registered pattern snapshots, not synced content references.
 *
 * @package BlockAlmanac
 */

namespace BlockAlmanac;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Resolve bounded, trusted opt-in names independently of saved specimen data.
 *
 * @param array $context Authoring or rendering context.
 * @return string[] Up to twenty unique registered-pattern names to consider.
 */
function selected_patterns( $context ) {
	$names = apply_filters( 'block_almanac_patterns', array(), $context );
	return array_slice( array_values( array_unique( array_filter( is_array( $names ) ? $names : array(), static fn( $name ) => is_string( $name ) && '' !== $name && strlen( $name ) <= 200 ) ) ), 0, 20 );
}

/**
 * Transport selected source content with explicit exclusions, never arbitrary posts.
 *
 * @param array                    $settings       Editor settings.
 * @param \WP_Block_Editor_Context $editor_context Actual containing post context.
 * @return array Editor settings with bounded pattern descriptors.
 */
function pattern_editor_settings( $settings, $editor_context ) {
	$context                   = policy_context( 'editor', $editor_context->post ?? null );
	$context['editor_context'] = $editor_context;
	$registry                  = \WP_Block_Patterns_Registry::get_instance();
	$patterns                  = array();
	foreach ( selected_patterns( $context ) as $name ) {
		$pattern = $registry->get_registered( $name );
		$row     = array(
			'name'   => $name,
			'title'  => is_string( $pattern['title'] ?? null ) ? $pattern['title'] : $name,
			'status' => 'candidate',
		);
		if ( ! $pattern ) {
			$row['status'] = 'pattern-unregistered';
		} elseif ( isset( $pattern['inserter'] ) && false === $pattern['inserter'] ) {
			$row['status'] = 'pattern-hidden';
		} elseif ( isset( $pattern['postTypes'] ) && ( ! is_array( $pattern['postTypes'] ) || ! in_array( $context['post_type'], $pattern['postTypes'], true ) ) ) {
			$row['status'] = 'pattern-disallowed';
		} elseif ( ! empty( $pattern['templateTypes'] ) ) {
			// Do not guess a template destination from an ordinary page editor.
			$row['status'] = 'pattern-needs-context';
		} elseif ( ! is_string( $pattern['content'] ?? null ) || '' === trim( $pattern['content'] ) ) {
			$row['status'] = 'needs-fixture';
		} elseif ( strlen( $pattern['content'] ) > 30000 ) {
			$row['status'] = 'limit-exceeded';
		} else {
			$remaining = 64;
			$tree      = sanitize_tree(
				parse_blocks( $pattern['content'] ),
				$remaining,
				0,
				array(
					'context'     => $context,
					'providers'   => specimen_providers( $context ),
					'composition' => true,
				)
			);
			if ( false === $tree || empty( $tree ) ) {
				$row['status'] = 'unsupported-pattern-tree';
			} else {
				$row['content'] = $pattern['content'];
			}
		}
		$json = wp_json_encode( $row );
		if ( false === $json || strlen( $json ) > 30000 ) {
			unset( $row['content'] );
			$row['title']  = $name;
			$row['status'] = 'limit-exceeded';
		}
		$patterns[] = $row;
	}
	$settings['blockAlmanac']['patterns'] = $patterns;
	return $settings;
}
add_filter( 'block_editor_settings_all', __NAMESPACE__ . '\\pattern_editor_settings', PHP_INT_MAX, 2 );
