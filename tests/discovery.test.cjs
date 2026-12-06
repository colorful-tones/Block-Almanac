const { test } = require( 'node:test' );
const assert = require( 'node:assert/strict' );
const fs = require( 'node:fs' );
const path = require( 'node:path' );
const vm = require( 'node:vm' );
const enginePath = path.join( __dirname, '../assets/discovery.js' );

test( 'discovery accounts for every registered block and respects authoring policy', () => {
	assert.ok( fs.existsSync( enginePath ), 'Discovery engine must exist' );
	const { classify } = require( enginePath );
	// The deployable engine must retain both standalone CommonJS and browser globals.
	const browser = { window: {} };
	vm.runInNewContext( fs.readFileSync( enginePath, 'utf8' ), browser );
	assert.deepEqual(
		Object.keys( browser.window.BlockAlmanacDiscovery ).sort(),
		Object.keys( require( enginePath ) ).sort()
	);
	assert.equal(
		JSON.stringify( browser.window.BlockAlmanacDiscovery.diff( [], [] ) ),
		JSON.stringify( require( enginePath ).diff( [], [] ) )
	);
	const types = [
		{ name: 'core/paragraph' },
		{ name: 'core/heading' },
		{ name: 'core/button', parent: [ 'core/buttons' ] },
		{ name: 'plugin/widget' },
		{ name: 'core/quote', supports: { inserter: false } },
		{ name: 'block-almanac/catalog' },
		{ name: 'core/table' },
	];
	const rows = classify( types, {
		safe: [
			'core/paragraph',
			'core/heading',
			'core/button',
			'core/quote',
			'core/table',
		],
		allowed: [
			'core/paragraph',
			'core/button',
			'plugin/widget',
			'core/quote',
			'core/table',
		],
		hidden: [ 'core/table' ],
		insertable: () => true,
	} );
	assert.equal( rows.length, types.length );
	assert.deepEqual(
		rows.map( ( row ) => row.status ),
		[
			'candidate',
			'disallowed',
			'needs-context',
			'unsupported',
			'hidden',
			'excluded',
			'hidden',
		]
	);
} );

test( 'provider approval never bypasses governance, including required descendants', () => {
	const { eligibility } = require( enginePath );
	const type = { name: 'custom/badge' };
	const policy = {
		safe: [ 'core/buttons', 'core/button' ],
		providers: { 'custom/badge': {} },
		registered: [ 'custom/badge', 'core/buttons', 'core/button' ],
		hidden: [],
		allowed: true,
		disabled: [],
		insertable: () => true,
	};
	assert.equal( eligibility( type, policy ), 'candidate' );
	assert.equal(
		eligibility( type, { ...policy, allowed: false } ),
		'disallowed'
	);
	assert.equal(
		eligibility( type, { ...policy, disabled: [ type.name ] } ),
		'governed-out'
	);
	assert.equal(
		eligibility( type, { ...policy, registered: [] } ),
		'unregistered'
	);
	assert.equal(
		eligibility( type, { ...policy, insertable: () => false } ),
		'unavailable-here'
	);
	const child = {
		name: 'core/button',
		parent: [ 'core/buttons' ],
		supports: { inserter: false },
	};
	assert.equal(
		eligibility( child, policy, true, [ 'core/buttons' ] ),
		'candidate'
	);
	assert.equal(
		eligibility( child, { ...policy, disabled: [ child.name ] }, true, [
			'core/buttons',
		] ),
		'governed-out'
	);
	assert.equal(
		eligibility( child, { ...policy, allowed: [ 'core/buttons' ] }, true, [
			'core/buttons',
		] ),
		'disallowed'
	);
	assert.equal(
		eligibility(
			child,
			{
				...policy,
				hardAllowed: true,
				allowed: [ 'core/buttons' ],
				hidden: [ child.name ],
			},
			true,
			[ 'core/buttons' ]
		),
		'candidate'
	);
	// Core's own Group example contains a Button directly; retain existing snapshots.
	assert.equal(
		eligibility( child, policy, true, [ 'core/group' ] ),
		'candidate'
	);
	assert.equal(
		eligibility( child, { ...policy, composition: true }, true, [
			'core/group',
		] ),
		'needs-context'
	);
	assert.equal(
		eligibility(
			{ ...type, parent: [ 'custom/container' ] },
			policy,
			true,
			[ 'core/group' ]
		),
		'needs-context'
	);
} );

test( 'refresh diffs are stable and never mutate the saved snapshot', () => {
	const { diff } = require( enginePath );
	assert.equal( typeof diff, 'function', 'Refresh comparison must exist' );
	const saved = [
		{ id: 'paragraph', content: 'before' },
		{ id: 'quote', content: 'quote' },
	];
	const next = [
		{ id: 'paragraph', content: 'after' },
		{ id: 'image', content: 'image' },
	];
	assert.deepEqual( diff( saved, next ), {
		added: [ 'image' ],
		removed: [ 'quote' ],
		changed: [ 'paragraph' ],
	} );
	assert.equal( saved[ 0 ].content, 'before' );
	assert.deepEqual( diff( next, next ), {
		added: [],
		removed: [],
		changed: [],
	} );
} );

test( 'pattern selection requires a matching available cached source without substituting content', () => {
	const { patternEligibility } = require( enginePath );
	const source = {
		name: 'theme/cta',
		status: 'candidate',
		content: 'Approved snapshot',
	};
	const catalog = [ { ...source } ];
	assert.equal( patternEligibility( source, catalog, 'page' ), 'candidate' );
	assert.equal(
		patternEligibility( source, null, 'page' ),
		'pattern-catalog-unavailable'
	);
	assert.equal(
		patternEligibility( source, [], 'page' ),
		'pattern-unavailable'
	);
	for ( const [ metadata, status ] of [
		[ { inserter: false }, 'pattern-hidden' ],
		[ { postTypes: [] }, 'pattern-disallowed' ],
		[ { postTypes: [ 'post' ] }, 'pattern-disallowed' ],
		[ { templateTypes: [ 'single' ] }, 'pattern-needs-context' ],
		[ { content: 'Different client content' }, 'pattern-source-changed' ],
	] ) {
		assert.equal(
			patternEligibility(
				source,
				[ { ...source, ...metadata } ],
				'page'
			),
			status
		);
	}
	assert.equal(
		patternEligibility(
			source,
			[ { ...source, postTypes: [ 'page' ] } ],
			'page'
		),
		'candidate'
	);
	assert.equal(
		patternEligibility(
			{ ...source, status: 'unsupported-pattern-tree' },
			catalog,
			'page'
		),
		'unsupported-pattern-tree'
	);
} );

test( 'fixture limits share one node budget across every top-level block', () => {
	const { withinLimits } = require( enginePath );
	assert.equal(
		typeof withinLimits,
		'function',
		'Shared fixture bounds must exist'
	);
	const leaf = () => ( { name: 'core/paragraph', innerBlocks: [] } );
	assert.equal( withinLimits( Array.from( { length: 64 }, leaf ) ), true );
	assert.equal( withinLimits( Array.from( { length: 65 }, leaf ) ), false );
	let nested = leaf();
	for ( let i = 0; i < 12; i++ ) {
		nested = { name: 'core/group', innerBlocks: [ nested ] };
	}
	assert.equal(
		withinLimits( [ nested ] ),
		true,
		'A leaf at depth 12 is accepted'
	);
	assert.equal(
		withinLimits( [ { name: 'core/group', innerBlocks: [ nested ] } ] ),
		false
	);
} );
