import { Button, Placeholder } from '@wordpress/components';
import { __, _n, sprintf } from '@wordpress/i18n';

export default function CatalogSummary( {
	savedCount,
	coverageCount,
	onRefresh,
	onCoverage,
} ) {
	const hasSpecimens = savedCount > 0;
	const instructions = hasSpecimens
		? sprintf(
				/* translators: %d: Number of saved specimens. */
				_n(
					'%d saved specimen',
					'%d saved specimens',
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
				'Generate examples of available blocks, review the changes, then save the page. Configure styles, variations and tokens in the block settings.',
				'block-almanac'
			);

	return (
		<Placeholder
			className={ hasSpecimens ? 'ba-editor-summary' : undefined }
			icon="book-alt"
			label={ __( 'Block Almanac', 'block-almanac' ) }
			instructions={ instructions }
		>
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
			{ hasSpecimens && (
				<p>
					{ __(
						'Use the page Preview to inspect front-end styling. Refresh proposes changes; applying them still requires saving the page.',
						'block-almanac'
					) }
				</p>
			) }
		</Placeholder>
	);
}
