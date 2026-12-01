import { afterEach, beforeAll, expect, test, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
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
		specimens: [ { id: 'core/paragraph:default', title: 'Paragraph' } ],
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
			added: [ 'core/paragraph:default' ],
			removed: [ 'old:default' ],
			changed: [ 'changed:default' ],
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
	expect( window.BlockAlmanacEditor.generate ).not.toHaveBeenCalled();
	fireEvent.click(
		screen.getByText( 'Generate showcase', { selector: 'button' } )
	);
	expect(
		screen.getByRole( 'dialog', { name: 'Review showcase' } )
	).toBeTruthy();
	expect(
		screen.getByRole( 'heading', { name: 'Added (1)', level: 2 } )
	).toBeTruthy();
	expect( screen.getByText( 'core/paragraph:default' ) ).toBeTruthy();
	expect( screen.getByText( 'old:default' ) ).toBeTruthy();
	expect( screen.getByText( 'changed:default' ) ).toBeTruthy();
	fireEvent.click(
		screen.getByText( 'Coverage and exclusions', { selector: 'summary' } )
	);
	expect( screen.getByText( /Provider required/ ) ).toBeTruthy();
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

test( 'external option changes invalidate review and cannot resurrect it on undo', () => {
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
	fireEvent.click(
		screen.getByText( 'Generate showcase', { selector: 'button' } )
	);
	rerender(
		<Edit
			attributes={ { ...attributes, includeStyles: false } }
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
} );

test( 'coverage search filters the saved inventory without editing it', () => {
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
	for ( const value of [ 'CUSTOM/CARD', 'unsupported', 'provider' ] ) {
		fireEvent.change(
			screen.getByLabelText( 'Search blocks and patterns' ),
			{
				target: { value },
			}
		);
		expect( screen.getByText( 'custom/card' ) ).toBeTruthy();
		expect( screen.queryByText( 'core/paragraph' ) ).toBeNull();
	}
	fireEvent.change( screen.getByLabelText( 'Search blocks and patterns' ), {
		target: { value: 'no-match' },
	} );
	expect( screen.queryByText( 'custom/card' ) ).toBeNull();
	fireEvent.change( screen.getByLabelText( 'Search blocks and patterns' ), {
		target: { value: '' },
	} );
	expect( screen.getByText( 'core/paragraph' ) ).toBeTruthy();
	expect( screen.getByText( 'custom/card' ) ).toBeTruthy();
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
