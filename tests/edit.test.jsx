import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import {
	fireEvent,
	render,
	screen,
	waitFor,
	within,
} from '@testing-library/react';
import Edit from '../src/edit';

beforeAll( () => {
	global.ResizeObserver = class {
		observe() {}
		unobserve() {}
		disconnect() {}
	};
	window.matchMedia = () => ( {
		matches: false,
		addEventListener() {},
		removeEventListener() {},
		addListener() {},
		removeListener() {},
	} );
} );

// Block-editor slots require a complete editor provider; components remain native.
vi.mock( '@wordpress/block-editor', () => ( {
	useBlockProps: () => ( {} ),
	InspectorControls: ( { children } ) => <aside>{ children }</aside>,
	BlockControls: ( { children } ) => <nav>{ children }</nav>,
} ) );

const attributes = {
	specimens: [],
	coverage: [],
	showTokens: true,
	includeStyles: true,
	includeVariations: true,
};

afterEach( () => {
	delete window.BlockAlmanacEditor;
	delete window.BlockAlmanacDiscovery;
	delete window.wp;
} );

test( 'generation reviews changes and warnings before applying the snapshot', () => {
	const pending = {
		specimens: [
			{ id: 'core/paragraph:default', title: 'Paragraph' },
			{ id: 'changed:default', title: 'Updated example' },
			{ id: 'legacy:default' },
		],
		coverage: [
			{
				name: 'custom/card',
				status: 'unsupported',
				warnings: [ 'Provider required' ],
			},
		],
	};
	window.BlockAlmanacEditor = { generate: vi.fn( () => pending ) };
	window.BlockAlmanacDiscovery = {
		diff: () => ( {
			added: [ 'core/paragraph:default', 'legacy:default' ],
			removed: [ 'old:default' ],
			changed: [ 'changed:default' ],
		} ),
	};
	const setAttributes = vi.fn();
	render(
		<Edit
			attributes={ {
				...attributes,
				specimens: [
					{ id: 'old:default', title: 'Removed example' },
					{ id: 'changed:default', title: 'Original example' },
				],
			} }
			setAttributes={ setAttributes }
			clientId="catalog"
		/>
	);
	expect( window.BlockAlmanacEditor.generate ).not.toHaveBeenCalled();
	fireEvent.click(
		screen.getByText( 'Refresh showcase', { selector: 'button' } )
	);
	const dialog = within(
		screen.getByRole( 'dialog', { name: 'Review refresh' } )
	);
	for ( const label of [ 'Added (2)', 'Removed (1)', 'Changed (1)' ] ) {
		const summary = dialog.getByText( label, { selector: 'summary' } );
		expect( summary.parentElement.open ).toBe( false );
		fireEvent.click( summary );
	}
	expect( dialog.getByText( 'Paragraph' ) ).toBeTruthy();
	expect( dialog.getByText( 'Removed example' ) ).toBeTruthy();
	expect( dialog.getByText( 'Updated example' ) ).toBeTruthy();
	expect( dialog.queryByText( 'Original example' ) ).toBeNull();
	const added = within(
		dialog.getByText( 'Added (2)', { selector: 'summary' } ).parentElement
	);
	expect( added.getByText( 'legacy:default' ) ).toBeTruthy();
	const identifiers = added.getByRole( 'checkbox', {
		name: 'Show technical identifiers',
	} );
	expect( identifiers.checked ).toBe( false );
	expect( added.queryByText( 'core/paragraph:default' ) ).toBeNull();
	fireEvent.click( identifiers );
	expect( identifiers.checked ).toBe( true );
	expect(
		within( added.getByText( 'Paragraph' ).closest( 'li' ) ).getByText(
			'core/paragraph:default',
			{ selector: 'code' }
		)
	).toBeTruthy();
	expect( added.getAllByText( 'legacy:default' ) ).toHaveLength( 1 );
	expect( dialog.queryByText( 'old:default' ) ).toBeNull();
	fireEvent.click( identifiers );
	expect( added.queryByText( 'core/paragraph:default' ) ).toBeNull();
	fireEvent.click(
		dialog.getByText( 'Coverage and exclusions', { selector: 'summary' } )
	);
	expect( dialog.getByText( /Provider required/ ) ).toBeTruthy();
	expect( setAttributes ).not.toHaveBeenCalled();
	fireEvent.click( screen.getByRole( 'button', { name: 'Apply showcase' } ) );
	expect( setAttributes ).toHaveBeenCalledWith( pending );
	expect( screen.queryByRole( 'dialog' ) ).toBeNull();
} );

