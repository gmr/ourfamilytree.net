// Essential checks of the public site in a real browser (technical audit, 7-8 Dec 2026). Run against the
// running server (http://localhost:8080/) or a static preview (…/preview/index.html). Read-only: it only
// clicks and types in the page. Exits non-zero if any check fails, so a deploy can be held back.
//   node essential.mjs <url> [min-records]
// Checks: the four pages load without script errors; records list (a minimum count, every row has an id);
// search (match, no match, cleared); record-type filters (Land off and back on); map (markers drawn,
// zoom in, reset); pop-ups (lettered marker, township circle: zoom below 500% then pop-up, keyboard Enter); Name Index "Open record".
import { chromium } from 'playwright';

const [url, minArg] = process.argv.slice(2);
if (!url) throw new Error('usage: node essential.mjs <url> [min-records]');
const MIN = Number(minArg || 1);
const exe = process.env.PW_EXECUTABLE; // e.g. /opt/pw-browsers/chromium where the bundled browser is elsewhere
const browser = await chromium.launch(exe ? { executablePath: exe } : { channel: process.env.PW_CHANNEL || 'chrome' });
const results = [];
const errors = [];
const check = async (name, fn) => {
  try { const note = await fn(); results.push({ name, ok: true, note: note || '' }); }
  catch (e) { results.push({ name, ok: false, note: String(e && e.message || e).slice(0, 300) }); }
};
const must = (cond, msg) => { if (!cond) throw new Error(msg); };

const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(1500);
const tab = async (p) => { await page.click(`a[data-page=${p}]`); await page.waitForTimeout(700); };
const popOpen = () => page.evaluate(() => { const p = document.getElementById('pop'); return !!p && !p.hidden; });
const popClose = async () => { await page.keyboard.press('Escape'); await page.waitForTimeout(250);
  await page.evaluate(() => { const p = document.getElementById('pop'); if (p && !p.hidden && typeof popHide === 'function') popHide(); }); };

await check('Map: markers drawn', async () => {
  const n = await page.evaluate(() => [...document.querySelectorAll('#map g.mk')].filter((g) => g.getClientRects().length).length);
  must(n >= 5, `only ${n} markers visible`); return `${n} markers`;
});
await check('Map: zoom in and reset', async () => {
  const lvl = () => page.evaluate(() => (document.querySelector('.zbar') || document.body).textContent.match(/\d+%/)?.[0]);
  const a = await lvl(); await page.click('#zin'); await page.waitForTimeout(700); const b = await lvl();
  must(a && b && a !== b, `zoom level did not change (${a} -> ${b})`);
  await page.click('#zreset'); await page.waitForTimeout(700); const c = await lvl();
  must(c === a, `reset gave ${c}, expected ${a}`); return `${a} -> ${b} -> ${c}`;
});
await check('Pop-up: township circle', async () => {
  // below 500% a count circle zooms in to its township; from 500% it opens the records pop-up (Michelle, 18 Dec 2026)
  for (let i = 0; i < 2; i++) { await page.click('#zin'); await page.waitForTimeout(600); }
  const pct = () => page.evaluate(() => Math.round(oftZoomPct()));
  const mk = await page.locator('#map g.mk.tm').filter({ visible: true }).first().getAttribute('data-mk');
  const z0 = await pct(); await page.locator(`#map g.mk.tm[data-mk="${mk}"]`).dispatchEvent('click'); await page.waitForTimeout(900);
  const z1 = await pct();
  must(!(await popOpen()), `township circle at ${z0}% opened a pop-up instead of zooming`);
  must(z1 >= 500, `township circle at ${z0}% zoomed to ${z1}%, expected 500% or more`);
  await page.locator(`#map g.mk.tm[data-mk="${mk}"]`).dispatchEvent('click'); await page.waitForTimeout(400);
  must(await popOpen(), `township pop-up did not open at ${z1}%`);
  const items = await page.evaluate(() => document.querySelectorAll('#pop li').length);
  must(items > 0, 'township pop-up lists no records'); await popClose(); return `${z0}% -> ${z1}%, then ${items} records listed`;
});
await check('Pop-up: lettered marker', async () => {
  const g = page.locator('#map g.mk.pin:not(.dim)').filter({ visible: true }).first();
  await g.dispatchEvent('click'); await page.waitForTimeout(400);
  must(await popOpen(), 'marker pop-up did not open'); await popClose();
});
await check('Pop-up: keyboard Enter on a marker', async () => {
  // reach a marker with the Tab key, as a keyboard user does
  await page.focus('#zreset'); let on = false;
  for (let i = 0; i < 200 && !on; i++) { await page.keyboard.press('Tab');
    on = await page.evaluate(() => !!document.activeElement.closest && !!document.activeElement.closest('#map g.mk')); }
  must(on, 'no marker reached with the Tab key');
  await page.keyboard.press('Enter'); await page.waitForTimeout(400);
  must(await popOpen(), 'Enter did not open the pop-up'); await popClose();
});
await page.click('#zreset').catch(() => {});

