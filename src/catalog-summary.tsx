import type { CatalogAttributes } from './types';

interface SummaryProps extends Pick<
	CatalogAttributes,
	| 'includeStyles'
	| 'includeVariations'
	| 'showTokens'
	| 'enableCategoryFilters'
> {
	savedCount: number;
	coverageCount: number;
	onRefresh: () => void;
	onCoverage: () => void;
	onOptionsChange: ( options: Partial< CatalogAttributes > ) => void;
}

import { Button, ToggleControl } from '@wordpress/components';
import { Placeholder } from './wordpress-compat';
import { __, _n, sprintf } from '@wordpress/i18n';
import BrandMark from './brand';

export default function CatalogSummary( {
	savedCount,
	coverageCount,
	onRefresh,
	includeStyles,
	includeVariations,
	showTokens,
	enableCategoryFilters,
	onOptionsChange,
	onCoverage,
}: SummaryProps ) {
	const hasSpecimens = savedCount > 0;
	const instructions = hasSpecimens
		? sprintf(
				/* translators: %d: Number of examples in the editor snapshot. */
				_n(
					'%d example in this showcase',
					'%d examples in this showcase',
					savedCount,
					'block-almanac'
				),
				savedCount
			)
		: __(
				'Create a visual reference of your theme’s blocks, colors, typography and spacing.',
				'block-almanac'
			);

	return (
		<Placeholder
			className="ba-editor-panel"
			icon={ <BrandMark className="ba-editor-brand-mark" /> }
			label={
				<span className="ba-editor-wordmark">
					{ __( 'Block Almanac', 'block-almanac' ) }
				</span>
			}
		>
			<div className="ba-editor-overview">
				<p className="ba-editor-status">{ instructions }</p>
				<p className="ba-editor-description">
					{ __(
						'Preview the saved page to see examples with your theme’s styling.',
						'block-almanac'
					) }
				</p>
			</div>
			<div className="ba-editor-settings">
				<fieldset className="ba-editor-option-group">
					<legend>{ __( 'Examples', 'block-almanac' ) }</legend>
					<p className="ba-editor-option-note">
						<strong>
							{ __( 'Refresh required.', 'block-almanac' ) }
						</strong>{ ' ' }
						{ __(
							'Saving options alone does not change existing examples.',
							'block-almanac'
						) }
					</p>
					<ToggleControl
						label={ __(
							'Include registered block styles',
							'block-almanac'
						) }
						checked={ includeStyles }
						onChange={ ( value ) =>
							onOptionsChange( { includeStyles: value } )
						}
					/>
					<ToggleControl
						label={ __(
							'Include supported inserter variations',
							'block-almanac'
						) }
						checked={ includeVariations }
						onChange={ ( value ) =>
							onOptionsChange( { includeVariations: value } )
						}
					/>
					<p className="ba-editor-option-note ba-editor-pattern-note">
						{ __(
							'Patterns require developer opt-in; theme patterns are not automatically included.',
							'block-almanac'
						) }
					</p>
				</fieldset>
				<fieldset className="ba-editor-option-group">
					<legend>{ __( 'Display', 'block-almanac' ) }</legend>
					<p className="ba-editor-option-note">
						<strong>{ __( 'Save only.', 'block-almanac' ) }</strong>{ ' ' }
						{ __(
							'These settings update the front end without refreshing examples.',
							'block-almanac'
						) }
					</p>
					<ToggleControl
						label={ __(
							'Show live design tokens',
							'block-almanac'
						) }
						checked={ showTokens }
						onChange={ ( value ) =>
							onOptionsChange( { showTokens: value } )
						}
					/>
					<ToggleControl
						label={ __(
							'Enable category filters',
							'block-almanac'
						) }
						help={ __(
							'Filters appear when at least two categories are available: Tokens, Blocks or Patterns.',
							'block-almanac'
						) }
						checked={ !! enableCategoryFilters }
						onChange={ ( value ) =>
							onOptionsChange( { enableCategoryFilters: value } )
						}
					/>
				</fieldset>
			</div>
			<div className="ba-editor-footer">
				<div className="ba-editor-actions">
					<Button variant="primary" onClick={ onRefresh }>
						{ hasSpecimens
							? __( 'Refresh showcase', 'block-almanac' )
							: __( 'Generate showcase', 'block-almanac' ) }
					</Button>
					{ coverageCount > 0 && (
						<Button variant="tertiary" onClick={ onCoverage }>
							{ __( 'View coverage', 'block-almanac' ) }
						</Button>
					) }
				</div>
				<p className="ba-editor-workflow">
					{ hasSpecimens
						? __(
								'Refresh → Review → Apply → Save',
								'block-almanac'
							)
						: __(
								'Generate → Review → Apply → Save',
								'block-almanac'
							) }
				</p>
			</div>
		</Placeholder>
	);
}
