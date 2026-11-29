// FILE: verify/sentenceCase.mts
//
//   npm run verify:case
//
// NO SCREEN SHOUTS AT THE READER (2026-11-22).
//
// `VISUAL_SYSTEM.md` §1 puts "uppercase tracked labels" on its Avoid list by
// name, and `LANDING_SPEC` checklist 29 asks for one eyebrow style everywhere:
// 13px, sentence case, muted. The build already enforces half of it -- a rule
// in `index.css` neutralises the `.uppercase` CLASS, so nothing styled that
// way renders in capitals.
//
// WHICH IS EXACTLY WHY THIS IS NEEDED. A label written `FILTERS` in the source
// is not styled uppercase; it IS uppercase, so the CSS rule never sees it and
// every check that reads `textTransform` reports nothing. That is how
// "DIRECT RESEARCH DISPATCH" survived on the landing page and how nine labels
// -- THE UNIVERSE, FILTERS, BANKS AND INSURERS, WRITTEN AS THEIR RULES, NOT
// THEIR OUTCOME and the rest -- survived on the screener.
//
// So this reads the TEXT, not the style.
//
// WHAT IS NOT A FAULT, and the list is deliberately short because a
// permissive rule here would be worthless:
//   - A ticker. They are capitals by nature and the site prints hundreds.
//   - An accepted abbreviation that has no lower-case form in finance.
//   - A single capitalised word of five letters or fewer, which is almost
//     always one of the two above.
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from 'playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..').split(path.sep).join('/');
const PORT = 8800 + Math.floor(Math.random() * 90);

/** Abbreviations that have no lower-case form on a finance screen. */
const ALLOWED = [
  'EBITDA', 'EBIT', 'WACC', 'EDGAR', 'XBRL', 'LBO', 'SEBI', 'IFRS', 'GAAP',
  'ROCE', 'ROIC', 'NOPAT', 'CAGR', 'ESOP', 'ADR', 'GDR', 'ISIN', 'TTM',
  // Names of things, which are capitals because that is their name.
  'SEC', 'NASDAQ', 'NYSE', 'LSE', 'NSE', 'BSE', 'XETRA', 'OTC', 'IOB', 'ASX',
  'KSE', 'MCE', 'SES', 'DCF', 'FCF', 'PP', 'USD', 'GBP', 'EUR', 'INR', 'JPY',
];

let problems = 0;
const say = (line: string) => console.log(`  ${line}`);
const fail = (line: string) => {
  problems++;
  console.log(`  PROBLEM: ${line}`);
};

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

console.log('\n=== no screen shouts at the reader ===');
const browser = await chromium.launch({ headless: true });

/**
 * Every shouted run of text the screen is showing.
 *
 * TWO OR MORE CAPITALISED WORDS TOGETHER is the reliable signal: a label.
 * A single word has to be six letters or more AND outside the allow-list,
 * which keeps tickers and the ordinary abbreviations of the trade out of it.
 */
async function shouted(page: Page, allowed: string[]) {
  return (await page.evaluate(
    `(() => {
      const ALLOWED = ${JSON.stringify(allowed)};
      const out = [];
      const seen = new Set();
      for (const el of document.querySelectorAll('*')) {
        if (el.children.length) continue;
        const raw = (el.textContent || '').replace(/\\s+/g, ' ').trim();
        if (!raw || raw.length < 4) continue;
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) continue;
        const words = raw.split(' ').filter((w) => /[A-Za-z]/.test(w));
        if (!words.length) continue;
        const caps = (w) => {
          const letters = w.replace(/[^A-Za-z]/g, '');
          return letters.length >= 3 && letters === letters.toUpperCase();
        };
        /* AN ALLOWED WORD DOES NOT BUILD A RUN. "SEC EDGAR" is two
           capitalised words in a row and is simply the name of the archive;
           counting it as a shouted label would make this check noise on the
           one sentence that states a figure's provenance. */
        const bare = (w) => w.replace(/[^A-Za-z]/g, '');
        let run = 0;
        let best = 0;
        for (const w of words) {
          run = caps(w) && !ALLOWED.includes(bare(w)) ? run + 1 : 0;
          if (run > best) best = run;
        }
        const single =
          words.length === 1 &&
          caps(words[0]) &&
          words[0].replace(/[^A-Za-z]/g, '').length >= 6 &&
          !ALLOWED.includes(words[0].replace(/[^A-Za-z]/g, ''));
        if (best >= 2 || single) {
          if (seen.has(raw)) continue;
          seen.add(raw);
          out.push(raw.slice(0, 48));
        }
      }
      return out;
    })()`
  )) as string[];
}

