const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const enginePath = path.join(__dirname, '../assets/discovery.js');

test('discovery accounts for every registered block and respects authoring policy', () => {
	assert.ok(fs.existsSync(enginePath), 'Discovery engine must exist');
	const { classify } = require(enginePath);
	const types = [
		{ name: 'core/paragraph' }, { name: 'core/heading' },
		{ name: 'core/button', parent: ['core/buttons'] },
		{ name: 'plugin/widget' }, { name: 'core/quote', supports: { inserter: false } },
		{ name: 'block-almanac/catalog' }, { name: 'core/table' },
	];
	const rows = classify(types, {
		safe: ['core/paragraph', 'core/heading', 'core/button', 'core/quote', 'core/table'],
		allowed: ['core/paragraph', 'core/button', 'plugin/widget', 'core/quote', 'core/table'],
		hidden: ['core/table'],
		insertable: () => true,
	});
	assert.equal(rows.length, types.length);
	assert.deepEqual(rows.map((row) => row.status), [
		'candidate', 'disallowed', 'needs-context', 'unsupported', 'hidden', 'excluded', 'hidden',
	]);
});

test('refresh diffs are stable and never mutate the saved snapshot', () => {
	const { diff } = require(enginePath);
	assert.equal(typeof diff, 'function', 'Refresh comparison must exist');
	const saved = [{ id: 'paragraph', content: 'before' }, { id: 'quote', content: 'quote' }];
	const next = [{ id: 'paragraph', content: 'after' }, { id: 'image', content: 'image' }];
	assert.deepEqual(diff(saved, next), { added: ['image'], removed: ['quote'], changed: ['paragraph'] });
	assert.equal(saved[0].content, 'before');
	assert.deepEqual(diff(next, next), { added: [], removed: [], changed: [] });
});

test('fixture limits share one node budget across every top-level block', () => {
	const { withinLimits } = require(enginePath);
	assert.equal(typeof withinLimits, 'function', 'Shared fixture bounds must exist');
	const leaf = () => ({ name: 'core/paragraph', innerBlocks: [] });
	assert.equal(withinLimits(Array.from({ length: 64 }, leaf)), true);
	assert.equal(withinLimits(Array.from({ length: 65 }, leaf)), false);
	let nested = leaf();
	for (let i = 0; i < 12; i++) nested = { name: 'core/group', innerBlocks: [nested] };
	assert.equal(withinLimits([nested]), true, 'A leaf at depth 12 is accepted');
	assert.equal(withinLimits([{ name: 'core/group', innerBlocks: [nested] }]), false);
});
