const wordpress = require( '@wordpress/scripts/config/eslint.config.cjs' );

module.exports = [
	{
		ignores: [
			'.ai/**',
			'build/**',
			'assets/*.js',
			'node_modules/**',
			'vendor/**',
		],
	},
	...wordpress,
	// wp-scripts 37's recommended config includes its TypeScript parser/rules.
	{
		files: [ 'src/**/*.{ts,tsx}' ],
		rules: {
			'@typescript-eslint/no-explicit-any': 'error',
			'@typescript-eslint/ban-ts-comment': [
				'error',
				{
					'ts-expect-error': true,
					'ts-ignore': true,
					'ts-nocheck': true,
					'ts-check': false,
				},
			],
		},
	},
	{
		files: [ 'tests/editor-workflow.js' ],
		languageOptions: {
			globals: {
				wp: 'readonly',
				BlockAlmanacConfig: 'readonly',
				BlockAlmanacDiscovery: 'readonly',
				BlockAlmanacEditor: 'readonly',
			},
		},
	},
];