test( 'cancel discards the proposal without changing attributes', async () => {
	window.BlockAlmanacEditor = {
		generate: () => ( { specimens: [], coverage: [] } ),
	};
	window.BlockAlmanacDiscovery = {
		diff: () => ( { added: [], removed: [], changed: [] } ),
	};
	const setAttributes = vi.fn();
	render(
		<Edit
			attributes={ attributes }
			setAttributes={ setAttributes }
			clientId="catalog"
		/>
	);
	fireEvent.click(
		screen.getByText( 'Generate showcase', { selector: 'button' } )
	);
	fireEvent.click( screen.getByRole( 'button', { name: 'Cancel' } ) );
	await waitFor( () => expect( screen.queryByRole( 'dialog' ) ).toBeNull() );
	expect( setAttributes ).not.toHaveBeenCalled();
} );

test( 'example options live beside generation and change only configuration until explicitly applied', () => {
	const saved = {
		...attributes,
		specimens: [ { id: 'saved:default', title: 'Saved example' } ],
	};
	window.BlockAlmanacEditor = { generate: vi.fn() };
	const setAttributes = vi.fn();
	render(
		<Edit
			attributes={ saved }
			setAttributes={ setAttributes }
			clientId="catalog"
		/>
	);
	const sidebar = within( screen.getByRole( 'complementary' ) );
	expect( sidebar.queryAllByRole( 'checkbox' ) ).toHaveLength( 0 );
	const examples = screen.getByRole( 'group', { name: 'Examples' } );
	const display = screen.getByRole( 'group', { name: 'Display' } );
	expect( examples.closest( 'aside' ) ).toBeNull();
	expect( display.closest( 'aside' ) ).toBeNull();
	expect( examples.closest( 'details' ) ).toBeNull();
	expect(
		screen
			.getByText(
				/Saving options alone does not change existing examples/
			)
			.closest( 'details' )
	).toBeNull();
	for ( const [ name, key ] of [
		[ 'Include registered block styles', 'includeStyles' ],
		[ 'Include supported inserter variations', 'includeVariations' ],
	] ) {
		fireEvent.click( within( examples ).getByRole( 'checkbox', { name } ) );
		expect( setAttributes ).toHaveBeenLastCalledWith( { [ key ]: false } );
	}
	for ( const [ name, key, value ] of [
		[ 'Show live design tokens', 'showTokens', false ],
		[ 'Enable category filters', 'enableCategoryFilters', true ],
	] ) {
		fireEvent.click( within( display ).getByRole( 'checkbox', { name } ) );
		expect( setAttributes ).toHaveBeenLastCalledWith( { [ key ]: value } );
	}
	expect( setAttributes ).toHaveBeenCalledTimes( 4 );
	expect( window.BlockAlmanacEditor.generate ).not.toHaveBeenCalled();
	expect( saved.specimens ).toEqual( [
		{ id: 'saved:default', title: 'Saved example' },
	] );
	fireEvent.click(
		sidebar.getByRole( 'button', { name: 'Saved specimens' } )
	);
	expect( sidebar.getByText( 'Saved example' ) ).toBeTruthy();
	expect( screen.queryByRole( 'dialog' ) ).toBeNull();
} );

test.each( [ 'includeStyles', 'includeVariations' ] )(
	'external %s changes invalidate review and cannot resurrect it on undo, while display changes retain review',
	( generationOption ) => {
		window.BlockAlmanacEditor = {
			generate: () => ( { specimens: [], coverage: [] } ),
		};
		window.BlockAlmanacDiscovery = {
			diff: () => ( { added: [], removed: [], changed: [] } ),
		};
		const setAttributes = vi.fn();
		const { rerender } = render(
			<Edit
				attributes={ attributes }
				setAttributes={ setAttributes }
				clientId="catalog"
			/>
		);
		const categoryToggle = screen.getByRole( 'checkbox', {
			name: 'Enable category filters',
		} );
		expect( categoryToggle.checked ).toBe( false );
		fireEvent.click( categoryToggle );
		expect( setAttributes ).toHaveBeenCalledWith( {
			enableCategoryFilters: true,
		} );
		setAttributes.mockClear();
		fireEvent.click(
			screen.getByText( 'Generate showcase', { selector: 'button' } )
		);
		for ( const displayOptions of [
			{ enableCategoryFilters: true },
			{ showTokens: false },
			{ enableCategoryFilters: true, showTokens: false },
		] ) {
			rerender(
				<Edit
					attributes={ { ...attributes, ...displayOptions } }
					setAttributes={ setAttributes }
					clientId="catalog"
				/>
			);
			expect(
				screen.getByRole( 'dialog', { name: 'Review showcase' } )
			).toBeTruthy();
		}
		rerender(
			<Edit
				attributes={ { ...attributes, [ generationOption ]: false } }
				setAttributes={ setAttributes }
				clientId="catalog"
			/>
		);
		expect( screen.queryByRole( 'dialog' ) ).toBeNull();
		rerender(
			<Edit
				attributes={ attributes }
				setAttributes={ setAttributes }
				clientId="catalog"
			/>
		);
		expect( screen.queryByRole( 'dialog' ) ).toBeNull();
		expect( setAttributes ).not.toHaveBeenCalled();
	}
);