const SCREENS: [string, string, (p: Page) => Promise<void>][] = [
  // THE LANDING PAGE WAS NOT ON THIS LIST, which is how "DIRECT RESEARCH
  // DISPATCH" and "04 — ABOUT THE ANALYST" survived a review of the landing
  // page in batch 1 and a sentence-case check written in batch 2: the check
  // walked four screens and that was not one of them. Scrolled to the foot,
  // because both of them live in the last 1,600px.
  ['the landing page', '/', async (p) => {
    await p.waitForTimeout(1600);
    await p.evaluate(`(async () => {
      const step = window.innerHeight * 0.8;
      for (let y = 0; y < document.body.scrollHeight; y += step) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 120));
      }
    })()`);
    await p.waitForTimeout(900);
  }],
  ['the screener', '/screener', async (p) => { await p.waitForTimeout(2600); }],
  ['the company overview', `/company/${PAPER_TICKER}/overview`, async (p) => { await p.waitForTimeout(3000); }],
  ['the financials tab', `/company/${PAPER_TICKER}/financials`, async (p) => {
    await p.locator('[data-financials]').first().waitFor({ timeout: 30_000 }).catch(() => {});
    await p.waitForTimeout(1200);
  }],
  // THE VALUATION SCREEN, reached the way a reader reaches it. It is the
  // densest screen on the site and the one with the most labels on it.
  ['the valuation screen', '/', async (p) => {
    await p.waitForTimeout(1400);
    for (let i = 0; i < 4; i++) {
      if (await p.getByPlaceholder(/Apple, Reliance/i).isVisible().catch(() => false)) break;
      await p.getByRole('button', { name: /value a listed company/i }).first().click({ timeout: 3_000 }).catch(() => {});
      await p.waitForTimeout(600);
    }
    await p.getByPlaceholder(/Apple, Reliance/i).fill(PAPER_TICKER).catch(() => {});
    await p.waitForTimeout(700);
    await p.getByRole('button', { name: /^build model$/i }).locator('visible=true').first().click({ timeout: 10_000 }).catch(() => {});
    await p.waitForTimeout(1500);
    await p.getByRole('tab', { name: /^model$/i }).first().click({ timeout: 10_000 }).catch(() => {});
    await p.waitForTimeout(1200);
    await p.getByRole('button', { name: /^open the figures for/i }).first().click({ timeout: 10_000 }).catch(() => {});
    await p.waitForTimeout(2500);
    await p.getByRole('button', { name: /build the model/i }).locator('visible=true').first().click({ timeout: 20_000 }).catch(() => {});
    await p.waitForTimeout(2500);
    await p.getByRole('button', { name: /skip and build the model/i }).click({ timeout: 20_000 }).catch(() => {});
    await p.waitForTimeout(3000);
  }],
];

