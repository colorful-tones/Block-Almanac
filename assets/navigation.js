/* Progressive enhancement only: the full catalog and native links work without JS. */
( () => {
	document.querySelectorAll( '.block-almanac' ).forEach( ( catalog ) => {
		const navigation = catalog.querySelector( '.ba-navigation' );
		const disclosure = navigation?.querySelector(
			'.ba-navigation-disclosure'
		);
		if ( ! disclosure ) {
			return;
		}

		let desktop;
		if ( 'ResizeObserver' in window ) {
			const observer = new window.ResizeObserver( ( entries ) => {
				const wide = entries[ 0 ].contentRect.width >= 1000;
				if ( wide !== desktop ) {
					disclosure.open = wide;
					desktop = wide;
				}
			} );
			observer.observe( catalog );
		}

		navigation.addEventListener( 'click', ( event ) => {
			const link = event.target.closest( 'a[href^="#"]' );
			if (
				! link ||
				event.ctrlKey ||
				event.metaKey ||
				event.shiftKey ||
				event.altKey
			) {
				return;
			}
			const target = document.getElementById( link.hash.slice( 1 ) );
			if ( ! target || ! catalog.contains( target ) ) {
				return;
			}
			if ( target.tagName === 'DETAILS' ) {
				target.open = true;
			}
			if ( desktop === false ) {
				disclosure.open = false;
			}
			target.focus( { preventScroll: true } );
			// Native fragment navigation owns scrolling, URL history and deep links.
		} );
	} );
} )();
