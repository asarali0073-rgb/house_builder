'use client';
/* eslint-env node */

const { chromium } = require('playwright');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

async function main() {
  const out = path.join(os.tmpdir(), 'saltline-hero-check');
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    if (process.argv[2] === '--smoke') {
      console.log('Browser started');
      const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
      const messages = [];
      let clips = 0;
      page.on('console', (msg) => {
        if (['error', 'warning'].includes(msg.type())) messages.push(msg.type() + ': ' + msg.text());
      });
      page.on('pageerror', (error) => messages.push(error.message));
      page.on('request', (request) => { if (request.url().includes('.mp4')) clips++; });
      await page.goto('http://localhost:' + (process.argv[3] || '3000') + '/', { waitUntil: 'domcontentloaded' });
      console.log('Page loaded');
      await page.waitForTimeout(8000);
      await page.evaluate(() => { window.scrollTo(0, document.querySelector('#hero').offsetHeight * 0.5); });
      await page.waitForTimeout(3000);
      console.log(JSON.stringify({ clips, debugPanels: await page.locator('.heroDebug').count(),
        canvasOpacity: await page.locator('#heroCv').evaluate((el) => getComputedStyle(el).opacity), messages }, null, 2));
      await page.close();
      return;
    }
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport });
      const messages = [];
      const requests = [];
      let workers = 0;
      let closed = 0;
      page.on('console', (msg) => {
        if (['error', 'warning', 'info'].includes(msg.type())) messages.push(msg.type() + ': ' + msg.text());
      });
      page.on('pageerror', (error) => messages.push('pageerror: ' + error.message));
      page.on('request', (request) => {
        if (request.url().includes('.mp4')) requests.push(request.url());
      });
      page.on('requestfailed', (request) => messages.push('failed: ' + request.url() + ' ' + request.failure()?.errorText));
      page.on('worker', (worker) => {
        workers++;
        worker.on('close', () => { closed++; });
      });
      await page.goto('http://localhost:3000/?debug=1', { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForTimeout(3500);
      try {
        await page.waitForFunction(() => document.querySelector('.heroDebug')?.textContent.includes('done true'),
          null, { timeout: 60000 });
      } catch {
        messages.push('Pipeline did not report done within 60 seconds');
      }
      const positions = viewport.width === 1440 ? [0, 0.2, 0.42, 0.6, 1] : [0, 0.42, 0.6, 1];
      for (const position of positions) {
        await page.evaluate((p) => {
          const hero = document.querySelector('#hero');
          window.scrollTo({ top: (hero.offsetHeight - innerHeight) * 0.82 * p, behavior: 'instant' });
        }, position);
        await page.waitForTimeout(3000);
        const debug = await page.locator('.heroDebug').textContent();
        const name = viewport.width + '-' + Math.round(position * 100);
        await page.screenshot({ path: path.join(out, name + '.png') });
        console.log(name, debug);
      }
      const fastScroll = await page.evaluate(async () => {
        const hero = document.querySelector('#hero');
        const canvas = document.querySelector('#heroCv');
        const sample = document.createElement('canvas');
        sample.width = sample.height = 1;
        const ctx = sample.getContext('2d', { willReadFrequently: true });
        let blank = 0;
        let frames = 0;
        for (let n = 0; n < 120; n++) {
          const p = Math.abs((n % 40) / 20 - 1);
          window.scrollTo(0, (hero.offsetHeight - innerHeight) * 0.82 * p);
          await new Promise(requestAnimationFrame);
          frames++;
          if (getComputedStyle(canvas).opacity === '1') {
            ctx.drawImage(canvas, Math.floor(canvas.width / 2), Math.floor(canvas.height / 2), 1, 1, 0, 0, 1, 1);
            const pixel = ctx.getImageData(0, 0, 1, 1).data;
            if (pixel[0] + pixel[1] + pixel[2] === 0) blank++;
          }
        }
        return { frames, blank };
      });
      await page.evaluate(() => window.scrollTo(0, (document.querySelector('#hero').offsetHeight - innerHeight) * 0.41));
      await page.waitForTimeout(2500);
      const beforeReload = await page.evaluate(() => scrollY);
      const requestsBeforeReload = requests.length;
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.waitForTimeout(4000);
      const afterReload = await page.evaluate(() => scrollY);
      await page.goto('about:blank');
      await page.waitForTimeout(500);
      console.log(JSON.stringify({ viewport, fastScroll, beforeReload, afterReload, requestsBeforeReload, mp4Requests: requests.length, workers, closed, messages }, null, 2));
      await page.close();
    }
    const fallback = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const fallbackMessages = [];
    fallback.on('console', (msg) => {
      if (['error', 'warning'].includes(msg.type())) fallbackMessages.push(msg.type() + ': ' + msg.text());
    });
    fallback.on('pageerror', (error) => fallbackMessages.push(error.message));
    await fallback.addInitScript(() => { window.VideoDecoder = undefined; });
    await fallback.goto('http://localhost:3000/?debug=1', { waitUntil: 'domcontentloaded' });
    await fallback.waitForTimeout(4000);
    await fallback.evaluate(() => window.scrollTo(0, (document.querySelector('#hero').offsetHeight - innerHeight) * 0.82 * 0.6));
    await fallback.waitForTimeout(4000);
    console.log('Reduced-motion fallback', await fallback.locator('.heroDebug').textContent(),
      'bars display', await fallback.locator('#cells').evaluate((el) => getComputedStyle(el).display),
      'messages', fallbackMessages);
    await fallback.close();
    console.log('Screenshots:', out);
  } finally {
    await browser.close();
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
