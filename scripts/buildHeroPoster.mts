// FILE: scripts/buildHeroPoster.mts
//
//   npm run poster:phone
//
// THE PHONE'S HERO PICTURE, CUT FROM THE SAME FIELD AS THE WIDE ONE.
//
// `docs/LANDING_SPEC.md` section 4 specifies two posters: WebP 1680x405 at
// most 60KB for the desktop, and 684x165 at most 20KB at 640px and below. Only
// the wide one existed, and it was captured by hand on 4 November 2026 with no
// script, so there was no way to cut a second one that matched it. Phones were
// shown the wide picture contained inside the hero -- the whole word, small, in
// a thin band -- and before 13 November they were shown it cropped, which left
// 29% of the width and the name reading "rgina".
//
// This cuts the phone asset from the live settled field, so both pictures come
// from the same object rather than from two sessions' idea of it.
//
// WHY THE DENSEST FRAME, not one at a fixed delay. The field draws the
// wordmark in, holds it, then morphs it into the other formations, so a
// screenshot at second seven lands somewhere different every run -- the
// wordmark check measured 1.9%, 1.9% and then 1.0% on an unchanged page before
// it started sampling. Several frames are taken and the densest kept, which is
// the wordmark at its fullest.
//
// WHY THE PIXEL WORK HAPPENS IN THE BROWSER. It has a PNG decoder, a WebP
// encoder and a 2D canvas already. Doing it here would mean a second copy of
// the PNG reader that `verify/heroWordmark.mts` owns.
//
// The wide poster is NOT regenerated. It is what the hero looks like today and
// changing it is a design change, not a missing asset.
import { spawn } from 'node:child_process';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..');
const OUT = path.join(REPO, 'public', 'hero-poster-phone.webp');
const PORT = 6900 + Math.floor(Math.random() * 200);

/** LANDING_SPEC section 4. Both are the contract, not preferences. */
const WIDE = 684;
const TALL = 165;
const BUDGET_KB = 20;

/** The brightness a pixel has to reach to count as part of the word. */
const LIT = 70;
/** How many frames to take, and the pause between them. */
const FRAMES = 6;
const PAUSE = 1200;

const say = (line: string) => console.log(`  ${line}`);

const child = spawn(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vite', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'],
  { cwd: REPO, stdio: ['ignore', 'pipe', 'pipe'], shell: process.platform === 'win32' }
);
await new Promise<void>((resolve, reject) => {
  const t = setTimeout(() => reject(new Error('vite did not start within 60s')), 60_000);
  child.stdout?.on('data', (d) => {
    if (/ready in|Local:/i.test(String(d))) {
      clearTimeout(t);
      resolve();
    }
  });
  child.on('error', reject);
});

console.log('\n=== cutting the phone hero poster ===');

