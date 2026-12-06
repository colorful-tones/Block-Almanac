/* Progressive enhancement only: the full catalog and native links work without JS. */
( () => {
	document
		.querySelectorAll< HTMLElement >( '.block-almanac' )
		.forEach( ( catalog ) => {
			const navigation =
				catalog.querySelector< HTMLElement >( '.ba-navigation' );
			const disclosure = navigation?.querySelector< HTMLDetailsElement >(
				'.ba-navigation-disclosure'
			);
			if ( ! navigation || ! disclosure ) {
				return;
			}

			let desktop: boolean | undefined;
			const content = catalog.querySelector< HTMLElement >(
				':scope > .ba-catalog-layout > .ba-catalog-content'
			);
			const controls = content?.querySelector< HTMLElement >(
				':scope > .ba-category-filters'
			);
			const sections = [
				...( content?.querySelectorAll< HTMLElement >(
					':scope > .ba-category'
				) || [] ),
			];
			const buttons = [
				...( controls?.querySelectorAll< HTMLButtonElement >(
					'button[data-ba-category-filter]'
				) || [] ),
			];
			const navigationEntries = [
				...navigation.querySelectorAll< HTMLElement >(
					':scope > details > ul > li[data-ba-category-link]'
				),
			];

			function fragmentTarget( hash = window.location.hash ) {
				try {
					return document.getElementById(
						decodeURIComponent( hash.slice( 1 ) )
					);
				} catch {
					return null;
				}
			}

			function isHiddenTarget(
				target: HTMLElement | null
			): target is HTMLElement {
				return (
					target !== null &&
					sections.some(
						( section ) =>
							section.hidden && section.contains( target )
					)
				);
			}

			function selectCategory(
				category: string | undefined,
				clearHiddenFragment = false
			) {
				if (
					category !== 'all' &&
					! sections.some(
						( section ) => section.dataset.baCategory === category
					)
				) {
					return;
				}
				sections.forEach( ( section ) => {
					section.hidden =
						category !== 'all' &&
						section.dataset.baCategory !== category;
				} );
				navigationEntries.forEach( ( entry ) => {
					entry.hidden =
						category !== 'all' &&
						entry.dataset.baCategoryLink !== category;
				} );
				buttons.forEach( ( button ) =>
					button.setAttribute(
						'aria-pressed',
						String( button.dataset.baCategoryFilter === category )
					)
				);
				if (
					clearHiddenFragment &&
					isHiddenTarget( fragmentTarget() )
				) {
					try {
						window.history.replaceState(
							window.history.state,
							'',
							window.location.pathname + window.location.search
						);
					} catch {
						// Keep the full reference usable if this environment restricts history.
						selectCategory( 'all' );
					}
				}
			}

			if ( controls && sections.length > 1 ) {
				controls.addEventListener( 'click', ( event ) => {
					const button = (
						event.target as Element
					 ).closest< HTMLButtonElement >(
						'button[data-ba-category-filter]'
					);
					if ( button && buttons.includes( button ) ) {
						selectCategory( button.dataset.baCategoryFilter, true );
					}
				} );
				const revealHiddenFragment = () => {
					const target = fragmentTarget();
					if ( ! isHiddenTarget( target ) ) {
						return;
					}
					selectCategory( 'all' );
					if (
						target instanceof HTMLDetailsElement &&
						target.matches( 'details.ba-token-family' )
					) {
						target.open = true;
					}
					if ( target.matches( '.ba-specimen' ) ) {
						// Focus plugin-owned chrome, never change native specimen descendants.
						target.tabIndex = -1;
					}
					target.focus( { preventScroll: true } );
					target.scrollIntoView( { block: 'start' } );
				};
				window.addEventListener( 'hashchange', revealHiddenFragment );
				window.addEventListener( 'popstate', revealHiddenFragment );
				selectCategory( 'all' );
				controls.hidden = false;
			}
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
				const link = (
					event.target as Element
				 ).closest< HTMLAnchorElement >( 'a[href^="#"]' );
				if (
					! link ||
					event.ctrlKey ||
					event.metaKey ||
					event.shiftKey ||
					event.altKey
				) {
					return;
				}
				const target = fragmentTarget( link.hash );
				if ( ! target || ! catalog.contains( target ) ) {
					return;
				}
				if ( isHiddenTarget( target ) ) {
					selectCategory( 'all' );
				}
				if ( target instanceof HTMLDetailsElement ) {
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
