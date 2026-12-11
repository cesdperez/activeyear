import { test, expect } from '@playwright/test';
import { gotoUpload, uploadSample } from './helpers.js';

test.beforeEach(async ({ page }) => {
	await page.addInitScript(() => {
		Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false });
	});
});

test('records usage events in order', async ({ page }) => {
	const payloads: string[] = [];
	await page.route('**/api/event', async (route) => {
		payloads.push(route.request().postData() ?? '');
		await route.fulfill({ status: 204 });
	});

	await uploadSample(page);
	await page.getByRole('button', { name: /Minimal/i }).click();
	await page.getByRole('button', { name: 'More stats' }).click();
	const download = page.waitForEvent('download');
	await page.getByRole('button', { name: /Download All Images/i }).click();
	await download;

	await expect
		.poll(() => payloads.map((payload) => JSON.parse(payload)), { timeout: 15000 })
		.toEqual([
			{ event: 'upload_success', value: '1-10' },
			{ event: 'sports_count', value: '6+' },
			{ event: 'theme_selected', value: 'minimalist' },
			{ event: 'more_stats_opened', value: '' },
			{ event: 'export', value: 'minimalist' }
		]);
	for (const payload of payloads) {
		expect(Object.keys(JSON.parse(payload)).sort()).toEqual(['event', 'value']);
	}
});

test('records upload errors', async ({ page }) => {
	const payloads: string[] = [];
	await page.route('**/api/event', async (route) => {
		payloads.push(route.request().postData() ?? '');
		await route.fulfill({ status: 204 });
	});

	await gotoUpload(page);
	await page.locator('input[type="file"]').setInputFiles({
		name: 'notes.txt',
		mimeType: 'text/plain',
		buffer: Buffer.from('notes')
	});
	await expect
		.poll(() => payloads.map((payload) => JSON.parse(payload)))
		.toEqual([{ event: 'upload_error', value: 'invalid-extension' }]);
});

test('records another Strava archive CSV as its own upload error', async ({ page }) => {
	const payloads: string[] = [];
	await page.route('**/api/event', async (route) => {
		payloads.push(route.request().postData() ?? '');
		await route.fulfill({ status: 204 });
	});

	await gotoUpload(page);
	await page.locator('input[type="file"]').setInputFiles({
		name: 'clubs.csv',
		mimeType: 'text/csv',
		buffer: Buffer.from('Club Name,Club Type\nRiders,cycling')
	});
	await expect
		.poll(() => payloads.map((payload) => JSON.parse(payload)))
		.toEqual([{ event: 'upload_error', value: 'strava-wrong-csv' }]);
});

test('records each kind of client error once, without its message', async ({ page }) => {
	const payloads: string[] = [];
	await page.route('**/api/event', async (route) => {
		payloads.push(route.request().postData() ?? '');
		await route.fulfill({ status: 204 });
	});

	await gotoUpload(page);
	// Errors thrown by evaluated code reach the page muted, like a cross-origin script, so dispatch the events.
	// Polling repeats them until the client hooks run, and repeats must not send again.
	await expect
		.poll(async () => {
			await page.evaluate(() => {
				window.dispatchEvent(new ErrorEvent('error', { error: new Error('private detail') }));
				window.dispatchEvent(new ErrorEvent('error', { message: 'Script error.', error: null }));
				void Promise.reject(new Error('private detail'));
			});
			return payloads
				.map((payload) => JSON.parse(payload))
				.sort((a, b) => a.value.localeCompare(b.value));
		})
		.toEqual([
			{ event: 'client_error', value: 'uncaught' },
			{ event: 'client_error', value: 'unhandled-rejection' }
		]);
});

test('records support link placements in order', async ({ page }) => {
	const payloads: string[] = [];
	await page.route('**/api/event', async (route) => {
		payloads.push(route.request().postData() ?? '');
		await route.fulfill({ status: 204 });
	});
	await page
		.context()
		.route('https://ko-fi.com/**', (route) => route.fulfill({ status: 200, body: '' }));

	await uploadSample(page);
	const download = page.waitForEvent('download');
	await page.getByRole('button', { name: /Download All Images/i }).click();
	await download;

	const exportPopup = page.waitForEvent('popup');
	await page
		.locator('#export-panel')
		.getByRole('link', { name: /Buy me a gel/i })
		.click();
	await (await exportPopup).close();
	const footerPopup = page.waitForEvent('popup');
	await page
		.getByRole('link', { name: /Buy me a gel/i })
		.last()
		.click();
	await (await footerPopup).close();

	await expect
		.poll(
			() =>
				payloads
					.map((payload) => JSON.parse(payload))
					.filter((payload) => payload.event === 'support_clicked'),
			{ timeout: 15000 }
		)
		.toEqual([
			{ event: 'support_clicked', value: 'export' },
			{ event: 'support_clicked', value: 'footer' }
		]);
});
