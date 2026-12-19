// FILE: verify/states.mts
//
//   npm run verify:states
//
// EVERY STATE SAYS WHAT HAPPENED AND WHAT TO DO (2026-11-29).
//
// The last batch of the Impeccable review. A screen is not finished when it
// works; it is finished when the four or five ways it can fail each say
// something true and leave the reader somewhere. On a site whose whole claim
// is that it refuses rather than guesses, the refusal IS the product.
//
// What every non-working state has to do, and what is checked:
//
//   1. SAY SOMETHING. A blank panel is the worst outcome: the reader cannot
//      tell a failure from a slow network from an empty answer.
//   2. NOT LIE ABOUT A FIGURE. Nought is a claim that the company reported
//      nought. A state that cannot produce a figure says so in words.
//   3. LEAVE A WAY ON. A dead end is a state with no control in it: no
//      retry, no back, no link, nothing to press.
//   4. NOT SHOUT. The same sentence-case rule as everywhere else -- a
//      failure is not more important for being in capitals.
//
// AND THE LOADING CARD, which is a state too: its two beats must not make the
// modal jump, and the statement and its reason keep their 24px and 15px slots
// (Nihar, 29 November and 19 December 2026).
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium, type BrowserContext, type Page } from 'playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..').split(path.sep).join('/');
const OUT = path.join(HERE, 'out');
const PORT = 8900 + Math.floor(Math.random() * 90);
const SHOTS = process.argv.includes('--shots');

let problems = 0;
const say = (line: string) => console.log(`  ${line}`);
const fail = (line: string) => {
  problems++;
  console.log(`  PROBLEM: ${line}`);
};

fs.mkdirSync(OUT, { recursive: true });

const { paperPayload, paperIndexSeries, PAPER_TICKER } = await import(
  `file:///${REPO}/verify/fixtures/paperCompany.mts`
);

const child = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vite', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'],
  { cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32' }
);
await new Promise<void>((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('vite did not start within 60s')), 60_000);
  child.stdout?.on('data', (d) => {
    if (/ready in|Local/i.test(String(d))) {
      clearTimeout(t);
      resolve();
    }
  });
  child.on('error', reject);
});
const BASE = `http://127.0.0.1:${PORT}`;

console.log('\n=== every state says what happened and what to do ===');
const browser = await chromium.launch({ headless: true });

/** What a reader is actually given on this screen right now. */
async function readState(page: Page) {
  return (await page.evaluate(`(() => {
    const main = document.querySelector('main') || document.body;
    const text = (main.innerText || '').replace(/\\s+/g, ' ').trim();
    // Anything a reader could press or follow, inside the main area.
    let controls = 0;
    for (const el of main.querySelectorAll('button, a[href], input, select, [role="button"], [role="tab"]')) {
      const r = el.getBoundingClientRect();
      if (r.width > 8 && r.height > 8) controls++;
    }
    // A bare nought standing where a figure belongs.
    const noughts = [];
    for (const el of main.querySelectorAll('*')) {
      if (el.children.length) continue;
      const t = (el.textContent || '').trim();
      if (!/^(0|0\\.0|0\\.00|0%|0\\.0%)$/.test(t)) continue;
      // NOT A NOUGHT INSIDE A SENTENCE. "0 companies match your criteria" is
      // a true count of search results and perfectly good English; a lone 0
      // in a cell is a claim the company reported nought. The difference is
      // whether the nought is the whole of what its parent says.
      const parent = (el.parentElement && el.parentElement.textContent || '').trim();
      if (parent !== t) continue;
      noughts.push(t);
    }
    // Shouted words, the same rule as verify:case.
    const caps = [];
    for (const el of main.querySelectorAll('*')) {
      if (el.children.length) continue;
      const t = (el.textContent || '').trim();
      if (t.length < 4) continue;
      const words = t.split(' ').filter((w) => /[A-Za-z]/.test(w));
      let run = 0;
      for (const w of words) {
        const L = w.replace(/[^A-Za-z]/g, '');
        run = L.length >= 3 && L === L.toUpperCase() ? run + 1 : 0;
        if (run >= 2) { caps.push(t.slice(0, 32)); break; }
      }
    }
    // THE WHOLE TEXT IS MATCHED, and only the EXCERPT is trimmed. Slicing
    // before the match meant the screener's "No company in the universe
    // satisfies every filter" -- which sits well below its header blurb --
    // was never looked at, and the check reported it missing.
    return { text, excerpt: text.slice(0, 120), words: text.split(' ').length, controls, noughts, caps };
  })()`)) as any;
}

