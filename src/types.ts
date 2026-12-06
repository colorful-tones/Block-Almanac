import type {
	Block,
	createBlocksFromInnerBlocksTemplate,
} from '@wordpress/blocks';

export type InnerBlocksTemplate = Parameters<
	typeof createBlocksFromInnerBlocksTemplate
>[ 0 ];

/** Data-only contracts shared by discovery, generation and the editor. */
export interface Specimen {
	id: string;
	name: string;
	title: string;
	category: string;
	content: string;
	source?: { kind: 'pattern'; name: string };
}

export interface CoverageRow {
	name: string;
	title: string;
	category: string;
	status: string;
	warnings?: string[];
}

export type Snapshot = {
	specimens: Specimen[];
	coverage: CoverageRow[];
};

export type CatalogAttributes = Snapshot & {
	includeStyles: boolean;
	includeVariations: boolean;
	showTokens: boolean;
	enableCategoryFilters: boolean;
};

export interface GenerationOptions {
	includeStyles?: boolean;
	includeVariations?: boolean;
	clientId?: string;
}

export interface Changes {
	added: string[];
	removed: string[];
	changed: string[];
}

export interface DiscoveryType {
	name: string;
	title?: unknown;
	category?: string;
	parent?: string[];
	ancestor?: string[];
	supports?: { inserter?: boolean };
}

export interface Provider {
	attributes?: Record< string, unknown > | null;
	innerBlocks?: InnerBlocksTemplate;
}

export type AllowedBlocks = boolean | string[];

export interface Policy {
	safe: string[];
	providers?: Record< string, Provider >;
	registered?: string[];
	disabled?: string[];
	unavailable?: string[];
	allowed?: AllowedBlocks;
	hardAllowed?: AllowedBlocks;
	hidden: string[];
	composition?: boolean;
	insertable: ( name: string ) => boolean;
}

export interface PatternSource {
	name: string;
	title: string;
	content: string;
	status: string;
}

export interface RegisteredPattern {
	name: string;
	content: string;
	inserter?: boolean;
	postTypes?: string[];
	templateTypes?: string[];
}

/** Only fields read from general WordPress block attributes during normalization. */
export interface FixtureAttributes extends Record< string, unknown > {
	metadata?: { bindings?: unknown };
	style?: Record< string, unknown >;
}

export type FixtureBlock = Block;

/** PHP's data-only extension to WordPress editor settings. */
export interface IntegrationSettings {
	providers?: Record< string, Provider >;
	registered?: string[];
	disabled?: string[];
	unavailable?: string[];
	allowed?: AllowedBlocks;
	patterns?: PatternSource[];
}

export interface EditorSettings {
	allowedBlockTypes?: AllowedBlocks;
	blockAlmanac?: IntegrationSettings;
	__experimentalBlockPatterns?: RegisteredPattern[];
}

/** Minimal store bridge for global APIs; no new WordPress runtime dependency. */
export interface WordPressBridge {
	blocks: typeof import( '@wordpress/blocks' );
	data: {
		select: {
			( store: 'core/block-editor' ): {
				getBlockRootClientId: ( clientId: string ) => string | null;
				getSettings: () => EditorSettings;
				canInsertBlockType: (
					name: string,
					root: string | null
				) => boolean;
			};
			( store: 'core/preferences' ):
				| {
						get: (
							scope: 'core',
							key: 'hiddenBlockTypes'
						) => string[] | undefined;
				  }
				| undefined;
			( store: 'core/editor' ):
				| {
						getEditorSettings?: () => EditorSettings;
						getCurrentPostType?: () => string;
				  }
				| undefined;
			( store: 'core/blocks' ): {
				getBlockStyles: (
					name: string
				) => { name: string; label: string }[] | undefined;
			};
			( store: 'core' ):
				| {
						hasFinishedResolution?: (
							selector: 'getBlockPatterns',
							args: []
						) => boolean;
						getBlockPatterns?: () => RegisteredPattern[];
				  }
				| undefined;
		};
		dispatch?: ( store: 'core/editor' ) =>
			| {
					setIsInserterOpened?: ( options: {
						tab: 'patterns';
					} ) => void;
			  }
			| undefined;
	};
}
