/* Shared policy engine: no editor dependencies, also exercised by node:test. */
import type {
	DiscoveryType,
	Policy,
	CoverageRow,
	Changes,
	PatternSource,
	RegisteredPattern,
} from '../types';

function eligibility(
	type: DiscoveryType | undefined,
	policy: Policy,
	nested = false,
	ancestors: string[] = []
) {
	if ( ! type ) {
		return 'unregistered';
	}
	if ( type.name === 'block-almanac/catalog' ) {
		return 'excluded';
	}
	if ( policy.registered && ! policy.registered.includes( type.name ) ) {
		return 'unregistered';
	}
	if ( ( policy.disabled || [] ).includes( type.name ) ) {
		return 'governed-out';
	}
	const hardAllowed = Object.hasOwn( policy, 'hardAllowed' )
		? policy.hardAllowed
		: policy.allowed;
	if (
		hardAllowed === false ||
		( Array.isArray( hardAllowed ) && ! hardAllowed.includes( type.name ) )
	) {
		return 'disallowed';
	}
	// Inserter visibility is not deactivation: required children remain composable.
	if (
		! nested &&
		( policy.hidden.includes( type.name ) ||
			type.supports?.inserter === false )
	) {
		return 'hidden';
	}
	if (
		! nested &&
		( policy.allowed === false ||
			( Array.isArray( policy.allowed ) &&
				! policy.allowed.includes( type.name ) ) )
	) {
		return 'disallowed';
	}
	if ( ! nested && ( type.parent?.length || type.ancestor?.length ) ) {
		return 'needs-context';
	}
	if (
		nested &&
		( policy.composition || ! policy.safe.includes( type.name ) ) &&
		type.parent?.length &&
		! type.parent.includes( ancestors.at( -1 )! )
	) {
		return 'needs-context';
	}
	if (
		nested &&
		( policy.composition || ! policy.safe.includes( type.name ) ) &&
		type.ancestor?.length &&
		! type.ancestor.some( ( name ) => ancestors.includes( name ) )
	) {
		return 'needs-context';
	}
	if ( ( policy.unavailable || [] ).includes( type.name ) ) {
		return 'provider-unavailable';
	}
	if (
		! policy.safe.includes( type.name ) &&
		! Object.hasOwn( policy.providers || {}, type.name )
	) {
		return 'unsupported';
	}
	if ( ! nested && ! policy.insertable( type.name ) ) {
		return 'unavailable-here';
	}
	return 'candidate';
}
function classify( types: DiscoveryType[], policy: Policy ): CoverageRow[] {
	return types.map( ( type ) => ( {
		name: type.name,
		title: typeof type.title === 'string' ? type.title : type.name,
		category: type.category || 'other',
		status: eligibility( type, policy ),
	} ) );
}
function diff< Item extends { id: string } >(
	saved: Item[],
	next: Item[]
): Changes {
	const before = new Map( saved.map( ( item ) => [ item.id, item ] ) );
	const after = new Map( next.map( ( item ) => [ item.id, item ] ) );
	return {
		added: next
			.filter( ( item ) => ! before.has( item.id ) )
			.map( ( item ) => item.id ),
		removed: saved
			.filter( ( item ) => ! after.has( item.id ) )
			.map( ( item ) => item.id ),
		changed: next
			.filter(
				( item ) =>
					before.has( item.id ) &&
					JSON.stringify( before.get( item.id ) ) !==
						JSON.stringify( item )
			)
			.map( ( item ) => item.id ),
	};
}
function patternEligibility(
	source: PatternSource,
	catalog: RegisteredPattern[] | null | undefined,
	postType: string | undefined
) {
	if ( source.status !== 'candidate' ) {
		return source.status;
	}
	if ( ! Array.isArray( catalog ) ) {
		return 'pattern-catalog-unavailable';
	}
	const pattern = catalog.find( ( item ) => item.name === source.name );
	if ( ! pattern ) {
		return 'pattern-unavailable';
	}
	if ( pattern.inserter === false ) {
		return 'pattern-hidden';
	}
	if (
		pattern.postTypes &&
		( ! Array.isArray( pattern.postTypes ) ||
			! pattern.postTypes.includes( postType! ) )
	) {
		return 'pattern-disallowed';
	}
	if ( pattern.templateTypes?.length ) {
		return 'pattern-needs-context';
	}
	return pattern.content === source.content
		? 'candidate'
		: 'pattern-source-changed';
}
interface LimitNode {
	innerBlocks?: LimitNode[];
}

function withinLimits( tree: LimitNode[] ) {
	let count = 0;
	function visit( nodes: LimitNode[], depth: number ): boolean {
		return nodes.every(
			( node ) =>
				depth <= 12 &&
				++count <= 64 &&
				visit( node.innerBlocks || [], depth + 1 )
		);
	}
	return visit( tree, 0 );
}

// Export a plain API object, not a read-only webpack module namespace.
export default {
	classify,
	eligibility,
	patternEligibility,
	diff,
	withinLimits,
};