/** One state, checked against the four things every state owes a reader. */
async function checkState(page: Page, name: string, expect: RegExp) {
  const s = await readState(page);
  if (s.words < 4) {
    fail(`${name}: the screen says almost nothing (${s.words} words) — a reader cannot tell this from a blank page`);
    return;
  }
  if (!expect.test(s.text)) {
    fail(`${name}: nothing on the screen matches ${expect} — it says "${s.excerpt}…"`);
    return;
  }
  if (!s.controls) {
    fail(`${name}: there is nothing to press — no retry, no way back, no link out`);
    return;
  }
  if (s.noughts.length) {
    fail(`${name}: ${s.noughts.length} figure(s) read as nought, which is a claim the company reported nought`);
    return;
  }
  if (s.caps.length) {
    fail(`${name}: the state shouts — ${s.caps.slice(0, 2).map((t: string) => `"${t}"`).join(', ')}`);
    return;
  }
  say(`${name}: says what happened, ${s.controls} things to press, no bare noughts`);
}

/** Fresh context with the routes a given state needs. */
async function openWith(routes: (ctx: BrowserContext) => Promise<void>, width = 1440) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 } });
  await routes(ctx);
  return { ctx, page: await ctx.newPage() };
}

// ---- 1. THE COMPANY PAGE, WHEN THE REQUEST FAILS ----------------------
{
  const { ctx, page } = await openWith(async (c) => {
    await c.route('**/api/**', (r) => r.fulfill({ status: 500, contentType: 'application/json', body: '{}' }));
  });
  try {
    await page.goto(`${BASE}/company/${PAPER_TICKER}/overview`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2600);
    await checkState(page, 'the company page, request failing', /could not|unavailable|nothing to show|try again/i);
    if (SHOTS) await page.screenshot({ path: path.join(OUT, 'state-error.png') }).catch(() => {});
  } finally {
    await ctx.close();
  }
}

// ---- 2. THE COMPANY PAGE, OFFLINE -------------------------------------
//
// Not the same as a 500: the request never lands at all, and a page that
// handles one and not the other leaves a reader on a blank screen.
{
  const { ctx, page } = await openWith(async (c) => {
    await c.route('**/api/**', (r) => r.abort('internetdisconnected'));
  });
  try {
    await page.goto(`${BASE}/company/${PAPER_TICKER}/overview`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2600);
    await checkState(page, 'the company page, offline', /could not|unavailable|nothing to show|try again|connection/i);
  } finally {
    await ctx.close();
  }
}

// ---- 3. THE SCREENER, WITH A TABLE THAT ANSWERS WITH NOTHING ----------
{
  const { ctx, page } = await openWith(async (c) => {
    await c.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    await c.route('**/api/screener*', (r) =>
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ rows: [] }) })
    );
  });
  try {
    await page.goto(`${BASE}/screener`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2600);
    await checkState(page, 'the screener, nothing in the table', /no company|nothing to screen|satisfies/i);
  } finally {
    await ctx.close();
  }
}

// ---- 4. THE SCREENER, WHEN THE TABLE IS NOT DEPLOYED ------------------
{
  const { ctx, page } = await openWith(async (c) => {
    await c.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    await c.route('**/api/screener*', (r) => r.fulfill({ status: 404, contentType: 'application/json', body: '{}' }));
  });
  try {
    await page.goto(`${BASE}/screener`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2600);
    await checkState(page, 'the screener, no table deployed', /no table|nothing to screen|unavailable|no company/i);
  } finally {
    await ctx.close();
  }
}

// ---- 5. THE OVERVIEW'S HEADLINES, WHEN THERE ARE NONE ------------------
{
  const { ctx, page } = await openWith(async (c) => {
    await c.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    await c.route('**/api/company*', (r) =>
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(paperPayload()) })
    );
    await c.route('**/api/marketIndex*', (r) =>
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(paperIndexSeries()) })
    );
    await c.route('**/api/news*', (r) =>
      r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ items: [] }) })
    );
  });
  try {
    await page.goto(`${BASE}/company/${PAPER_TICKER}/overview`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(3000);
    const ticker = await page.evaluate(
      `(() => { const el = document.querySelector('[data-news-ticker]'); return el ? { state: el.getAttribute('data-news-ticker'), text: (el.textContent||'').trim().slice(0,80) } : null; })()`
    );
    const t = ticker as any;
    if (!t) fail('the headlines, none found: the row is not on the page at all');
    else if (t.state !== 'empty') fail(`the headlines, none found: the row reads "${t.state}" rather than saying there are none`);
    else if (!/no recent headlines/i.test(t.text)) fail(`the headlines, none found: it says "${t.text}"`);
    else say('the headlines, none found: says there are none rather than showing an empty row');
  } finally {
    await ctx.close();
  }
}

