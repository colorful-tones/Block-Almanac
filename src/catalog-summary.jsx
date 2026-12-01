import { Button, Placeholder } from '@wordpress/components';
import { __, _n, sprintf } from '@wordpress/i18n';
import BrandMark from './brand';

export default function CatalogSummary( {
	savedCount,
	coverageCount,
	onRefresh,
	onCoverage,
} ) {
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
			) +
			' · ' +
			sprintf(
				/* translators: %d: Number of discovered blocks and opted-in patterns. */
				_n(
					'%d discovered item',
					'%d discovered items',
					coverageCount,
					'block-almanac'
				),
				coverageCount
			)
		: __(
				'Create a visual reference of your theme’s blocks, colors, typography and spacing.',
				'block-almanac'
			);

	return (
		<Placeholder
			className={ hasSpecimens ? 'ba-editor-summary' : undefined }
			icon={ <BrandMark className="ba-editor-brand-mark" /> }
			label={
				<span className="ba-editor-wordmark">
					{ __( 'Block Almanac', 'block-almanac' ) }
				</span>
			}
		>
			<p className="ba-editor-guidance">{ instructions }</p>
			<p className="ba-editor-guidance">
				{ hasSpecimens
					? __(
							'Save your changes, then use the page Preview to see your showcase with your theme’s styling. Examples are displayed on the front end, not in this editor.',
							'block-almanac'
						)
					: __(
							'Start with the default examples. You’ll review what’s included before adding it to this page.',
							'block-almanac'
						) }
			</p>
			<p className="ba-editor-guidance">
				{ hasSpecimens
					? __(
							'Refresh to review changes when your theme or available blocks change. Nothing is applied or saved automatically.',
							'block-almanac'
						)
					: __(
							'Optional: choose what to include in the Block settings sidebar. Generating does not save or publish this page.',
							'block-almanac'
						) }
			</p>
			<div className="ba-editor-actions">
				<Button
					variant={ hasSpecimens ? 'secondary' : 'primary' }
					onClick={ onRefresh }
				>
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
		</Placeholder>
	);
}
