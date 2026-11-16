import { TextControl } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';

export default function Coverage( { rows } ) {
	const [ search, setSearch ] = useState( '' );
	const query = search.trim().toLowerCase();
	const filtered = rows.filter( ( row ) =>
		[ row.name, row.status, ...( row.warnings || [] ) ]
			.join( ' ' )
			.toLowerCase()
			.includes( query )
	);
	const counts = rows.reduce( ( result, row ) => {
		result[ row.status ] = ( result[ row.status ] || 0 ) + 1;
		return result;
	}, {} );

	return (
		<>
			<p>
				{ __(
					'Previews use a safe core-block subset. Forms, queries, embeds and third-party blocks are reported, not executed. Hidden/disallowed blocks are excluded during refresh; required child blocks remain inside valid parent examples.',
					'block-almanac'
				) }
			</p>
			<p>
				{ Object.entries( counts )
					.map( ( [ status, count ] ) => `${ status }: ${ count }` )
					.join( ' · ' ) }
			</p>
			<TextControl
				label={ __( 'Search blocks and patterns', 'block-almanac' ) }
				type="search"
				value={ search }
				onChange={ setSearch }
				__next40pxDefaultSize
				__nextHasNoMarginBottom
			/>
			<p role="status">
				{ sprintf(
					/* translators: 1: Matching count, 2: Total discovered blocks and opted-in patterns. */
					_n(
						'%1$d of %2$d item',
						'%1$d of %2$d items',
						rows.length,
						'block-almanac'
					),
					filtered.length,
					rows.length
				) }
			</p>
			{ filtered.length ? (
				<ul>
					{ filtered.map( ( row ) => (
						<li key={ row.name }>
							<code>{ row.name }</code>
							{ ' — ' }
							{ row.status }
							{ row.warnings?.length
								? ` (${ row.warnings.join( '; ' ) })`
								: '' }
						</li>
					) ) }
				</ul>
			) : (
				<p>{ __( 'No items match your search.', 'block-almanac' ) }</p>
			) }
		</>
	);
}
