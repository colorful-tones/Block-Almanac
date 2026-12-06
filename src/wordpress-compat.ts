import { Placeholder as WordPressPlaceholder } from '@wordpress/components';
import type { ComponentProps, ComponentType, ReactNode } from 'react';

// WP components 44 declares label as string, but renders it directly as a React child
// (components/src/placeholder/index.tsx). Preserve the existing wordmark markup.
type PlaceholderProps = Omit<
	ComponentProps< typeof WordPressPlaceholder >,
	'label'
> & {
	label?: ReactNode;
};
export const Placeholder =
	WordPressPlaceholder as ComponentType< PlaceholderProps >;
