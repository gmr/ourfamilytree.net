// Personal-name check (Preview 9.16, Michelle 8 Dec 2026: "Verify that the name recognition procedure works when new
// records are added"). Read-only. Opens the Records page of a running site or static preview and lists every phrase that
// looks like a personal name but is not shown in bold. Kent/Kint/Kindt names are found by pattern; other people are bolded
// only when their name is in PN_ASSOC (frontend/app.js), so a new record that names someone new shows up here.
//   node names_check.mjs <url> [--strict] [--test-row "text"]
// --test-row adds one temporary row with that text to the page before checking (a procedure test; nothing is saved).
// Run after every data batch (maintenance standard 5) and in the GitHub snapshot job on today's records. A reported
// phrase is either a name to add to PN_ASSOC, or a phrase reviewed as not a record name: add it to
// tools/names_check_reviewed.txt (one per line) so it is not reported again. --strict exits non-zero when any
// unreviewed phrase is found; without it the list is a report only.
import { chromium } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const url = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--test-row');
if (!url) throw new Error('usage: node names_check.mjs <url> [--strict]');
const strict = args.includes('--strict');
const ti = args.indexOf('--test-row');
const testRow = ti >= 0 ? args[ti + 1] : '';
const here = path.dirname(fileURLToPath(import.meta.url));
const revFile = path.join(here, '..', 'names_check_reviewed.txt');
const reviewed = new Set(fs.existsSync(revFile) ? fs.readFileSync(revFile, 'utf8').split('\n').map((l) => l.replace(/#.*/, '').trim()).filter(Boolean) : []);

const exe = process.env.PW_EXECUTABLE;
const browser = await chromium.launch(exe ? { executablePath: exe } : { channel: process.env.PW_CHANNEL || 'chrome' });
const page = await browser.newPage({ viewport: { width: 1400, height: 1000 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(1500);
const tab = await page.$('a[data-page=records]');
if (tab) { await tab.click(); await page.waitForTimeout(2500); }

if (testRow) {
  await page.evaluate((txt) => { const tr = document.querySelector('#records tr[data-rid]'); if (!tr) return;
    const t = tr.cloneNode(true); t.dataset.rid = 'TEST-ROW'; const cells = [...t.querySelectorAll('td')].sort((a, b) => b.textContent.length - a.textContent.length);
    cells[0].textContent = txt; tr.parentNode.insertBefore(t, tr); }, testRow);
  await page.waitForTimeout(500);
  console.log('test row, shown in bold: ' + JSON.stringify(await page.evaluate(() => [...document.querySelectorAll('#records tr[data-rid="TEST-ROW"] b.pn')].map((e) => e.textContent))));
}
const found = await page.evaluate(() => {
  const root = document.getElementById('records');
  if (!root) return { error: 'no #records' };
  // given names: first words of names already in bold, plus common ones and written abbreviations
  const G = new Set(['John', 'William', 'James', 'Thomas', 'Samuel', 'Joseph', 'Peter', 'Abraham', 'Isaac', 'Jacob', 'David',
    'Daniel', 'George', 'Henry', 'Richard', 'Robert', 'Mary', 'Sarah', 'Elizabeth', 'Ann', 'Hannah', 'Margaret', 'Catherine',
    'Jane', 'Martha', 'Benjamin', 'Nathaniel', 'Stephen', 'Moses', 'Aaron', 'Elias', 'Edward', 'Charles', 'Andrew', 'Matthew',
    'Nicholas', 'Philip', 'Michael', 'Cornelius', 'Hendrick', 'Johannes', 'Garret', 'Simeon', 'Josiah', 'Ebenezer', 'Jonathan',
    'Timothy', 'Silas', 'Caleb', 'Joshua', 'Lewis', 'Jonas', 'Rachel', 'Phebe', 'Abigail', 'Susannah', 'Lydia', 'Eunice']);
  root.querySelectorAll('b.pn').forEach((e) => { const t = e.textContent.trim().split(/[\s,&]+/)[0]; if (/^[A-Z][a-z]{2,}$/.test(t)) G.add(t); });
  const ABB = 'Wm|Jno|Saml|Benj|Jas|Thos|Geo|Chas|Robt|Richd|Danl|Jos|Nathl|Eliz|Edwd|Steph|Jona';
  const given = '(?:' + [...G].join('|') + '|(?:' + ABB + ')\\.?)';
  const NOT = '(?:Kent|Kint|Kindt|Kendt|Co|County|Twp|Township|Jr|Sr|Esq|River|Street|Road|Lot|Book|Church|Mill|Mills|Town|Twps|Term|Camp|Archives|Tax|Pension|Returned)';
  const fwd = new RegExp('\\b' + given + '(?:\\s+(?:[A-Z]\\.|[A-Z][a-z]+))?\\s+(?!' + NOT + '\\b)[A-Z][a-z’\'A-Z-]+\\b', 'g');
  const inv = new RegExp('\\b(?!(?:Kent|Kint|Kindt|Kendt)\\b)[A-Z][a-z]+,\\s+' + given + '\\b', 'g');
  const out = {};
  const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const pe = n.parentElement;
    if (!pe || pe.closest('b,strong,a,button,select,option,label,summary,.tbg,th,h2,h3,h4,.dsrc')) continue;
    const s = n.nodeValue;
    let row = pe.closest('tr');
    if (row && !row.dataset.rid && row.previousElementSibling) row = row.previousElementSibling;
    const rid = (row && row.dataset.rid) || '';
    for (const rx of [fwd, inv]) {
      rx.lastIndex = 0; let m;
      while ((m = rx.exec(s))) {
        const k = m[0];
        (out[k] = out[k] || { n: 0, rid, ctx: s.slice(Math.max(0, m.index - 50), m.index + k.length + 30).replace(/\s+/g, ' ') }).n++;
      }
    }
  }
  return { out, rows: root.querySelectorAll('tr[data-rid]').length, bold: root.querySelectorAll('b.pn').length };
});
await browser.close();
if (found.error) { console.error(found.error); process.exit(2); }
const keys = Object.keys(found.out).filter((k) => !reviewed.has(k)).sort();
console.log(`names check: ${found.rows} record rows, ${found.bold} names in bold, ${keys.length} name-like phrases not in bold and not reviewed, ${errors.length} page errors`);
for (const k of keys) { const v = found.out[k]; console.log(`  ${k}  (x${v.n}; record ${v.rid || '?'}): …${v.ctx}…`); }
if (strict && (keys.length || errors.length)) process.exit(1);