// ---- 6. THE LOADING CARD -----------------------------------------------
//
// A state of its own. Two rules hold it (Nihar, 29 November and 19 December
// 2026): the statement is set in the 24px ink slot and its reason in the 15px
// slot under it, and the card does not jump when the reason appears. The
// reason is measured hidden first and shown later, so a card that printed
// both at once fails as well as one that moved.
{
  const { ctx, page } = await openWith(async (c) => {
    await c.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
    await c.route('**/api/company*', async (r) => {
      await new Promise((res) => setTimeout(res, 8000));
      await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(paperPayload()) });
    });
  });
  try {
    await page.goto(BASE, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1500);
    for (let i = 0; i < 4; i++) {
      if (await page.getByPlaceholder(/Apple, Reliance/i).isVisible().catch(() => false)) break;
      await page.getByRole('button', { name: /value a listed company/i }).first().click({ timeout: 3_000 }).catch(() => {});
      await page.waitForTimeout(600);
    }
    await page.getByPlaceholder(/Apple, Reliance/i).fill(PAPER_TICKER).catch(() => {});
    await page.waitForTimeout(500);
    page.getByRole('button', { name: /^build model$/i }).locator('visible=true').first().click({ timeout: 10_000 }).catch(() => {});

    const measure = `(() => {
      const area = document.querySelector('[data-build-card-area]');
      const card = document.querySelector('[data-loading-card]');
      const statement = document.querySelector('[data-statement]');
      const reason = document.querySelector('[data-reason]');
      return {
        h: area ? Math.round(area.getBoundingClientRect().height) : 0,
        card: card ? Math.round(card.getBoundingClientRect().height) : 0,
        statementSize: statement ? parseFloat(getComputedStyle(statement).fontSize) : 0,
        reasonSize: reason ? parseFloat(getComputedStyle(reason).fontSize) : 0,
        reasonShown: !!reason && reason.getClientRects().length > 0 && getComputedStyle(reason).visibility === 'visible',
        stages: ((document.querySelector('[role="dialog"]')?.innerText) || '').match(/Reading the filings/g)?.length || 0,
      };
    })()`;
    await page.waitForTimeout(1900);
    const before: any = await page.evaluate(measure);
    await page.waitForTimeout(2800);
    const after: any = await page.evaluate(measure);

    if (!before.h || !before.statementSize || !after.reasonShown) {
      fail('the loading card: it never appeared with its reason, so none of it was measured');
    } else {
      if (before.reasonShown) {
        fail('the loading card: the reason is shown with the statement, not a beat after it');
      } else {
        say('the loading card: the statement first, its reason a beat later');
      }
      // THE CARD AS WELL AS THE AREA. The area has a floor, so a card that
      // grows inside it reads as still while the guarantee is gone: on a
      // longer card or a narrower screen the same growth moves the modal.
      if (after.h !== before.h || after.card !== before.card) {
        fail(
          `the loading card: ${before.card}px (area ${before.h}px) with the statement and ${after.card}px ` +
            `(area ${after.h}px) with the reason — the reason's space is not held, so the modal can jump`
        );
      } else {
        say(`the loading card: ${before.card}px in a ${before.h}px area throughout, so it does not jump`);
      }
      if (before.statementSize !== 24 || after.reasonSize !== 15) {
        fail(
          `the loading card: the statement is ${before.statementSize}px and the reason ${after.reasonSize}px — ` +
            'the approved slots are 24px and 15px'
        );
      } else {
        say('the loading card: the statement 24px over a 15px reason');
      }
      if (before.stages > 1) {
        fail(`the loading card: the stage is named ${before.stages} times in one card`);
      } else {
        say('the loading card: the stage is named once');
      }
    }
    if (SHOTS) await page.screenshot({ path: path.join(OUT, 'state-loading.png') }).catch(() => {});
  } finally {
    await ctx.close();
  }
}

await browser.close();
child.kill();
console.log(`\nTOTAL PROBLEMS IN THE STATES: ${problems}`);
process.exit(0);
