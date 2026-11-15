/* Optional read-only smoke check in an authenticated page editor; never saves. */
window.runBlockAlmanacEditorChecks = function () {
	const checks = [];
	function check( condition, label ) {
		checks.push( { label, pass: !! condition } );
		if ( ! condition ) {
			throw new Error( label );
		}
	}
	const options = { includeStyles: true, includeVariations: true };
	const generated = BlockAlmanacEditor.generate( options );
	check(
		generated.coverage.length === wp.blocks.getBlockTypes().length,
		'Every editor registration is accounted for'
	);
	check(
		generated.specimens.length > 0,
		'At least one supported specimen is available in this editor context'
	);
	check(
		new Set( generated.specimens.map( ( item ) => item.id ) ).size ===
			generated.specimens.length,
		'Generated specimen identities are unique'
	);
	const validTree = ( block ) =>
		block.isValid && block.innerBlocks.every( validTree );
	check(
		generated.specimens.every( ( item ) =>
			wp.blocks.parse( item.content ).every( validTree )
		),
		'Generated examples parse as valid registered blocks'
	);
	const covers = generated.specimens.filter(
		( item ) => item.name === 'core/cover'
	);
	check(
		covers.every( ( item ) => {
			const cover = wp.blocks.parse( item.content )[ 0 ];
			return (
				cover.attributes.backgroundType === 'image' &&
				cover.attributes.useFeaturedImage === false &&
				cover.attributes.url === BlockAlmanacConfig.sample
			);
		} ),
		'Generated Covers use self-contained local images'
	);
	const same = BlockAlmanacEditor.generate( options );
	check(
		Object.values(
			BlockAlmanacDiscovery.diff( generated.specimens, same.specimens )
		).every( ( ids ) => ids.length === 0 ),
		'Unchanged discovery creates no refresh churn'
	);

	return {
		checks,
		specimens: generated.specimens.length,
		coverage: generated.coverage.length,
	};
};
