import type { EventValue } from '#lib/constants/events.js';
import { track } from './track.js';

type ClientErrorValue = EventValue<'client_error'>;

/** Sends each client_error value at most once, so one broken page cannot flood the dataset. */
export function clientErrorReporter(send: (value: ClientErrorValue) => void) {
	const sent = new Set<ClientErrorValue>();
	let listening = false;

	function report(value: ClientErrorValue) {
		if (sent.has(value)) return;
		sent.add(value);
		send(value);
	}

	function listen(target: EventTarget) {
		if (listening) return;
		listening = true;
		target.addEventListener('error', (event) => {
			// Cross-origin scripts report "Script error." with no error, which we cannot act on.
			if ((event as ErrorEvent).error != null) report('uncaught');
		});
		target.addEventListener('unhandledrejection', () => report('unhandled-rejection'));
	}

	return { report, listen };
}

const reporter = clientErrorReporter((value) => track('client_error', value));

/** Records that the client hit an error, without its message or stack. */
export const reportClientError = reporter.report;
export const listenForClientErrors = reporter.listen;
