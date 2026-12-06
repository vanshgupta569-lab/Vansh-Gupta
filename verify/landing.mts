// FILE: verify/landing.mts
//
// THE LANDING PAGE'S BUDGETS, on the BUILT site (`docs/VISUAL_SYSTEM.md` §6;
// `docs/VISUAL_BUILD_PLAN.md` job 8.7). Run after `npm run build`:
//
//   npm run build && npm run verify:landing
//
// Two halves.
//
//   1. The bundle, read from dist/: three.js is in a chunk of its own, not in
//      the entry chunk index.html loads first (lazy, after first paint), and
//      that chunk is at most 180KB gzipped; the poster is at most 60KB.
//   2. Lighthouse, on `vite preview` of the same build, desktop preset: LCP at
//      most 2.5s, CLS at most 0.1, and Total Blocking Time at most 200ms.
//      INP needs a real interaction and a navigation run has none, so TBT —
//      the main-thread time that would have delayed one — stands in for it
//      (APPROVED, Nihar, 4 Nov 2026). The LCP element must be the poster or
//      the hero headline (APPROVED, the same day).
//
// Nothing leaves the machine: the preview serves dist/, and the page's calls
// to /api/* fail as they would offline, which the landing page tolerates (the
// count tile is left out).

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..');
const DIST = path.join(REPO, 'dist');

export const BUDGET = {
  threeChunkGzipKB: 180,
  posterKB: 60,
  /** The phone poster, LANDING_SPEC section 4. Cut 5 December 2026. */
  phonePosterKB: 20,
  phonePosterWide: 684,
  phonePosterTall: 165,
  lcpMs: 2500,
  cls: 0.1,
  tbtMs: 200,
  /**
   * THE RATCHET (decision V4's rule, applied here), 600ms until 2026-11-11.
   *
   * `KI-40` is closed: the entry chunk no longer carries the workbook writer
   * (1,695KB to 677KB raw), and nothing blocks the main thread before the
   * first paint at all — the two long tasks that remain start at about 1.1 and
   * 1.4 seconds, after the page is on screen, when the particle field mounts.
   *
   * SO WHY NOT 200, THE BUDGET? Because this measurement is noisy on one
   * machine and the ratchet exists to catch a REGRESSION, not to re-measure
   * the hardware. Five medians taken within an hour on the same build:
   * 39, 71, 83, 137 and 200ms, with single runs from 29 to 397. A ceiling at
   * the budget would fail on the machine's own spread and teach everyone to
   * ignore it; 300 is below every median but one, half the old ceiling, and
   * well under the 453–506ms this page used to measure. The BUDGET stays 200
   * and the line below still says when a median is over it.
   */
  tbtCeilingMs: 300,
};

let problems = 0;
const say = (line: string) => console.log(`  ${line}`);
const fail = (line: string) => {
  problems++;
  console.log(`  PROBLEM: ${line}`);
};

