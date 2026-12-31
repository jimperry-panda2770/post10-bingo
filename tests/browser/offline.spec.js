'use strict';
// Offline use, the service worker and installing.
const fs = require('node:fs'), { test, expect, FOLDER, saved, sheet, feed, go, square, more } = require('./site.js'), { data, marks } = require('../samples.js'), { offlineFiles } = require('../../scripts/project.js');

test('every file is kept on the device, in this app’s own folder', async ({ page, site }) => {
  await site.open(page); await site.ready(page); const state = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready, names = await caches.keys(), kept = []; for (const n of names) for (const q of await (await caches.open(n)).keys()) kept.push(new URL(q.url).pathname); return { scope: new URL(r.scope).pathname, names, kept: kept.sort() }; });
  expect(state.scope).toBe(`/${FOLDER}/`); expect(state.names).toEqual([`post10-bingo-${site.app.version}`]); expect(state.kept).toEqual(offlineFiles(fs.readFileSync(`${site.root}/sw.js`, 'utf8')).map(f => `/${FOLDER}/${f === './' ? '' : f}`).sort());
});

test('without a signal it opens, saves, calls words, and shows every screen', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); await context.setOffline(true); await page.reload(); await square(page, 7).click(); await page.reload(); expect((await saved(page)).marks).toEqual(marks(0, 1, 7)); await go(page, 'caller'); await page.getByRole('button', { name: 'Call next word' }).click(); expect((await saved(page)).called).toHaveLength(1);
  for (const name of ['New game', 'Your name', /^Settings/, 'Share this app', 'Feedback and rating', 'Put it on your phone', /^What’s new/, 'About this app']) { await more(page, name); await expect((name === 'Feedback and rating' ? feed(page) : sheet(page)).locator('h2')).toBeVisible(); await page.keyboard.press('Escape'); }
  const second = await context.newPage(); await second.goto(`${site.url}?from=home`); await expect(second.locator('nav')).toBeVisible(); expect(await page.evaluate(async () => (await Promise.all(['qr.svg', 'icon-512.png', 'icon-180.png'].map(f => fetch(f)))).every(r => r.ok))).toBe(true);
});

test('a backup can be saved and brought back without a signal', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); await context.setOffline(true); await page.reload(); const backups = async () => { await more(page, /^Settings/); await sheet(page).locator('summary', { hasText: 'Backup' }).click(); }; await backups(); const [file] = await Promise.all([page.waitForEvent('download'), sheet(page).getByRole('button', { name: 'Save a backup' }).click()]), text = fs.readFileSync(await file.path());
  await page.keyboard.press('Escape'); await square(page, 7).click(); await backups(); await sheet(page).locator('input[type=file]').setInputFiles({ name: 'b.json', mimeType: 'application/json', buffer: text }); await expect(page.locator('#ktoast')).toHaveText('Your backup is back.'); expect(await saved(page)).toEqual(data());
});

test('Chromium says the app can be installed', async ({ page, context, site }) => {
  await site.open(page); await site.ready(page); const tools = await context.newCDPSession(page), { errors, data: text } = await tools.send('Page.getAppManifest'); expect(errors).toEqual([]); expect(JSON.parse(text).name).toBe('Post 10 Bingo');
  const { installabilityErrors } = await tools.send('Page.getInstallabilityErrors'); expect(installabilityErrors.map(e => e.errorId).filter(id => id !== 'in-incognito')).toEqual([]); // tests always run in a private window
});

test('nothing is loaded from outside the app’s folder', async ({ page, site }) => { const asked = []; page.on('request', r => { if (r.url().startsWith('http')) asked.push(new URL(r.url()).pathname); }); await site.open(page); await site.ready(page); expect(asked.length).toBeGreaterThan(5); expect(asked.filter(p => !p.startsWith(`/${FOLDER}/`))).toEqual([]); });
