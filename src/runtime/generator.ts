import type { BlockType } from '@wordpress/blocks';
import type {
	FixtureBlock,
	FixtureAttributes,
	Policy,
	Provider,
	GenerationOptions,
	Specimen,
	CoverageRow,
	InnerBlocksTemplate,
} from '../types';

( function () {
	'use strict';
	const blocks = wp.blocks;
	const config = BlockAlmanacConfig;

	function normalize(
		block: FixtureBlock,
		depth: number,
		count: { value: number },
		policy: Policy,
		ancestors: string[] = []
	): FixtureBlock {
		if ( depth > 12 || ++count.value > 64 ) {
			throw Object.assign( new Error( 'Fixture limit' ), {
				code: 'limit-exceeded',
			} );
		}
		const status = BlockAlmanacDiscovery.eligibility(
			blocks.getBlockType( block.name ),
			policy,
			depth > 0,
			ancestors
		);
		if ( status !== 'candidate' ) {
			throw Object.assign(
				new Error(
					'Block governance or provider excludes fixture content'
				),
				{ code: status + '-descendant' }
			);
		}
		const attrs: FixtureAttributes = { ...block.attributes };
		if (
			policy.composition &&
			( block.isValid === false ||
				attrs.metadata?.bindings ||
				Object.hasOwn( attrs, 'ref' ) ||
				attrs.anchor ||
				( block.name === 'core/cover' &&
					( ( Object.hasOwn( attrs, 'backgroundType' ) &&
						attrs.backgroundType !== 'image' ) ||
						( Object.hasOwn( attrs, 'useFeaturedImage' ) &&
							attrs.useFeaturedImage !== false ) ) ) )
		) {
			throw Object.assign(
				new Error( 'Pattern needs a self-contained fixture' ),
				{
					code: 'unsupported-pattern-dependency',
				}
			);
		}
		delete attrs.metadata;
		delete attrs.ref;
		delete attrs.anchor;
		// Keep structural spacing/layout, but let theme typography and colors show through.
		if (
			! policy.composition &&
			config.safe.includes( block.name ) &&
			attrs.style
		) {
			attrs.style = { ...attrs.style };
			[ 'color', 'typography', 'border', 'shadow' ].forEach(
				( key ) => delete attrs.style![ key ]
			);
		}
		if ( ! policy.composition && config.safe.includes( block.name ) ) {
			[
				'backgroundColor',
				'textColor',
				'gradient',
				'fontSize',
				'fontFamily',
				'customTextColor',
				'customBackgroundColor',
			].forEach( ( key ) => delete attrs[ key ] );
		}
		if (
			! policy.composition &&
			[ 'core/image', 'core/cover', 'core/media-text' ].includes(
				block.name
			)
		) {
			delete attrs.id;
			delete attrs.mediaId;
			if ( block.name === 'core/media-text' ) {
				attrs.mediaUrl = config.sample;
				attrs.mediaType = 'image';
			} else {
				attrs.url = config.sample;
				attrs.alt = 'Block Almanac landscape specimen';
			}
		}
		if ( ! policy.composition && block.name === 'core/cover' ) {
			attrs.backgroundType = 'image';
			attrs.useFeaturedImage = false;
			delete attrs.poster;
			delete attrs.allowedVideoProviders;
		}
		return blocks.createBlock(
			block.name,
			attrs,
			block.innerBlocks.map( ( child ) =>
				normalize( child, depth + 1, count, policy, [
					...ancestors,
					block.name,
				] )
			)
		);
	}

	function example( type: BlockType, provider?: Provider ): FixtureBlock[] {
		if (
			provider?.attributes !== null &&
			provider?.attributes !== undefined
		) {
			return [
				blocks.createBlock(
					type.name,
					provider.attributes,
					blocks.createBlocksFromInnerBlocksTemplate(
						provider.innerBlocks || []
					)
				),
			];
		}
		// Core's editor accordion example contains headings only, so it cannot toggle.
		if ( type.name === 'core/accordion' ) {
			return [
				blocks.createBlock(
					type.name,
					{},
					[ 1, 2 ].map( ( number ) =>
						blocks.createBlock( 'core/accordion-item', {}, [
							blocks.createBlock( 'core/accordion-heading', {
								title: 'Accordion item ' + number,
							} ),
							blocks.createBlock( 'core/accordion-panel', {}, [
								blocks.createBlock( 'core/paragraph', {
									content:
										'Native interactive content, styled by your active theme.',
								} ),
							] ),
						] )
					)
				),
			];
		}
		if ( type.name === 'core/heading' ) {
			return [ 1, 2, 3, 4, 5, 6 ].map( ( level ) =>
				blocks.createBlock( type.name, {
					level,
					content: 'Heading ' + level,
				} )
			);
		}
		if ( type.name === 'core/buttons' ) {
			return [
				blocks.createBlock( 'core/buttons', {}, [
					blocks.createBlock( 'core/button', {
						text: 'Explore the almanac',
						url: '#almanac-example',
					} ),
				] ),
			];
		}
		if ( type.name === 'core/paragraph' ) {
			return [
				blocks.createBlock( type.name, {
					content:
						'A living reference for your theme. Explore <a href="#almanac-example">links within text</a>, <strong>strong emphasis</strong>, and <em>expressive details</em>.',
				} ),
			];
		}
		if ( type.example ) {
			return [ blocks.getBlockFromExample( type.name, type.example ) ];
		}
		return [];
	}

	function generate( options: GenerationOptions ) {
		const editor = wp.data.select( 'core/block-editor' );
		const preferences = wp.data.select( 'core/preferences' );
		const root = options.clientId
			? editor.getBlockRootClientId( options.clientId )
			: null;
		const types = blocks.getBlockTypes();
		const settings = editor.getSettings();
		// The post editor keeps custom PHP settings in core/editor, not the block-store whitelist.
		const integration =
			settings.blockAlmanac ||
			wp.data.select( 'core/editor' )?.getEditorSettings?.()
				?.blockAlmanac ||
			{};
		const policy: Policy = {
			safe: config.safe,
			providers: integration.providers || {},
			registered: integration.registered,
			disabled: integration.disabled || [],
			unavailable: integration.unavailable || [],
			allowed: settings.allowedBlockTypes,
			hardAllowed: Object.hasOwn( integration, 'allowed' )
				? integration.allowed
				: settings.allowedBlockTypes,
			hidden: preferences?.get( 'core', 'hiddenBlockTypes' ) || [],
			insertable: ( name ) => editor.canInsertBlockType( name, root ),
		};
		const coverage = BlockAlmanacDiscovery.classify( types, policy );
		const specimens: Specimen[] = [];
		const represented = new Set();
		let budget = 1000000;
		function add(
			id: string,
			name: string,
			title: string,
			category: string,
			tree: FixtureBlock[],
			source: Specimen[ 'source' ] | null = null
		) {
			if ( ! tree.length ) {
				return false;
			}
			if (
				specimens.length >= 120 ||
				! BlockAlmanacDiscovery.withinLimits( tree )
			) {
				throw Object.assign( new Error( 'Fixture capacity exceeded' ), {
					code: 'limit-exceeded',
				} );
			}
			const count = { value: 0 };
			const normalized = tree.map( ( block ) =>
				normalize(
					block,
					0,
					count,
					source ? { ...policy, composition: true } : policy
				)
			);
			const content = blocks.serialize( normalized );
			const bytes = new TextEncoder().encode( content ).length;
			if ( ! content ) {
				return false;
			}
			if ( bytes > 30000 || bytes > budget ) {
				throw Object.assign(
					new Error( 'Fixture byte capacity exceeded' ),
					{ code: 'limit-exceeded' }
				);
			}
			budget -= bytes;
			const specimen: Specimen = { id, name, title, category, content };
			if ( source ) {
				specimen.source = source;
			}
			specimens.push( specimen );
			function collect( block: FixtureBlock ) {
				represented.add( block.name );
				block.innerBlocks.forEach( collect );
			}
			normalized.forEach( collect );
			return true;
		}
		coverage.forEach( ( row ) => {
			if ( row.status !== 'candidate' ) {
				return;
			}
			const type = blocks.getBlockType( row.name );
			try {
				const tree = example( type!, policy.providers![ row.name ] );
				row.status = add(
					row.name + ':default',
					row.name,
					row.title,
					row.category,
					tree
				)
					? 'previewed'
					: 'missing-example';
				if ( row.status !== 'previewed' ) {
					return;
				}
				if ( options.includeStyles ) {
					// Buttons is the valid parent fixture; style variants belong to its Button child.
					const target =
						row.name === 'core/buttons' ? 'core/button' : row.name;
					const styles =
						wp.data
							.select( 'core/blocks' )
							.getBlockStyles( target ) || [];
					const seen = new Set();
					styles.forEach( ( style ) => {
						if (
							seen.has( style.name ) ||
							! /^[a-z0-9-]+$/i.test( style.name )
						) {
							return;
						}
						seen.add( style.name );
						const styled = tree.map( ( block ) =>
							blocks.cloneBlock(
								block,
								target === row.name
									? { className: 'is-style-' + style.name }
									: {},
								target === 'core/button'
									? block.innerBlocks.map( ( child ) =>
											blocks.cloneBlock( child, {
												className:
													'is-style-' + style.name,
											} )
										)
									: block.innerBlocks
							)
						);
						add(
							target + ':style:' + style.name,
							target,
							row.title + ' · ' + style.label,
							row.category,
							styled
						);
					} );
				}
				if ( options.includeVariations ) {
					( blocks.getBlockVariations( row.name, 'inserter' ) || [] )
						.slice( 0, 8 )
						.forEach( ( variation ) => {
							if ( ! variation.name || variation.isDefault ) {
								return;
							}
							try {
								const children = variation.innerBlocks
									? blocks.createBlocksFromInnerBlocksTemplate(
											// WP declares variation tuples as unknown[][] rather than its template type.
											variation.innerBlocks as InnerBlocksTemplate
										)
									: tree[ 0 ].innerBlocks;
								const varied = blocks.cloneBlock(
									tree[ 0 ],
									variation.attributes || {},
									children
								);
								add(
									row.name + ':variation:' + variation.name,
									row.name,
									row.title +
										' · ' +
										( variation.title || variation.name ),
									row.category,
									[ varied ]
								);
							} catch ( caught ) {
								const error = caught as { code?: string };
								row.warnings = [
									...( row.warnings || [] ),
									variation.name +
										': ' +
										( error.code || 'needs-fixture' ),
								];
							}
						} );
				}
			} catch ( caught ) {
				const error = caught as { code?: string };
				if ( row.status === 'previewed' ) {
					row.warnings = [
						...( row.warnings || [] ),
						error.code || 'variant-failed',
					];
				} else {
					row.status = error.code || 'needs-fixture';
				}
			}
		} );
		// Read only an already-resolved registered catalog. Do not initiate remote/user-pattern discovery.
		if ( integration.patterns?.length ) {
			const core = wp.data.select( 'core' );
			const cached = core?.hasFinishedResolution?.(
				'getBlockPatterns',
				[]
			)
				? core.getBlockPatterns?.()
				: null;
			const legacy = settings.__experimentalBlockPatterns || [];
			const catalog =
				cached || legacy.length
					? [ ...legacy, ...( cached || [] ) ]
					: null;
			const postType = wp.data
				.select( 'core/editor' )
				?.getCurrentPostType?.();
			integration.patterns.forEach( ( source ) => {
				const row: CoverageRow = {
					name: 'pattern:' + source.name,
					title: 'Pattern · ' + source.title,
					category: 'patterns',
					status: BlockAlmanacDiscovery.patternEligibility(
						source,
						catalog,
						postType
					),
				};
				coverage.push( row );
				if ( row.status !== 'candidate' ) {
					return;
				}
				try {
					row.status = add(
						row.name,
						row.name,
						row.title,
						row.category,
						blocks.parse( source.content ),
						{ kind: 'pattern', name: source.name }
					)
						? 'previewed'
						: 'needs-fixture';
				} catch ( caught ) {
					const error = caught as { code?: string };
					row.status = error.code || 'needs-fixture';
				}
			} );
		}
		coverage.forEach( ( row ) => {
			if (
				row.status === 'needs-context' &&
				represented.has( row.name )
			) {
				row.status = 'through-parent';
			}
		} );
		return { specimens, coverage };
	}
	window.BlockAlmanacEditor = { generate };
} )();
