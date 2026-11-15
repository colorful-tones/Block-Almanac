/**
 * Review data is ephemeral; option changes and closing discard it.
 *
 * @param {Object|null} state  Current review.
 * @param {Object}      action Review transition.
 * @return {Object|null} Next review.
 */
function reviewReducer( state, action ) {
	if ( action.type === 'generate' ) {
		return { pending: action.pending, options: action.options };
	}
	if ( action.type === 'options' ) {
		return null;
	}
	return state;
}
module.exports = { reviewReducer };