test( 'coverage search and status filters do not edit the saved inventory', async () => {
	const setAttributes = vi.fn();
	const coverage = [
		{ name: 'core/paragraph', status: 'previewed' },
		{
			name: 'custom/card',
			status: 'unsupported',
			warnings: [ 'Provider required' ],
		},
	];
	render(
		<Edit
			attributes={ { ...attributes, coverage } }
			setAttributes={ setAttributes }
			clientId="catalog"
		/>
	);
	fireEvent.click( screen.getByRole( 'button', { name: 'View coverage' } ) );
	const all = screen.getByRole( 'button', { name: 'All 2' } );
	const unsupported = screen.getByRole( 'button', { name: 'unsupported 1' } );
	const previewed = screen.getByRole( 'button', { name: 'previewed 1' } );
	expect( all.getAttribute( 'aria-pressed' ) ).toBe( 'true' );
	fireEvent.click( unsupported );
	expect( unsupported.getAttribute( 'aria-pressed' ) ).toBe( 'true' );
	expect( all.getAttribute( 'aria-pressed' ) ).toBe( 'false' );
	expect( screen.queryByText( 'core/paragraph' ) ).toBeNull();
	for ( const value of [ 'CUSTOM/CARD', 'unsupported', 'provider' ] ) {
		fireEvent.change(
			screen.getByLabelText( 'Search blocks and patterns' ),
			{
				target: { value },
			}
		);
		expect( screen.getByText( 'custom/card' ) ).toBeTruthy();
		expect( screen.queryByText( 'core/paragraph' ) ).toBeNull();
		expect( screen.getByRole( 'status' ).textContent ).toBe(
			'1 of 2 items'
		);
	}
	fireEvent.change( screen.getByLabelText( 'Search blocks and patterns' ), {
		target: { value: 'no-match' },
	} );
	expect( screen.queryByText( 'custom/card' ) ).toBeNull();
	expect(
		screen.getByText( 'No items match the current filters.' )
	).toBeTruthy();
	fireEvent.change( screen.getByLabelText( 'Search blocks and patterns' ), {
		target: { value: '' },
	} );
	expect( screen.queryByText( 'core/paragraph' ) ).toBeNull();
	expect( screen.getByRole( 'status' ).textContent ).toBe( '1 of 2 items' );
	fireEvent.click( unsupported );
	expect( all.getAttribute( 'aria-pressed' ) ).toBe( 'true' );
	expect( screen.getByText( 'core/paragraph' ) ).toBeTruthy();
	fireEvent.click( previewed );
	expect( screen.queryByText( 'custom/card' ) ).toBeNull();
	fireEvent.change( screen.getByLabelText( 'Search blocks and patterns' ), {
		target: { value: 'provider' },
	} );
	expect( screen.getByRole( 'status' ).textContent ).toBe( '0 of 2 items' );
	expect( previewed.getAttribute( 'aria-pressed' ) ).toBe( 'true' );
	fireEvent.click( all );
	expect( screen.getByText( 'custom/card' ) ).toBeTruthy();
	expect( screen.queryByText( 'core/paragraph' ) ).toBeNull();
	expect(
		screen.getByRole( 'button', { name: 'previewed 1' } )
	).toBeTruthy();
	expect(
		within( screen.getByText( 'custom/card' ).closest( 'li' ) ).getByText(
			'Provider required'
		)
	).toBeTruthy();
	fireEvent.click( unsupported );
	fireEvent.click( screen.getByRole( 'button', { name: 'Close' } ) );
	await waitFor( () => expect( screen.queryByRole( 'dialog' ) ).toBeNull() );
	fireEvent.click( screen.getByRole( 'button', { name: 'View coverage' } ) );
	expect(
		screen
			.getByRole( 'button', { name: 'All 2' } )
			.getAttribute( 'aria-pressed' )
	).toBe( 'true' );
	expect( screen.getByLabelText( 'Search blocks and patterns' ).value ).toBe(
		''
	);
	expect( screen.getByRole( 'status' ).textContent ).toBe( '2 of 2 items' );
	expect( setAttributes ).not.toHaveBeenCalled();
} );

