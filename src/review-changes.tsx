import type { Changes, Specimen } from './types';
import { CheckboxControl } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';

export default function ReviewChanges( {
	changes,
	saved,
	proposed,
}: {
	changes: Changes;
	saved: Specimen[];
	proposed: Specimen[];
} ) {
	const [ identifiersVisible, setIdentifiersVisible ] = useState<
		Partial< Record< keyof Changes, boolean > >
	>( {} );
	const before = new Map( saved.map( ( item ) => [ item.id, item ] ) );
	const after = new Map( proposed.map( ( item ) => [ item.id, item ] ) );
	const groups: [ keyof Changes, string ][] = [
		[ 'added', __( 'Added', 'block-almanac' ) ],
		[ 'removed', __( 'Removed', 'block-almanac' ) ],
		[ 'changed', __( 'Changed', 'block-almanac' ) ],
	];

	return (
		<div className="ba-review-changes">
			{ groups.map( ( [ kind, label ] ) => {
				const ids = changes[ kind ];
				if ( ! ids.length ) {
					return null;
				}
				const specimens = kind === 'removed' ? before : after;
				return (
					<details key={ kind } className="ba-review-change-group">
						<summary>
							{ sprintf(
								/* translators: 1: Change group label, 2: Number of examples. */
								__( '%1$s (%2$d)', 'block-almanac' ),
								label,
								ids.length
							) }
						</summary>
						<div className="ba-review-group-options">
							<CheckboxControl
								label={ __(
									'Show technical identifiers',
									'block-almanac'
								) }
								checked={ !! identifiersVisible[ kind ] }
								onChange={ ( visible ) =>
									setIdentifiersVisible( ( current ) => ( {
										...current,
										[ kind ]: visible,
									} ) )
								}
							/>
						</div>
						<ul className="ba-review-examples">
							{ ids.map( ( id ) => {
								const title = specimens.get( id )?.title;
								const name =
									typeof title === 'string' && title.trim()
										? title
										: id;
								return (
									<li key={ id }>
										<span>{ name }</span>
										{ identifiersVisible[ kind ] &&
											name !== id && <code>{ id }</code> }
									</li>
								);
							} ) }
						</ul>
					</details>
				);
			} ) }
		</div>
	);
}
