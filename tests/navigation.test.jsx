import { expect, test, vi } from 'vitest';
import { fireEvent, screen } from '@testing-library/react';

// One plugin-owned workflow; native block behavior is checked in real WordPress.
test( 'category views preserve content, navigation and visible fragment targets', async () => {
	const originalURL = window.location.href;
	const originalState = window.history.state;
	vi.stubGlobal(
		'ResizeObserver',
		class {
			observe() {}
		}
	);
	document.body.innerHTML = `<div class="block-almanac"><div class="ba-catalog-layout">
		<nav class="ba-navigation"><details class="ba-navigation-disclosure" open><summary>On this page</summary><ul>
			<li data-ba-category-link="tokens"><a href="#tokens-target">Tokens</a></li>
			<li data-ba-category-link="blocks"><a href="#blocks-target">Blocks</a></li>
		</ul></details></nav>
		<div class="ba-catalog-content">
			<div class="ba-category-filters" role="group" aria-label="Filter showcase categories" hidden>
				<button data-ba-category-filter="all" aria-pressed="true">All</button>
				<button data-ba-category-filter="tokens" aria-pressed="false">Tokens</button>
				<button data-ba-category-filter="blocks" aria-pressed="false">Blocks</button>
			</div>
			<div class="ba-category" data-ba-category="tokens"><h2 id="tokens-target" tabindex="-1">Design tokens</h2><p>Original token content</p></div>
			<div class="ba-category" data-ba-category="blocks"><h2 id="blocks-target" tabindex="-1">Block examples</h2><section class="ba-specimen" id="specimen-target"><div class="ba-preview"><p>Original specimen content</p></div></section></div>
		</div>
	</div></div>`;
	const tokenTarget = document.getElementById( 'tokens-target' );
	const tokens = tokenTarget.parentElement;
	const blocks = document.getElementById( 'blocks-target' ).parentElement;
	const originalContent = [ tokens.innerHTML, blocks.innerHTML ];
	tokenTarget.scrollIntoView = vi.fn();
	try {
		await import( '../assets/navigation.js' );
		expect(
			screen.getByRole( 'group', { name: 'Filter showcase categories' } )
				.hidden
		).toBe( false );
		const all = screen.getByRole( 'button', { name: 'All' } );
		const blockButton = screen.getByRole( 'button', { name: 'Blocks' } );
		fireEvent.click( blockButton );
		expect( tokens.hidden ).toBe( true );
		expect( blocks.hidden ).toBe( false );
		expect( blockButton.getAttribute( 'aria-pressed' ) ).toBe( 'true' );
		expect( screen.queryByRole( 'link', { name: 'Tokens' } ) ).toBeNull();
		expect( screen.getByRole( 'link', { name: 'Blocks' } ) ).toBeTruthy();
		window.history.replaceState( { probe: true }, '', '#tokens-target' );
		window.dispatchEvent( new Event( 'hashchange' ) );
		expect( all.getAttribute( 'aria-pressed' ) ).toBe( 'true' );
		expect( tokens.hidden ).toBe( false );
		expect( document.activeElement ).toBe( tokenTarget );
		expect( tokenTarget.scrollIntoView ).toHaveBeenCalled();
		fireEvent.click( blockButton );
		expect( window.location.hash ).toBe( '' );
		expect( window.history.state ).toEqual( { probe: true } );
		fireEvent.click( screen.getByRole( 'button', { name: 'Tokens' } ) );
		expect( blocks.hidden ).toBe( true );
		fireEvent.click( all );
		expect( tokens.hidden || blocks.hidden ).toBe( false );
		expect( [ tokens.innerHTML, blocks.innerHTML ] ).toEqual(
			originalContent
		);
		const specimen = document.getElementById( 'specimen-target' );
		const originalSpecimen = specimen.innerHTML;
		specimen.scrollIntoView = vi.fn();
		const tokenButton = screen.getByRole( 'button', { name: 'Tokens' } );
		fireEvent.click( tokenButton );
		tokenButton.focus();
		window.history.replaceState( null, '', '#specimen-target' );
		window.dispatchEvent( new Event( 'popstate' ) );
		expect( all.getAttribute( 'aria-pressed' ) ).toBe( 'true' );
		expect( blocks.hidden ).toBe( false );
		expect( document.activeElement ).toBe( specimen );
		expect( specimen.scrollIntoView ).toHaveBeenCalled();
		expect( specimen.innerHTML ).toBe( originalSpecimen );
	} finally {
		window.history.replaceState( originalState, '', originalURL );
		document.body.replaceChildren();
		vi.unstubAllGlobals();
	}
} );
