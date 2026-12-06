const path = require( 'node:path' );
const wordpress = require( '@wordpress/scripts/config/webpack.config' );

// Keep WordPress's editor dependency extraction, CSS/font pipeline and TS Babel support.
const editor = {
	...wordpress,
	entry: { index: path.resolve( __dirname, 'src/index.ts' ) },
};

// These existing script URLs/handles have no module loader or extra runtime dependency.
// Never clean assets/: it also contains handwritten CSS, media and font licenses.
const adapters = [ 'discovery', 'generator', 'navigation' ].map( ( name ) => ( {
	mode: wordpress.mode,
	target: wordpress.target,
	devtool: wordpress.devtool,
	entry: path.resolve( __dirname, `src/runtime/${ name }.ts` ),
	resolve: wordpress.resolve,
	module: wordpress.module,
	optimization: {
		...wordpress.optimization,
		splitChunks: false,
		runtimeChunk: false,
	},
	output: {
		path: path.resolve( __dirname, 'assets' ),
		filename: `${ name }.js`,
		clean: false,
		...( name === 'discovery' && {
			library: {
				name: 'BlockAlmanacDiscovery',
				type: 'umd',
				export: 'default',
			},
			globalObject: "typeof window === 'undefined' ? globalThis : window",
		} ),
	},
} ) );

module.exports = [ editor, ...adapters ];