console.log('\n=== the landing page budgets: the bundle ===');
if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  fail('dist/ is not built: run npm run build first');
  process.exit(1);
}
const html = fs.readFileSync(path.join(DIST, 'index.html'), 'utf8');
const entryScripts = [...html.matchAll(/<script[^>]+src="([^"]+\.js)"/g)].map((m) => m[1]);
const preloads = [...html.matchAll(/<link[^>]+rel="modulepreload"[^>]+href="([^"]+\.js)"/g)].map((m) => m[1]);
const assets = path.join(DIST, 'assets');
const chunks = fs.readdirSync(assets).filter((f) => f.endsWith('.js'));
// three.js's own name for its renderer, in its warnings. Not the bare
// `WebGL2RenderingContext`, which the entry script names on purpose: the
// low-end test asks the browser whether it has one (VISUAL_BUILD_PLAN V7).
const holdsThree = (file: string) => /THREE\.WebGLRenderer/.test(fs.readFileSync(path.join(assets, file), 'utf8'));
const threeChunks = chunks.filter(holdsThree);
const firstLoaded = [...entryScripts, ...preloads].map((src) => path.basename(src));
if (!threeChunks.length) fail('no chunk holds the WebGL renderer: the particle field is missing from the build');
for (const f of threeChunks) {
  const gz = zlib.gzipSync(fs.readFileSync(path.join(assets, f))).length / 1024;
  if (firstLoaded.includes(f)) fail(`${f} holds three.js and is loaded by index.html before the first paint`);
  if (gz > BUDGET.threeChunkGzipKB) fail(`${f} holds three.js and is ${gz.toFixed(1)}KB gzipped, over the ${BUDGET.threeChunkGzipKB}KB budget`);
  else say(`${f}: three.js, ${gz.toFixed(1)}KB gzipped (budget ${BUDGET.threeChunkGzipKB}KB), not in the entry chunk`);
}
// ---- AND THE WORKBOOK WRITER IS NOT IN THE FIRST SCRIPT EITHER (`KI-40`) ----
//
// `heads.ts` wanted a row number, the row map lived in `excelExport.ts`, and
// that file imports ExcelJS at its top — so **exceljs and JSZip travelled into
// the entry chunk the landing page loads first**, a megabyte of workbook
// writer shipped to a reader who has not asked for a workbook. The map is its
// own module now (`modelSheetRows.ts`), which imports nothing.
//
// Measured by this check rather than remembered: the entry chunk fell from
// 1,695KB to 677KB raw when the map moved, and the only thing stopping it
// coming back is one more import of `excelExport` from a module the entry
// reaches. Named libraries, not a size ceiling, because a size ceiling says
// something is wrong and never says what.
const HEAVY = [
  ['exceljs', /exceljs/i],
  ['JSZip', /JSZip/],
] as const;
let carried = 0;
for (const name of firstLoaded) {
  const file = path.join(assets, name);
  if (!fs.existsSync(file)) continue;
  const text = fs.readFileSync(file, 'utf8');
  for (const [lib, pattern] of HEAVY) {
    if (pattern.test(text)) {
      carried++;
      fail(
        `${name} is loaded before the first paint and carries ${lib} — a reader who opens the landing ` +
          `page downloads and evaluates the workbook writer`
      );
    }
  }
}
{
  const sizes = firstLoaded
    .filter((n) => fs.existsSync(path.join(assets, n)))
    .map((n) => fs.statSync(path.join(assets, n)).size / 1024);
  const total = sizes.reduce((a, b) => a + b, 0);
  if (sizes.length) {
    say(
      `${sizes.length} script(s) before the first paint, ${total.toFixed(0)}KB raw` +
        (carried ? `, ${carried} carrying a workbook library` : ', none carrying exceljs or JSZip')
    );
  }
}

const poster = path.join(DIST, 'hero-poster.webp');
if (!fs.existsSync(poster)) fail('dist/hero-poster.webp is missing');
else {
  const kb = fs.statSync(poster).size / 1024;
  if (kb > BUDGET.posterKB) fail(`the poster is ${kb.toFixed(1)}KB, over ${BUDGET.posterKB}KB`);
  else say(`hero-poster.webp: ${kb.toFixed(1)}KB (budget ${BUDGET.posterKB}KB)`);
}

// THE PHONE POSTER, AND ITS SHAPE AS WELL AS ITS WEIGHT (5 December 2026).
//
// LANDING_SPEC section 4 names two pictures and only the wide one existed, so
// a phone was shown the wide one shrunk to fit: the whole word, small, in a
// thin band. The size is read out of the file rather than trusted, because a
// picture of the wrong shape is exactly the fault that was being fixed -- and
// a 684x165 asset is what the markup reserves space for, so a different shape
// would move the hero as it loads.
const phone = path.join(DIST, 'hero-poster-phone.webp');
if (!fs.existsSync(phone)) fail('dist/hero-poster-phone.webp is missing');
else {
  const bytes = fs.readFileSync(phone);
  const kb = bytes.length / 1024;
  // A WebP VP8X header carries the size as two 24-bit values, each one less
  // than the dimension, at bytes 24 and 27.
  const tag = bytes.toString('ascii', 12, 16);
  const size =
    tag === 'VP8X'
      ? { w: 1 + bytes.readUIntLE(24, 3), h: 1 + bytes.readUIntLE(27, 3) }
      : null;
  if (kb > BUDGET.phonePosterKB) {
    fail(`the phone poster is ${kb.toFixed(1)}KB, over ${BUDGET.phonePosterKB}KB`);
  } else if (!size) {
    fail(`the phone poster is a ${tag} WebP, whose size cannot be read here`);
  } else if (size.w !== BUDGET.phonePosterWide || size.h !== BUDGET.phonePosterTall) {
    fail(
      `the phone poster is ${size.w}x${size.h}, not the ` +
        `${BUDGET.phonePosterWide}x${BUDGET.phonePosterTall} the markup reserves`
    );
  } else {
    say(
      `hero-poster-phone.webp: ${size.w}x${size.h}, ${kb.toFixed(1)}KB ` +
        `(budget ${BUDGET.phonePosterKB}KB)`
    );
  }
}

