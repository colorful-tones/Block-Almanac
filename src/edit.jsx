import {
	BlockControls,
	InspectorControls,
	useBlockProps,
} from '@wordpress/block-editor';
import {
	Button,
	Modal,
	Notice,
	PanelBody,
	ToggleControl,
	ToolbarButton,
	ToolbarGroup,
} from '@wordpress/components';
import {
	createInterpolateElement,
	useEffect,
	useReducer,
	useState,
} from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';
import { update } from '@wordpress/icons';
import { reviewReducer } from './review-state.cjs';
import CatalogSummary from './catalog-summary';
import Coverage from './coverage';
import ReviewChanges from './review-changes';

const options = [
	[ 'showTokens', __( 'Show live design tokens', 'block-almanac' ) ],
	[
		'includeStyles',
		__( 'Include registered block styles', 'block-almanac' ),
	],
	[
		'includeVariations',
		__( 'Include supported inserter variations', 'block-almanac' ),
	],
];

export default function Edit( { attributes, setAttributes, clientId } ) {
	const [ review, dispatch ] = useReducer( reviewReducer, null );
	const [ error, setError ] = useState( '' );
	const [ coverageOpen, setCoverageOpen ] = useState( false );
	const [ patternsRequested, setPatternsRequested ] = useState( false );
	useEffect( () => {
		if ( ! patternsRequested ) {
			return;
		}
		setPatternsRequested( false );
		try {
			const editor = window.wp?.data?.dispatch?.( 'core/editor' );
			if ( typeof editor?.setIsInserterOpened !== 'function' ) {
				throw new Error( 'Pattern navigation unavailable' );
			}
			editor.setIsInserterOpened( { tab: 'patterns' } );
			setError( '' );
		} catch {
			setError(
				__(
					'Could not open Patterns automatically. Open Block Inserter → Patterns, then refresh your showcase. Your saved showcase has not changed.',
					'block-almanac'
				)
			);
		}
	}, [ patternsRequested ] );
	const saved = attributes.specimens || [];
	const signature = JSON.stringify(
		options.map( ( [ key ] ) => attributes[ key ] )
	);
	useEffect( () => {
		dispatch( { type: 'options' } );
	}, [ signature ] );
	const pending = review?.options === signature ? review.pending : null;
	const unresolvedPatterns = pending?.coverage.some( ( row ) =>
		[ 'pattern-catalog-unavailable', 'pattern-source-changed' ].includes(
			row.status
		)
	);
	const patternsNeedLoading = pending?.coverage.some(
		( row ) => row.status === 'pattern-catalog-unavailable'
	);
	const changes = pending
		? window.BlockAlmanacDiscovery.diff( saved, pending.specimens )
		: null;
	const label = saved.length
		? __( 'Refresh showcase', 'block-almanac' )
		: __( 'Generate showcase', 'block-almanac' );

	function refresh() {
		try {
			const generated = window.BlockAlmanacEditor.generate( {
				...attributes,
				clientId,
			} );
			dispatch( {
				type: 'generate',
				pending: generated,
				options: signature,
			} );
			setError( '' );
		} catch ( exception ) {
			setError(
				__(
					'Generation failed. Your saved showcase has not changed.',
					'block-almanac'
				) +
					' ' +
					exception.message
			);
		}
	}

	function apply() {
		if ( ! pending || unresolvedPatterns ) {
			return;
		}
		try {
			const current = window.BlockAlmanacEditor.generate( {
				...attributes,
				clientId,
			} );
			if ( JSON.stringify( current ) !== JSON.stringify( pending ) ) {
				setError(
					__(
						'Block availability or specimen data changed. Refresh and review again before applying.',
						'block-almanac'
					)
				);
				return;
			}
			setAttributes( pending );
			setError( '' );
		} catch {
			setError(
				__(
					'Availability could not be checked. Your saved showcase has not changed.',
					'block-almanac'
				)
			);
		} finally {
			dispatch( { type: 'options' } );
		}
	}

	return (
		<>
			<BlockControls>
				<ToolbarGroup>
					<ToolbarButton
						icon={ update }
						label={ label }
						onClick={ refresh }
					/>
				</ToolbarGroup>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Showcase settings', 'block-almanac' ) }>
					{ options.map( ( [ key, title ] ) => (
						<ToggleControl
							key={ key }
							label={ title }
							checked={ attributes[ key ] }
							onChange={ ( value ) => {
								setAttributes( { [ key ]: value } );
								dispatch( { type: 'options' } );
							} }
						/>
					) ) }
					<ToggleControl
						label={ __(
							'Enable category filters',
							'block-almanac'
						) }
						help={ __(
							'Offer All, Tokens, Blocks and Patterns buttons on the front end. This does not change which examples are included.',
							'block-almanac'
						) }
						checked={ !! attributes.enableCategoryFilters }
						onChange={ ( value ) =>
							setAttributes( { enableCategoryFilters: value } )
						}
					/>
				</PanelBody>
				<PanelBody
					title={ __( 'Coverage and exclusions', 'block-almanac' ) }
					initialOpen={ false }
				>
					<p>
						{ __(
							'Inspect discovered block types, exclusions and generation warnings.',
							'block-almanac'
						) }
					</p>
					<Button
						variant="secondary"
						onClick={ () => setCoverageOpen( true ) }
					>
						{ __( 'Open coverage report', 'block-almanac' ) }
					</Button>
				</PanelBody>
				<PanelBody
					title={ __( 'Saved specimens', 'block-almanac' ) }
					initialOpen={ false }
				>
					<ul>
						{ saved.map( ( item ) => (
							<li key={ item.id }>{ item.title }</li>
						) ) }
					</ul>
				</PanelBody>
			</InspectorControls>
			<div { ...useBlockProps( { className: 'ba-editor' } ) }>
				<CatalogSummary
					savedCount={ saved.length }
					coverageCount={ ( attributes.coverage || [] ).length }
					onRefresh={ refresh }
					onCoverage={ () => setCoverageOpen( true ) }
				/>
				{ error && (
					<Notice status="error" isDismissible={ false }>
						{ error }
					</Notice>
				) }
			</div>
			{ pending && (
				<Modal
					title={
						saved.length
							? __( 'Review refresh', 'block-almanac' )
							: __( 'Review showcase', 'block-almanac' )
					}
					onRequestClose={ () => dispatch( { type: 'options' } ) }
					className="ba-review"
					size="large"
				>
					<p className="ba-review-total">
						{ sprintf(
							/* translators: %d: Number of proposed examples. */ _n(
								'%d example proposed',
								'%d examples proposed',
								pending.specimens.length,
								'block-almanac'
							),
							pending.specimens.length
						) }
					</p>
					<p>
						{ createInterpolateElement(
							__(
								'<strong>Apply</strong> adds this proposal to the editor. Then <strong>save the page</strong> and use Preview to see the examples. Cancel leaves your showcase unchanged.',
								'block-almanac'
							),
							{ strong: <strong /> }
						) }
					</p>
					{ unresolvedPatterns && (
						<Notice
							status="warning"
							isDismissible={ false }
							className="ba-pattern-warning"
						>
							<p>
								{ patternsNeedLoading
									? __(
											'WordPress hasn’t loaded its pattern list yet. Open Patterns to load it, then refresh your showcase. Your saved showcase hasn’t changed.',
											'block-almanac'
										)
									: __(
											'An opted-in pattern definition has changed. Reload the editor, then generate again. Apply is disabled to protect your saved snapshot.',
											'block-almanac'
										) }
							</p>
							{ patternsNeedLoading && (
								<Button
									variant="secondary"
									onClick={ () => {
										dispatch( { type: 'options' } );
										setPatternsRequested( true );
									} }
								>
									{ __( 'Open Patterns', 'block-almanac' ) }
								</Button>
							) }
						</Notice>
					) }
					{ ! changes.added.length &&
						! changes.removed.length &&
						! changes.changed.length && (
							<Notice status="info" isDismissible={ false }>
								{ __(
									'The example content is unchanged. Applying can still update coverage and exclusions.',
									'block-almanac'
								) }
							</Notice>
						) }
					<ReviewChanges
						changes={ changes }
						saved={ saved }
						proposed={ pending.specimens }
					/>
					<details className="ba-review-coverage">
						<summary>
							{ __( 'Coverage and exclusions', 'block-almanac' ) }
						</summary>
						<Coverage rows={ pending.coverage } />
					</details>
					<div className="ba-review-footer">
						<p>
							{ createInterpolateElement(
								__(
									'<em>Applying does not save or publish the page.</em> Its visibility is controlled by the page’s WordPress settings.',
									'block-almanac'
								),
								{ em: <em /> }
							) }
						</p>
						<div className="ba-review-actions">
							<Button
								variant="primary"
								onClick={ apply }
								disabled={ unresolvedPatterns }
							>
								{ __( 'Apply showcase', 'block-almanac' ) }
							</Button>
							<Button
								variant="tertiary"
								onClick={ () =>
									dispatch( { type: 'options' } )
								}
							>
								{ __( 'Cancel', 'block-almanac' ) }
							</Button>
						</div>
					</div>
				</Modal>
			) }
			{ coverageOpen && (
				<Modal
					title={ __( 'Coverage and exclusions', 'block-almanac' ) }
					onRequestClose={ () => setCoverageOpen( false ) }
					size="large"
					className="ba-coverage"
				>
					<Coverage rows={ attributes.coverage || [] } />
				</Modal>
			) }
		</>
	);
}
