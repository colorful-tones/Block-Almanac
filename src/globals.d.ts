import type { WordPressBridge, GenerationOptions, Snapshot } from './types';

type Discovery = typeof import( './runtime/discovery' ).default;
type Editor = { generate: ( options: GenerationOptions ) => Snapshot };
type Config = { safe: string[]; sample: string };

declare global {
	const wp: WordPressBridge;
	const BlockAlmanacConfig: Config;
	const BlockAlmanacDiscovery: Discovery;
	const BlockAlmanacEditor: Editor;
	interface Window {
		wp: WordPressBridge;
		BlockAlmanacConfig: Config;
		BlockAlmanacDiscovery: Discovery;
		BlockAlmanacEditor: Editor;
	}
}
