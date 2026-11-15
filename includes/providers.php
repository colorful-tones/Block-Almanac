<?php
/**
 * Trusted specimen providers and shared block-governance policy.
 *
 * @package BlockAlmanac
 */

namespace BlockAlmanac;

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Resolve trusted PHP integrations, never definitions from saved content.
 *
 * @param array $context Current authoring or rendering context.
 * @return array Valid provider definitions keyed by block name.
 */
function specimen_providers( $context ) {
	$definitions = apply_filters( 'block_almanac_specimen_providers', array(), $context );
	$providers   = array();
	foreach ( is_array( $definitions ) ? $definitions : array() as $name => $definition ) {
		if ( ! is_string( $name ) || ! preg_match( '/^[a-z0-9-]+\/[a-z0-9-]+$/', $name ) || str_starts_with( $name, 'core/' ) || 'block-almanac/catalog' === $name ) {
			continue;
		}
		if ( ! is_array( $definition ) || ! in_array( $definition['type'] ?? '', array( 'native', 'acf' ), true ) || ! is_callable( $definition['validate_attributes'] ?? null ) ) {
			continue;
		}
		if ( array_key_exists( 'attributes', $definition ) && ! is_array( $definition['attributes'] ) ) {
			continue;
		}
		// A child template extends an explicit sample, never an implicit registered example.
		if ( array_key_exists( 'innerBlocks', $definition ) && ( ! is_array( $definition['innerBlocks'] ) || ! isset( $definition['attributes'] ) ) ) {
			continue;
		}
		$providers[ $name ] = $definition;
	}
	return $providers;
}

/**
 * Describe the containing post without inventing an editor post context.
 *
 * @param string        $phase Editor or render phase.
 * @param \WP_Post|null $post  Explicit containing post, when known.
 * @return array Policy context.
 */
function policy_context( $phase, $post = null ) {
	$post = $post instanceof \WP_Post ? $post : ( 'render' === $phase ? get_post() : null );
	return array(
		'phase'     => $phase,
		'post_id'   => $post instanceof \WP_Post ? $post->ID : 0,
		'post_type' => $post instanceof \WP_Post ? $post->post_type : null,
	);
}

/**
 * Apply global exclusions to roots and descendants, for core and custom blocks.
 *
 * @param string $name    Block name.
 * @param array  $context Current policy context.
 * @return bool Whether the block remains registered and enabled.
 */
function block_enabled( $name, $context ) {
	return \WP_Block_Type_Registry::get_instance()->is_registered( $name )
		&& true === apply_filters( 'block_almanac_block_enabled', true, $name, $context );
}

/**
 * Check registration, optional adapter availability and supported context.
 *
 * @param string $name     Block name.
 * @param array  $provider Trusted provider definition.
 * @param array  $context  Current policy context.
 * @return bool Whether the provider is available.
 */
function provider_available( $name, $provider, $context ) {
	if ( ! \WP_Block_Type_Registry::get_instance()->is_registered( $name ) ) {
		return false;
	}
	$acf = function_exists( 'acf_get_block_type' ) ? acf_get_block_type( $name ) : false;
	if ( 'native' === $provider['type'] ) {
		return ! $acf;
	}
	if ( ! $acf || 3 !== (int) ( $acf['acf_block_version'] ?? 0 ) || ! empty( $acf['use_post_meta'] ) ) {
		return false;
	}
	// ACF post-type restrictions are authoring policy, not anonymous-viewer policy.
	if ( 'editor' === $context['phase'] && ! empty( $acf['post_types'] ) && ! in_array( $context['post_type'], $acf['post_types'], true ) ) {
		return false;
	}
	return true;
}

/**
 * Check declared attribute types and the provider's domain rules before callbacks.
 *
 * @param string $name       Block name.
 * @param array  $attributes Sanitized block attributes.
 * @param array  $provider   Trusted provider definition.
 * @param array  $context    Current policy context.
 * @return bool Whether the attributes satisfy both validation layers.
 */
function provider_attributes_valid( $name, $attributes, $provider, $context ) {
	$type = \WP_Block_Type_Registry::get_instance()->get_registered( $name );
	if ( ! $type || ! is_array( $attributes ) ) {
		return false;
	}
	if ( 'acf' === $provider['type'] && isset( $attributes['name'] ) && $name !== $attributes['name'] ) {
		return false;
	}
	foreach ( $attributes as $key => $value ) {
		$schema = $type->attributes[ $key ] ?? null;
		if ( ! is_array( $schema ) || is_wp_error( rest_validate_value_from_schema( $value, $schema, $key ) ) ) {
			return false;
		}
	}
	try {
		return true === call_user_func( $provider['validate_attributes'], $attributes, $context );
	} catch ( \Throwable $error ) {
		return false;
	}
}

/**
 * Add data-only descriptors after registration without overriding WordPress policy.
 *
 * @param array                    $settings       Editor settings.
 * @param \WP_Block_Editor_Context $editor_context Actual editor context.
 * @return array Settings with bounded provider descriptors and hard policy.
 */
function provider_editor_settings( $settings, $editor_context ) {
	$context                   = policy_context( 'editor', $editor_context->post ?? null );
	$context['editor_context'] = $editor_context;
	$providers                 = specimen_providers( $context );
	$descriptors               = array();
	$unavailable               = array();
	foreach ( $providers as $name => $provider ) {
		if ( ! provider_available( $name, $provider, $context ) ) {
			$unavailable[] = $name;
			continue;
		}
		$descriptor = array(
			'type'       => $provider['type'],
			'attributes' => $provider['attributes'] ?? null,
		);
		if ( array_key_exists( 'innerBlocks', $provider ) ) {
			$descriptor['innerBlocks'] = $provider['innerBlocks'];
		}
		// Only data crosses into JS. Callables stay in the trusted server registry.
		$json = wp_json_encode( $descriptor );
		if ( false === $json || strlen( $json ) > 30000 ) {
			$unavailable[] = $name;
			continue;
		}
		$descriptors[ $name ] = $descriptor;
	}
	$registered = array_keys( \WP_Block_Type_Registry::get_instance()->get_all_registered() );
	$disabled   = array_values( array_filter( $registered, static fn( $name ) => ! block_enabled( $name, $context ) ) );
	// Capture final PHP policy before the editor folds user-hidden preferences into it.
	$settings['blockAlmanac'] = array(
		'providers'   => (object) $descriptors,
		'registered'  => $registered,
		'disabled'    => $disabled,
		'unavailable' => $unavailable,
		'allowed'     => $settings['allowedBlockTypes'] ?? true,
	);
	return $settings;
}
add_filter( 'block_editor_settings_all', __NAMESPACE__ . '\\provider_editor_settings', PHP_INT_MAX, 2 );
