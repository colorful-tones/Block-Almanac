/* Shared policy engine: no editor dependencies, also exercised by node:test. */
(function (root, factory) {
	if (typeof module === 'object' && module.exports) module.exports = factory();
	else root.BlockAlmanacDiscovery = factory();
})(typeof window === 'undefined' ? globalThis : window, function () {
	'use strict';
	function classify(types, policy) {
		return types.map(function (type) {
			let status = 'candidate';
			if (type.name === 'block-almanac/catalog') status = 'excluded';
			else if (policy.allowed === false || (Array.isArray(policy.allowed) && !policy.allowed.includes(type.name))) status = 'disallowed';
			else if (policy.hidden.includes(type.name) || type.supports?.inserter === false) status = 'hidden';
			else if (type.parent?.length || type.ancestor?.length) status = 'needs-context';
			else if (!policy.safe.includes(type.name)) status = 'unsupported';
			else if (!policy.insertable(type.name)) status = 'unavailable-here';
			return { name: type.name, title: typeof type.title === 'string' ? type.title : type.name, category: type.category || 'other', status: status };
		});
	}
	function diff(saved, next) {
		const before = new Map(saved.map((item) => [item.id, item]));
		const after = new Map(next.map((item) => [item.id, item]));
		return {
			added: next.filter((item) => !before.has(item.id)).map((item) => item.id),
			removed: saved.filter((item) => !after.has(item.id)).map((item) => item.id),
			changed: next.filter((item) => before.has(item.id) && JSON.stringify(before.get(item.id)) !== JSON.stringify(item)).map((item) => item.id),
		};
	}
	function withinLimits(tree) {
		let count = 0;
		function visit(nodes, depth) {
			return nodes.every((node) => depth <= 12 && ++count <= 64 && visit(node.innerBlocks || [], depth + 1));
		}
		return visit(tree, 0);
	}
	return { classify: classify, diff: diff, withinLimits: withinLimits };
});