const browser = await chromium.launch({
  headless: true,
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'],
});

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  await page.goto(`http://127.0.0.1:${PORT}/`, { waitUntil: 'load' });
  await page.waitForSelector('canvas', { timeout: 30_000 });
  await page.waitForFunction(`!!document.querySelector('canvas')?.dataset.particles`, undefined, {
    timeout: 30_000,
  });
  say(`${await page.evaluate(`document.querySelector('canvas').dataset.particles`)} points in the field`);

  // The poster hides the canvas once the field has drawn, so it is taken out
  // of the way: the picture being cut IS the field, not the old poster.
  await page.evaluate(
    `(() => { const p = document.querySelector('[data-hero-poster]'); if (p) p.style.opacity = '0'; })()`
  );

  // THE HEADER AND THE WORDS ARE NOT THE WORDMARK. Both carry lit type of
  // their own, so the band searched starts under the fixed header and stops at
  // the first line of real type, both read from the page rather than guessed.
  const band: any = await page.evaluate(
    `(() => {
      const header = document.querySelector('header');
      const eyebrow = Array.from(document.querySelectorAll('*')).find(
        (n) => /Source: company filings/.test(n.textContent || '') && n.children.length === 0
      );
      return {
        top: header ? Math.round(header.getBoundingClientRect().bottom) : 64,
        bottom: eyebrow ? Math.round(eyebrow.getBoundingClientRect().top) : 480,
      };
    })()`
  );
  say(`the wordmark's own band: rows ${band.top} to ${band.bottom}`);

  let best: any = null;
  for (let i = 0; i < FRAMES; i++) {
    if (i) await page.waitForTimeout(PAUSE);
    const shot = (await page.screenshot()) as Buffer;
    const read: any = await page.evaluate(
      // THE VALUES ARE WRITTEN INTO THE EXPRESSION, not passed beside it.
      // Playwright calls a string as a function only when the string is a bare
      // arrow it recognises; wrapped in parentheses, or starting `async (`, the
      // argument is dropped in silence and the page sees `undefined`. Every
      // other `evaluate` in this repository is an expression for the reason.
      `(async () => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + ${JSON.stringify(shot.toString('base64'))};
        await img.decode();
        const top = ${band.top}, bottom = ${band.bottom}, lit = ${LIT};
        const c = document.createElement('canvas');
        c.width = img.naturalWidth;
        c.height = img.naturalHeight;
        const g = c.getContext('2d');
        g.drawImage(img, 0, 0);
        const d = g.getImageData(0, top, c.width, bottom - top).data;
        let on = 0, minX = c.width, maxX = -1, minY = bottom - top, maxY = -1;
        for (let y = 0; y < bottom - top; y++) {
          for (let x = 0; x < c.width; x++) {
            const i = (y * c.width + x) * 4;
            const b = 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
            if (b < lit) continue;
            on++;
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
        return {
          density: on / (c.width * (bottom - top)),
          box: maxX < 0 ? null : { x: minX, y: minY + top, w: maxX - minX + 1, h: maxY - minY + 1 },
        };
      })()`
    );
    say(
      `frame ${i + 1}: ${(read.density * 100).toFixed(2)}% lit` +
        (read.box ? `, the word spans ${read.box.w}x${read.box.h} at ${read.box.x},${read.box.y}` : ', nothing lit')
    );
    if (read.box && (!best || read.density > best.density)) best = { ...read, shot: shot.toString('base64') };
  }

  if (!best) throw new Error('nothing lit in the wordmark band in any frame');
  say(
    `taking the densest: ${(best.density * 100).toFixed(2)}%, ` +
      `the word ${best.box.w}x${best.box.h} at ${best.box.x},${best.box.y}`
  );

  // THE CROP IS THE WORD PLUS ROOM, at the asset's own aspect.
  //
  // A crop tight to the lit pixels would put the letters hard against all four
  // edges, and the particle dust around the word is part of how it reads. So
  // the box is grown by a tenth of the word's height on every side, then grown
  // again on whichever axis is short until it is exactly 684:165 -- never
  // squeezed, because a wordmark stretched by 4% is a wordmark nobody can name
  // as wrong and everybody can see is wrong.
  const encoded: any = await page.evaluate(
    `(async () => {
      const img = new Image();
      img.src = 'data:image/png;base64,' + ${JSON.stringify(best.shot)};
      await img.decode();
      const box = ${JSON.stringify(best.box)};
      const wide = ${WIDE}, tall = ${TALL}, budget = ${BUDGET_KB};
      const air = Math.round(box.h * 0.1);
      let x = box.x - air, y = box.y - air, w = box.w + air * 2, h = box.h + air * 2;
      const want = wide / tall;
      if (w / h < want) {
        const grow = Math.round(h * want) - w;
        x -= Math.round(grow / 2);
        w += grow;
      } else {
        const grow = Math.round(w / want) - h;
        y -= Math.round(grow / 2);
        h += grow;
      }
      // Kept inside the picture, without changing the shape of the crop.
      x = Math.max(0, Math.min(x, img.naturalWidth - w));
      y = Math.max(0, Math.min(y, img.naturalHeight - h));
      const c = document.createElement('canvas');
      c.width = wide;
      c.height = tall;
      const g = c.getContext('2d');
      g.imageSmoothingQuality = 'high';
      g.drawImage(img, x, y, w, h, 0, 0, wide, tall);
      // DOWN FROM THE TOP, not up from nothing: the first quality that fits
      // the budget is the best one that fits it.
      const weigh = (u) => Math.floor((u.length - u.indexOf(',') - 1) * 3 / 4);
      for (const q of [0.95, 0.9, 0.85, 0.8, 0.75, 0.7, 0.6, 0.5]) {
        const url = c.toDataURL('image/webp', q);
        if (weigh(url) <= budget * 1024) return { q, bytes: weigh(url), url, crop: { x, y, w, h } };
      }
      const url = c.toDataURL('image/webp', 0.5);
      return { q: 0.5, bytes: weigh(url), url, crop: { x, y, w, h } };
    })()`
  );

  const bytes = Buffer.from(encoded.url.slice(encoded.url.indexOf(',') + 1), 'base64');
  const kb = bytes.length / 1024;
  say(
    `cropped ${encoded.crop.w}x${encoded.crop.h} at ${encoded.crop.x},${encoded.crop.y} ` +
      `-> ${WIDE}x${TALL} WebP at quality ${encoded.q}`
  );
  if (kb > BUDGET_KB) {
    console.log(`  PROBLEM: ${kb.toFixed(1)}KB, over the ${BUDGET_KB}KB budget; nothing written`);
    process.exitCode = 1;
  } else {
    fs.writeFileSync(OUT, bytes);
    say(`written: public/hero-poster-phone.webp, ${kb.toFixed(1)}KB (budget ${BUDGET_KB}KB)`);
  }
} finally {
  await browser.close();
  child.kill();
}