await tab('records');
const visRows = () => page.evaluate(() => [...document.querySelectorAll('#records tr.rec')].filter((r) => r.getClientRects().length).length);
let all = 0;
await check('Records: list shown, every row has a record id', async () => {
  all = await visRows();
  const noId = await page.evaluate(() => [...document.querySelectorAll('#records tr.rec')].filter((r) => r.getClientRects().length && !r.dataset.rid).length);
  must(all >= MIN, `${all} rows shown, expected at least ${MIN}`); must(noId === 0, `${noId} rows without a record id`);
  return `${all} rows`;
});
await check('Search: a name finds records', async () => {
  await page.fill('#rsq', 'Kent'); await page.waitForTimeout(700); const n = await visRows();
  must(n > 0 && n <= all, `search "Kent" showed ${n}`); return `${n} rows`;
});
await check('Search: no match shows nothing', async () => {
  await page.fill('#rsq', 'zzqxv'); await page.waitForTimeout(700); const n = await visRows();
  must(n === 0, `nonsense search showed ${n} rows`);
});
await check('Search: clearing restores the list', async () => {
  await page.fill('#rsq', ''); await page.waitForTimeout(700); const n = await visRows();
  must(n === all, `after clearing ${n} rows, expected ${all}`);
});
await check('Filters: Land off hides land records, on restores', async () => {
  const box = page.locator('#records input[data-src=landall]');
  await box.uncheck(); await page.waitForTimeout(700);
  const n = await visRows();
  const land = await page.evaluate(() => [...document.querySelectorAll('#records tr.rec')].filter((r) => r.getClientRects().length && /^\s*Land\b/.test((r.querySelector('td.t') || {}).textContent || '')).length);
  await box.check(); await page.waitForTimeout(700); const m = await visRows();
  must(n < all, `Land off still showed ${n} of ${all}`); must(land === 0, `${land} land rows still shown`);
  must(m === all, `Land on showed ${m}, expected ${all}`); return `${all} -> ${n} -> ${m}`;
});

await tab('names');
await check('Name Index: Open record shows the record', async () => {
  const b = page.locator('#names button.go').first();
  await b.evaluate((el) => { for (let d = el.closest('details'); d; d = d.parentElement.closest('details')) d.open = true; });
  await b.scrollIntoViewIfNeeded(); await b.click({ timeout: 5000 }); await page.waitForTimeout(600);
  const open = await page.evaluate(() => !!document.querySelector('.rdlg-ov') && document.querySelector('.rdlg-ov').getClientRects().length > 0);
  must(open, 'record pop-up did not open'); await page.keyboard.press('Escape');
});
await tab('about');
await check('Pages: no script errors', async () => { must(errors.length === 0, errors.slice(0, 3).join(' | ')); });

await browser.close();
const bad = results.filter((r) => !r.ok);
for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}${r.note ? '  (' + r.note + ')' : ''}`);
console.log(`${results.length - bad.length} of ${results.length} essential checks passed`);
process.exit(bad.length ? 1 : 0);