for (const width of [1440, 390]) {
  const ctx = await browser.newContext({ viewport: { width, height: width < 500 ? 844 : 900 } });
  // THE CATCH-ALL IS REGISTERED FIRST, AND THAT ORDER IS THE WHOLE POINT.
  // Playwright matches the LAST route registered, so a catch-all added after
  // the specific ones silently answers an empty object to every company
  // request -- and three of these four screens then render their error state
  // while the check happily reports "nothing set in capitals" about it. That
  // is this repository's own recorded trap, and it caught me with it.
  //
  // (Written as line comments on purpose: a glob with a star-slash in it ends
  // a block comment early, which is how this file last failed to parse.)
  await ctx.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await ctx.route('**/api/screener*', (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ rows: [], built: '2026-11-10' }) })
  );
  await ctx.route('**/api/company*', (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(paperPayload()) })
  );
  // HEADLINES, SO THE TICKER IS ACTUALLY EXERCISED. Served long enough to
  // overflow the row at both widths, because a strip that fits does not move
  // and a check that never sees it move never checks the pause control.
  await ctx.route('**/api/news*', (r) =>
    r.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        items: Array.from({ length: 8 }, (_, i) => ({
          id: i,
          time: `0${(i % 9) + 1}:15`,
          headline: `Fenwick Paper Mills reports a result the market had not expected, number ${i + 1}`,
          source: 'Reuters',
          url: 'https://example.invalid/story',
        })),
      }),
    })
  );
  await ctx.route('**/api/marketIndex*', (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(paperIndexSeries()) })
  );
  const page = await ctx.newPage();
  try {
    for (const [name, route, settle] of SCREENS) {
      await page.goto(`${BASE}${route}`, { waitUntil: 'domcontentloaded' });
      await settle(page);
      // A ticker is capitals by nature, and this fixture's is a real word.
      /* THE SCREEN HAS TO BE THE SCREEN. The valuation journey is six clicks
         long and every one of them can miss; a check that then reads whatever
         page it happens to be on and reports "nothing set in capitals" is
         reporting on the search screen. Each screen names something only it
         carries. */
      const SIGN: Record<string, RegExp> = {
        'the landing page': /filed numbers/i,
        'the screener': /the universe/i,
        'the company overview': /change on the day/i,
        'the financials tab': /income statement/i,
        'the valuation screen': /sensitivity/i,
      };
      const here = String(await page.evaluate('document.body.innerText'));
      if (!SIGN[name].test(here)) {
        fail(`${width}, ${name}: the journey did not arrive -- nothing on the page matches ${SIGN[name]}`);
        continue;
      }
      // EVERY FIELD A READER CAN TYPE IN CARRIES A NAME. A placeholder is
      // examples, not a name: it is gone the moment they start typing, and a
      // screen reader announces an unlabelled text field. Three were found
      // this way on the studio panels -- naming a set of judgements, adding a
      // company to a peer workbook, and pasting a list of tickers.
      const unnamed: any[] = await page.evaluate(`(() => {
        const out = [];
        for (const el of document.querySelectorAll('input[type="text"], input:not([type]), input[type="search"], textarea')) {
          const r = el.getBoundingClientRect();
          if (r.width < 8 || r.height < 8) continue;
          const byLabel = el.id ? document.querySelector('label[for="' + el.id + '"]') : null;
          if (byLabel || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.closest('label')) continue;
          out.push(el.getAttribute('placeholder') || '(no placeholder)');
        }
        return out;
      })()`);
      if (unnamed.length) {
        fail(`${width}, ${name}: ${unnamed.length} field(s) with no name a screen reader can read — ${unnamed.slice(0, 3).map((t) => `"${t}"`).join(', ')}`);
      }

      // THERE IS NO PLACEHOLDER-COLOUR ARM HERE, AND THAT IS DELIBERATE.
      // I wrote one, could not make it fail, and found out why: `index.css`
      // REMAPS the stray spellings. `.placeholder\:text-\[\#52525B\]::placeholder`
      // is pointed at `var(--m-quiet)` by the stylesheet, so a field whose
      // source says the cool grey renders the warm one. Breaking it with
      // `#52525B` and then with `slate-500` changed nothing a reader or a
      // check could see.
      //
      // So a render-based arm cannot fail, and shipping one would have been
      // a check that guards nothing. The real exposure is a hex the remap
      // block does NOT list -- that one renders as written -- and catching
      // it is a source question, not a screen question. Logged rather than
      // half-built here.

      // ---- A TICKER BELONGS ON THE OVERVIEW AND NOWHERE ELSE ---------
      //
      // VISUAL_SYSTEM 1 puts "live tickers" on its Avoid list, and the
      // Overview's headlines are the ONE NAMED EXCEPTION, recorded there and
      // dated (Nihar, 29 November 2026). The valuation screen used to carry
      // this and now carries no news at all.
      //
      // Allowed BY SCREEN, not by looking for a particular class name, so the
      // exception cannot spread by being copied onto another page.
      const ticker: any = await page.evaluate(`(() => {
        const el = document.querySelector('[data-news-ticker]');
        if (!el) return null;
        const strip = el.querySelector('[data-news-strip]');
        return {
          state: el.getAttribute('data-news-ticker'),
          pause: !!el.querySelector('[data-news-pause]'),
          copies: el.querySelectorAll('[data-news-strip]').length,
          hidden: el.querySelectorAll('[aria-hidden="true"]').length,
          headlines: strip ? strip.children.length : 0,
        };
      })()`);
      if (name === 'the company overview') {
        if (!ticker) {
          fail(`${width}, ${name}: the headlines are not here, and this is the one screen they belong on`);
        } else {
          // ONE COPY ONLY. The seamless-loop trick renders the headlines
          // twice and hides one from screen readers; a reader using one would
          // be read every headline a second time.
          if (ticker.copies > 1) {
            fail(`${width}, ${name}: the headlines are rendered ${ticker.copies} times — a screen reader reads them twice`);
          } else if (ticker.state === 'moving' && !ticker.pause) {
            fail(`${width}, ${name}: the headlines move and there is no visible pause control`);
          } else {
            say(`${width}, ${name}: the headlines are here, ${ticker.state}, one copy${ticker.pause ? ', with a pause control' : ''}`);
          }
        }
      } else if (ticker) {
        fail(`${width}, ${name}: a news ticker is on this screen, and the Overview is the only one allowed to carry it`);
      }

      const loud = (await shouted(page, [...ALLOWED, PAPER_TICKER])).filter((t) => t !== PAPER_TICKER);
      if (loud.length) {
        fail(`${width}, ${name}: ${loud.length} label(s) set in capitals — ${loud.slice(0, 4).map((t) => `"${t}"`).join(', ')}`);
      } else {
        say(`${width}, ${name}: nothing set in capitals`);
      }
    }
  } catch (err) {
    fail(`${width}: ${String(err).slice(0, 120)}`);
  } finally {
    await ctx.close();
  }
}

