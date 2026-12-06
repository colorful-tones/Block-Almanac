import type { CatalogAttributes } from './types';
import { registerBlockType } from '@wordpress/blocks';
import type { BlockConfiguration } from '@wordpress/blocks';
import { createElement } from '@wordpress/element';
import metadata from '../block.json';
import Edit from './edit';
import BrandMark from './brand';
import './editor.css';

// PHP registers the metadata first; WordPress merges these client-only settings.
// The package signature incorrectly requires metadata fields again for this overload.
const clientSettings = {
	icon: createElement( BrandMark ),
	edit: Edit,
	save: () => null,
} satisfies Pick<
	BlockConfiguration< CatalogAttributes >,
	'icon' | 'edit' | 'save'
>;
registerBlockType< CatalogAttributes >(
	metadata.name,
	clientSettings as unknown as Parameters<
		typeof registerBlockType< CatalogAttributes >
	>[ 1 ]
);