console.log('\n=== the landing page budgets: Lighthouse, desktop ===');
const PORT = 4319;
const preview = spawn(process.execPath, [path.join(REPO, 'node_modules', 'vite', 'bin', 'vite.js'), 'preview', '--port', String(PORT), '--host', '127.0.0.1', '--strictPort'], {
  cwd: REPO,
  stdio: ['ignore', 'pipe', 'pipe'],
});
try {
  const started = Date.now();
  for (;;) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/`);
      if (r.ok) break;
    } catch {
      /* not up yet */
    }
    if (Date.now() - started > 30_000) throw new Error('vite preview did not start');
    await new Promise((r) => setTimeout(r, 300));
  }
  let lighthouse: any;
  let launch: any;
  try {
    lighthouse = (await import('lighthouse')).default;
    launch = (await import('chrome-launcher')).launch;
  } catch {
    fail('lighthouse is not installed (npm install): this half is LOCAL until it is');
    throw new Error('no lighthouse');
  }
  const { chromium } = await import('playwright');
  const chrome = await launch({ chromePath: chromium.executablePath(), chromeFlags: ['--headless=new', '--no-sandbox'] });
  try {
    // THE MEDIAN OF THREE RUNS. On this machine one run's TBT ranged from
    // 379ms to 1,653ms on the same build (4 November 2026, second run), so a
    // single run cannot hold a ratchet; Lighthouse's own guidance is to take
    // the median of several.
    const RUNS = 3;
    const runs: any[] = [];
    for (let i = 0; i < RUNS; i++) {
      const r = await lighthouse(
        `http://127.0.0.1:${PORT}/`,
        { port: chrome.port, output: 'json', logLevel: 'error', onlyCategories: ['performance'] },
        (await import('lighthouse/core/config/desktop-config.js')).default
      );
      runs.push(r.lhr.audits);
    }
    const median = (key: string) => {
      const v = runs.map((a) => a[key].numericValue as number).sort((x, y) => x - y);
      return v[Math.floor(v.length / 2)];
    };
    const tbtRuns = runs.map((a) => Math.round(a['total-blocking-time'].numericValue)).join(', ');
    const audits = runs[Math.floor(RUNS / 2)];
    const lcp = median('largest-contentful-paint');
    const cls = median('cumulative-layout-shift');
    const tbt = median('total-blocking-time');
    // Lighthouse 13 names the element in the LCP breakdown insight.
    const lcpElement = JSON.stringify(
      audits['lcp-breakdown-insight']?.details ?? audits['largest-contentful-paint-element']?.details ?? ''
    );
    const line = `median of ${RUNS}: LCP ${Math.round(lcp)}ms (≤ ${BUDGET.lcpMs}), CLS ${cls.toFixed(3)} (≤ ${BUDGET.cls}), TBT ${Math.round(tbt)}ms (runs ${tbtRuns}; budget ${BUDGET.tbtMs}, ratchet ${BUDGET.tbtCeilingMs}; standing in for INP)`;
    if (lcp > BUDGET.lcpMs) fail(`LCP ${Math.round(lcp)}ms is over ${BUDGET.lcpMs}ms`);
    if (cls > BUDGET.cls) fail(`CLS ${cls.toFixed(3)} is over ${BUDGET.cls}`);
    if (tbt > BUDGET.tbtCeilingMs) fail(`TBT ${Math.round(tbt)}ms is over the ${BUDGET.tbtCeilingMs}ms ratchet (budget ${BUDGET.tbtMs}ms, KI-40)`);
    else if (tbt > BUDGET.tbtMs) say(`NOTE: TBT ${Math.round(tbt)}ms is over the ${BUDGET.tbtMs}ms budget and inside the ${BUDGET.tbtCeilingMs}ms ratchet (KI-40)`);
    // The largest paint must be one the page has without the 3D chunk: the
    // poster, or — because Chrome leaves a full-viewport image out of LCP as
    // background — the hero headline (APPROVED, Nihar, 4 Nov 2026). Never the canvas.
    if (/canvas/i.test(lcpElement) || !/hero-poster|h1\.text-display|section#hero/.test(lcpElement))
      fail(`the largest contentful paint is not the poster or the hero headline: ${lcpElement.slice(0, 200)}`);
    else say(`the largest contentful paint is ${/hero-poster/.test(lcpElement) ? 'the poster' : 'the hero headline'}, painted without the 3D chunk`);
    say(line);
  } finally {
    await chrome.kill();
  }
} catch (error: any) {
  if (String(error?.message) !== 'no lighthouse') fail(`Lighthouse could not run: ${String(error?.message || error).split('\n')[0]}`);
} finally {
  preview.kill();
}

console.log(`\nTOTAL PROBLEMS IN THE LANDING BUDGETS: ${problems}`);
process.exit(problems ? 1 : 0);
