import { defineConfig } from 'vitest/config';

export default defineConfig( {
	test: {
		globals: true,
		environment: 'jsdom',
		include: [ 'tests/*.test.jsx' ],
	},
	oxc: { jsx: { runtime: 'automatic' } },
} );
