import { registerBlockType } from '@wordpress/blocks';
import { createElement } from '@wordpress/element';
import metadata from '../block.json';
import Edit from './edit';
import BrandMark from './brand';
import './editor.css';

registerBlockType( metadata.name, {
	icon: createElement( BrandMark ),
	edit: Edit,
	save: () => null,
} );
