import { describe, expect, it, vi } from 'vitest';
import { clientErrorReporter } from './clientErrors.js';

function errorEvent(error: unknown) {
	return Object.assign(new Event('error'), { error });
}

function setup() {
	const send = vi.fn();
	const target = new EventTarget();
	const reporter = clientErrorReporter(send);
	reporter.listen(target);
	return { send, target, reporter };
}

describe('client error reporting', () => {
	it('sends each value once per page load', () => {
		const { send, reporter } = setup();
		reporter.report('export-failed');
		reporter.report('export-failed');
		reporter.report('export-fonts');
		expect(send.mock.calls).toEqual([['export-failed'], ['export-fonts']]);
	});

	it('reports uncaught errors and unhandled rejections from the window', () => {
		const { send, target } = setup();
		target.dispatchEvent(errorEvent(new Error('boom')));
		target.dispatchEvent(errorEvent(new Error('again')));
		target.dispatchEvent(new Event('unhandledrejection'));
		expect(send.mock.calls).toEqual([['uncaught'], ['unhandled-rejection']]);
	});

	it('ignores cross-origin script errors, which carry no error', () => {
		const { send, target } = setup();
		target.dispatchEvent(errorEvent(null));
		expect(send).not.toHaveBeenCalled();
	});

	it('adds its window listeners only once', () => {
		const { target, reporter } = setup();
		const addEventListener = vi.spyOn(target, 'addEventListener');
		reporter.listen(target);
		expect(addEventListener).not.toHaveBeenCalled();
	});
});
