import type { ClientInit, HandleClientError } from '@sveltejs/kit/hooks';
import { listenForClientErrors, reportClientError } from '#lib/analytics/clientErrors.js';

export const init: ClientInit = () => listenForClientErrors(window);

// App and framework errors, such as a 404 on navigation, are expected outcomes, not crashes.
export const handleError: HandleClientError = ({ kind }) => {
	if (kind === 'unknown') reportClientError('uncaught');
};