test.each( [ 'pattern-catalog-unavailable', 'pattern-source-changed' ] )(
	'unresolved pattern %s protects the snapshot and offers the appropriate next step',
	async ( status ) => {
		const setAttributes = vi.fn();
		const openPatterns = vi.fn( () => {
			expect( screen.queryByRole( 'dialog' ) ).toBeNull();
		} );
		window.wp = {
			data: { dispatch: () => ( { setIsInserterOpened: openPatterns } ) },
		};
		window.BlockAlmanacEditor = {
			generate: vi.fn( () => ( {
				specimens: [],
				coverage: [ { name: 'pattern:theme/cta', status } ],
			} ) ),
		};
		window.BlockAlmanacDiscovery = {
			diff: () => ( {
				added: [],
				removed: [ 'pattern:theme/cta' ],
				changed: [],
			} ),
		};
		render(
			<Edit
				attributes={ attributes }
				setAttributes={ setAttributes }
				clientId="catalog"
			/>
		);
		fireEvent.click(
			screen.getByText( 'Generate showcase', { selector: 'button' } )
		);
		const apply = screen.getByRole( 'button', { name: 'Apply showcase' } );
		expect( apply.disabled ).toBe( true );
		fireEvent.click( apply );
		expect( setAttributes ).not.toHaveBeenCalled();
		const patternsButton = screen.queryByRole( 'button', {
			name: 'Open Patterns',
		} );
		expect( Boolean( patternsButton ) ).toBe(
			status === 'pattern-catalog-unavailable'
		);
		if ( ! patternsButton ) {
			return;
		}
		fireEvent.click( patternsButton );
		await waitFor( () =>
			expect( openPatterns ).toHaveBeenCalledWith( { tab: 'patterns' } )
		);
		expect( screen.queryByRole( 'dialog' ) ).toBeNull();
		expect( window.BlockAlmanacEditor.generate ).toHaveBeenCalledTimes( 1 );
		expect( setAttributes ).not.toHaveBeenCalled();
	}
);

test( 'availability changes before Apply require a fresh review without editing content', () => {
	let current = {
		specimens: [ { id: 'custom/card:default', title: 'Card' } ],
		coverage: [],
	};
	window.BlockAlmanacEditor = { generate: () => current };
	window.BlockAlmanacDiscovery = {
		diff: () => ( {
			added: [ 'custom/card:default' ],
			removed: [],
			changed: [],
		} ),
	};
	const setAttributes = vi.fn();
	render(
		<Edit
			attributes={ attributes }
			setAttributes={ setAttributes }
			clientId="catalog"
		/>
	);
	fireEvent.click(
		screen.getByText( 'Generate showcase', { selector: 'button' } )
	);
	current = { specimens: [], coverage: [] };
	fireEvent.click( screen.getByRole( 'button', { name: 'Apply showcase' } ) );
	expect( screen.queryByRole( 'dialog' ) ).toBeNull();
	expect(
		screen.getByText( /Block availability or specimen data changed/, {
			selector: '.components-notice__content',
		} )
	).toBeTruthy();
	expect( setAttributes ).not.toHaveBeenCalled();
} );

test( 'generation errors preserve the saved snapshot and never offer Apply', () => {
	window.BlockAlmanacEditor = {
		generate: () => {
			throw new Error( 'Probe failure' );
		},
	};
	const setAttributes = vi.fn();
	const saved = {
		...attributes,
		specimens: [ { id: 'saved:default', title: 'Saved' } ],
	};
	render(
		<Edit
			attributes={ saved }
			setAttributes={ setAttributes }
			clientId="catalog"
		/>
	);
	fireEvent.click(
		screen.getByText( 'Refresh showcase', { selector: 'button' } )
	);
	expect(
		screen.getByText( /Generation failed.*Probe failure/, {
			selector: '.components-notice__content',
		} )
	).toBeTruthy();
	expect( screen.queryByRole( 'dialog' ) ).toBeNull();
	expect( setAttributes ).not.toHaveBeenCalled();
} );
