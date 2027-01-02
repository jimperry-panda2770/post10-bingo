'use strict';
// How to play: buttons that stay put, one line at the top and a picture for each step. And short messages that never cover a button.
const { test, expect, saved, sheet, feed, go, press, head } = require('./site.js'), { data, calling } = require('../samples.js');
const spots = page => sheet(page).locator('.foot').evaluate(f => [...f.children].map(e => { const b = e.getBoundingClientRect(); return [b.left, b.top, b.width].map(Math.round); }));
const around = async (page, n = 0) => { await page.locator('header [data-do=help]').click(); await press(page, 'Show me around'); for (let i = 0; i < n; i++) await press(page, 'Next'); };
const voice = page => page.addInitScript(() => { self.speechSynthesis.getVoices = () => [{ localService: true, lang: 'en-US', name: 'Made up' }]; }); // as on a phone with its own voice

test('every step has a picture, with Back and Next staying put', async ({ page, site }) => {
  await page.setViewportSize({ width: 390, height: 844 }); await site.open(page); await around(page); const was = await spots(page);
  for (let i = 1; i <= 5; i++) { expect(await spots(page), `step ${i}`).toEqual(was); await expect(sheet(page).locator('.foot p')).toHaveText(`${i} of 5`); expect(await sheet(page).locator('.walkpic > *').count(), `picture ${i}`).toBeGreaterThan(1); if (i < 5) await press(page, 'Next'); }
  await press(page, 'Back'); expect(await spots(page)).toEqual(was);
});
test('seeing it again changes nothing that is saved', async ({ page, site }) => { await site.open(page); const was = await saved(page); await around(page, 4); await press(page, 'Finish'); await expect(sheet(page)).toBeHidden(); expect(await saved(page)).toEqual(was); });
test('feedback opens over a step without losing it', async ({ page, site }) => {
  await site.open(page); await around(page, 2); await sheet(page).locator('.bar').getByRole('button', { name: 'Feedback' }).click(); await expect(feed(page)).toContainText('Screen: Walkthrough, step 3 of 5.'); await page.keyboard.press('Escape'); await expect(feed(page)).toBeHidden(); await expect(head(page)).toHaveText('Or be the caller');
});
for (const width of [320, 360, 390]) for (const text of ['normal', 'large', 'xl', 'xxl']) test(`the title and top buttons are on one line, ${width} wide, ${text} words`, async ({ page, site }) => {
  await voice(page); await page.setViewportSize({ width, height: 700 }); await site.open(page, data({ text })); await around(page);
  const bar = await sheet(page).locator('.bar').evaluate(b => { const t = b.querySelector('h2'), words = document.createRange(); words.selectNodeContents(t); const r = [...b.querySelectorAll('button')].filter(e => e.getClientRects().length).map(e => e.getBoundingClientRect()); return { text: document.documentElement.dataset.text, lines: words.getClientRects().length, cut: t.scrollWidth > t.clientWidth, buttons: r.length, rows: new Set(r.map(x => Math.round(x.top))).size, small: r.some(x => x.width < 44 || x.height < 44), inside: r.every(x => x.right <= innerWidth) }; });
  expect(bar).toEqual({ text, lines: 1, cut: false, buttons: 3, rows: 1, small: false, inside: true }); for (const name of ['Next', 'Back']) await expect(sheet(page).getByRole('button', { name, exact: true })).toBeInViewport({ ratio: 1 });
});
for (const [width, height] of [[320, 568], [390, 760], [844, 390], [820, 1180], [1440, 900]]) for (const text of ['normal', 'xxl']) test(`short messages never cover a button, ${width} by ${height}, ${text} words`, async ({ page, site }) => {
  await voice(page); await page.setViewportSize({ width, height }); const under = box => page.evaluate(b => { const m = document.querySelector(b).getBoundingClientRect(); return [...document.querySelectorAll('header button, .acts button, nav button')].filter(e => { const r = e.getBoundingClientRect(); return Math.min(r.right, m.right) - Math.max(r.left, m.left) > 2 && Math.min(r.bottom, m.bottom) - Math.max(r.top, m.top) > 2; }).map(e => e.innerText); }, box);
  for (const [what, game] of [['a video', data({ text })], ['the caller', calling({ text })]]) for (const to of ['card', 'caller']) {
    await site.open(page, game); await go(page, to); await page.evaluate(() => Kit.toast('Saved on this device')); await expect(page.locator('#ktoast')).toHaveClass('on'); await page.waitForTimeout(100); expect(await under('#ktoast'), `${what}, ${to}`).toEqual([]);
    if (to === 'card') { await page.evaluate(() => history.back()); await expect(page.locator('#backnote')).toHaveClass('on'); expect(await under('#backnote'), `${what}, Press back again`).toEqual([]); }
  }
});
