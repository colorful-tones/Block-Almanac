import type { CoverageRow } from './types';
import { Button, TextControl } from '@wordpress/components';
import { useState } from '@wordpress/element';
import { __, _n, sprintf } from '@wordpress/i18n';

export default function Coverage( { rows }: { rows: CoverageRow[] } ) {
	const [ search, setSearch ] = useState( '' );
	const [ selectedStatus, setSelectedStatus ] = useState< string | null >(
		null
	);
	const counts = rows.reduce< Record< string, number > >( ( result, row ) => {
		result[ row.status ] = ( result[ row.status ] || 0 ) + 1;
		return result;
	}, {} );
	const activeStatus =
		selectedStatus !== null &&
		Object.keys( counts ).includes( selectedStatus )
			? selectedStatus
			: null;
	const query = search.trim().toLowerCase();
	const filtered = rows.filter(
		( row ) =>
			( activeStatus === null || row.status === activeStatus ) &&
			[ row.name, row.status, ...( row.warnings || [] ) ]
				.join( ' ' )
				.toLowerCase()
				.includes( query )
	);

	return (
		<div className="ba-coverage-report">
			<p className="ba-coverage-intro">
				{ __(
					'Previews use a safe core-block subset. Forms, queries, embeds and third-party blocks are reported, not executed. Hidden/disallowed blocks are excluded during refresh; required child blocks remain inside valid parent examples.',
					'block-almanac'
				) }
			</p>
			{ rows.length > 0 && (
				<ul
					className="ba-coverage-counts"
					aria-label={ __( 'Coverage by status', 'block-almanac' ) }
				>
					<li>
						<Button
							variant={
								activeStatus === null ? 'primary' : 'tertiary'
							}
							aria-pressed={ activeStatus === null }
							onClick={ () => setSelectedStatus( null ) }
						>
							<span>{ __( 'All', 'block-almanac' ) }</span>{ ' ' }
							<strong>{ rows.length }</strong>
						</Button>
					</li>
					{ Object.entries( counts ).map( ( [ status, count ] ) => (
						<li key={ status }>
							<Button
								variant={
									activeStatus === status
										? 'primary'
										: 'tertiary'
								}
								aria-pressed={ activeStatus === status }
								onClick={ () =>
									setSelectedStatus(
										activeStatus === status ? null : status
									)
								}
							>
								<span>{ status }</span>{ ' ' }
								<strong>{ count }</strong>
							</Button>
						</li>
					) ) }
				</ul>
			) }
			<TextControl
				label={ __( 'Search blocks and patterns', 'block-almanac' ) }
				type="search"
				value={ search }
				onChange={ setSearch }
				__next40pxDefaultSize
				__nextHasNoMarginBottom
			/>
			<p role="status" className="ba-coverage-results">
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
				<ul className="ba-coverage-items">
					{ filtered.map( ( row ) => (
						<li key={ row.name }>
							<div className="ba-coverage-item-heading">
								<code>{ row.name }</code>
								<span
									className="ba-coverage-status"
									data-status={ row.status }
								>
									{ row.status }
								</span>
							</div>
							{ row.warnings && row.warnings.length > 0 && (
								<p className="ba-coverage-warning">
									{ row.warnings.join( '; ' ) }
								</p>
							) }
						</li>
					) ) }
				</ul>
			) : (
				<p>
					{ __(
						'No items match the current filters.',
						'block-almanac'
					) }
				</p>
			) }
		</div>
	);
}
