const wordpress = require( '@wordpress/scripts/config/eslint.config.cjs' );

module.exports = [
	{ ignores: [ '.ai/**', 'build/**', 'node_modules/**', 'vendor/**' ] },
	...wordpress,
	{
		files: [ 'assets/*.js', 'tests/editor-workflow.js' ],
		languageOptions: {
			globals: {
				wp: 'readonly',
				BlockAlmanacConfig: 'readonly',
				BlockAlmanacDiscovery: 'readonly',
				BlockAlmanacEditor: 'readonly',
			},
		},
	},
	{
		files: [ 'assets/discovery.js' ],
		languageOptions: {
			globals: { define: 'readonly', module: 'readonly' },
		},
	},
];
