import type { Snapshot } from './types';

type Review = { pending: Snapshot; options: string } | null;
type ReviewAction =
	| { type: 'generate'; pending: Snapshot; options: string }
	| { type: 'options' };

/**
 * Review data is ephemeral; option changes and closing discard it.
 *
 * @param {Object|null} state  Current review.
 * @param {Object}      action Review transition.
 * @return {Object|null} Next review.
 */
export function reviewReducer( state: Review, action: ReviewAction ): Review {
	if ( action.type === 'generate' ) {
		return { pending: action.pending, options: action.options };
	}
	if ( action.type === 'options' ) {
		return null;
	}
	return state;
}