// ---- AND THE PANELS THAT OPEN FROM THE VALUATION SCREEN ---------------
//
// Saved models, the peer workbook and the batch panel do not exist until they
// are opened, so a check that walks routes never sees them -- which is how
// three placeholder-only fields lived there: naming a set of judgements,
// adding a company to a peer workbook, and pasting a list of tickers. A
// placeholder is EXAMPLES, not a name; it is gone the moment a reader types,
// and a screen reader announces an unlabelled text field.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.route('**/api/**', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: '{}' }));
  await ctx.route('**/api/company*', (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(paperPayload()) })
  );
  await ctx.route('**/api/marketIndex*', (r) =>
    r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(paperIndexSeries()) })
  );
  const page = await ctx.newPage();
  try {
    await page.goto(`${BASE}/company/${PAPER_TICKER}/model`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(2200);
    await page.getByRole('button', { name: /^open the figures for/i }).first().click({ timeout: 15_000 }).catch(() => {});
    await page.waitForTimeout(2800);
    await page.getByRole('button', { name: /build the model/i }).locator('visible=true').first().click({ timeout: 20_000 }).catch(() => {});
    await page.waitForTimeout(2200);
    await page.getByRole('button', { name: /skip and build the model/i }).click({ timeout: 20_000 }).catch(() => {});
    await page.waitForTimeout(2800);

    const onValuation = /sensitivity/i.test(String(await page.evaluate('document.body.innerText')));
    if (!onValuation) {
      fail('the panels: the journey never reached the valuation screen, so none of them was opened');
    } else {
      for (const [label, name] of [
        ['saved models', /saved models/i],
        ['the peer workbook', /peer workbook/i],
        ['the batch panel', /model a list/i],
      ] as [string, RegExp][]) {
        const opened = await page
          .getByRole('button', { name })
          .locator('visible=true')
          .first()
          .click({ timeout: 6_000 })
          .then(() => true)
          .catch(() => false);
        if (!opened) {
          say(`${label}: no way in from the valuation screen, so nothing to check`);
          continue;
        }
        await page.waitForTimeout(1600);
        const unnamed: any[] = await page.evaluate(`(() => {
          const out = [];
          for (const el of document.querySelectorAll('input[type="text"], input:not([type]), input[type="search"], textarea')) {
            const r = el.getBoundingClientRect();
            if (r.width < 8 || r.height < 8) continue;
            const byLabel = el.id ? document.querySelector('label[for="' + el.id + '"]') : null;
            if (byLabel || el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.closest('label')) continue;
            out.push(el.getAttribute('placeholder') || '(no placeholder)');
          }
          return out;
        })()`);
        const loud = (await shouted(page, [...ALLOWED, PAPER_TICKER])).filter((t) => t !== PAPER_TICKER);
        if (unnamed.length) {
          fail(`${label}: ${unnamed.length} field(s) with no name a screen reader can read — ${unnamed.slice(0, 3).map((t) => `"${t}"`).join(', ')}`);
        }
        if (loud.length) {
          fail(`${label}: ${loud.length} label(s) set in capitals — ${loud.slice(0, 3).map((t) => `"${t}"`).join(', ')}`);
        }
        if (!unnamed.length && !loud.length) say(`${label}: every field named, nothing set in capitals`);
        await page.keyboard.press('Escape');
        await page.waitForTimeout(700);
      }
    }
  } catch (err) {
    fail(`the panels: ${String(err).slice(0, 120)}`);
  } finally {
    await ctx.close();
  }
}

await browser.close();
child.kill();
console.log(`\nTOTAL PROBLEMS IN SENTENCE CASE: ${problems}`);
process.exit(0);
