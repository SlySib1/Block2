// Reproducible acceptance checks for the Nginx-served profile. Run with Nginx already running.
import { chromium } from 'patchright';
// Requires npm install. Set BROWSER_PATH to override the Chromium executable.
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import assert from 'node:assert/strict';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = new URL(process.env.BASE_URL ?? 'http://127.0.0.1:8080/');
const evidence = path.join(root, 'evidence');
await mkdir(evidence, { recursive: true });
const executablePath = process.env.BROWSER_PATH || 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const browser = await chromium.launch({ headless: true, executablePath });
const results = {};
const summaries = {};
const errors = [];
const rejections = [];

const responseLog = [];
let loaded;
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
page.on('pageerror', error => errors.push(String(error)));
page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
page.on('requestfailed', request => rejections.push({ url: request.url(), reason: request.failure()?.errorText }));
page.on('response', response => {
  if (response.url().startsWith(base.origin)) {
    const headers = response.headers();
    responseLog.push({ status: response.status(), url: response.url(), type: headers['content-type'], cache: headers['cache-control'] });
  }
});

try {
  loaded = await page.goto(base.href, { waitUntil: 'networkidle' });
  assert.equal(loaded.status(), 200);
  await page.screenshot({ path: path.join(evidence, 'desktop.png'), fullPage: true });
  await page.locator('.hero').waitFor({ state: 'visible' });
  assert.equal(await page.locator('h1').count(), 1);
  assert.equal(await page.locator('#about').count(), 1);
  assert.equal(await page.locator('#work').count(), 1);
  assert.equal(await page.locator('article').count(), 4);

  const roles = await page.locator('[data-filter]').evaluateAll(nodes => nodes.map(b => [b.dataset.filter, b.getAttribute('aria-pressed'), b.textContent.trim()]));
  assert.deepEqual(roles.map(row => row[0]), ['all', 'product', 'system', 'data']);
  assert.equal(await page.getByRole('status').innerText(), 'Hiển thị 2 trên 2 dự án');

  // Exercise real Tab navigation, then Enter/Space to work buttons.

  await page.keyboard.press('Tab');
  assert.equal(await page.evaluate(() => document.activeElement.className), 'skip-link');
  // getBoundingClientRect starts at top:-80px; allow the CSS transition to settle before geometry.
  await page.waitForTimeout(250);
  const skipPosition = await page.evaluate(() => document.activeElement.getBoundingClientRect().top);
  assert.ok(skipPosition >= 0, `skip link top: ${skipPosition}`);
  await page.keyboard.press('Enter');
  await page.waitForFunction(() => location.hash === '#main');
  const sequence = [];
  for (let i = 0; i < 40; i++) {
    await page.keyboard.press('Tab');
    const name = await page.evaluate(() => document.activeElement?.dataset?.filter);
    if (name) sequence.push(name);
    if (sequence.length === 4) break;
  }
  // Count may wrap up to a few times if more tabs are needed to cross the toolbar.
  assert.deepEqual(sequence.slice(0, 4), ['all', 'product', 'system', 'data']);
  const spaceFilter = page.getByRole('button', { name: /^Hệ thống/ });
  await spaceFilter.focus();
  await page.keyboard.press('Space');
  assert.equal(await spaceFilter.getAttribute('aria-pressed'), 'true');
  assert.equal(await page.locator('#project-campus').isVisible(), true);
  assert.equal(await page.locator('#project-lens').isVisible(), false);
  assert.equal(await page.getByRole('status').innerText(), 'Hiển thị 1 trên 2 dự án');
  for (const [filter, expected, count] of [['product', ['project-campus', 'project-lens'], 'Hiển thị 2 trên 2 dự án'], ['data', ['project-lens'], 'Hiển thị 1 trên 2 dự án'], ['all', ['project-campus', 'project-lens'], 'Hiển thị 2 trên 2 dự án']]) {
    const button = page.locator(`[data-filter="${filter}"]`);
    await button.focus();
    await page.keyboard.press('Enter');
    assert.equal(await button.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('[aria-pressed="true"]').count(), 1);
    assert.equal(await page.getByRole('status').innerText(), count);
    for (const id of ['project-campus', 'project-lens']) assert.equal(await page.locator('#' + id).isVisible(), expected.includes(id));
  }
  results.filtering = 'Enter + Space, native buttons, and live result count verified; mouse clicks use the same handler';

  // A clean document/asset reload after interaction.
  await page.reload({ waitUntil: 'networkidle' });
  const mainAssets = [
    ['/', 'document', 'text/html', 200],
    ['/css/styles.css', 'stylesheet', 'text/css', 200],
    ['/js/app.js', 'script', 'javascript', 200],
    ['/assets/team.svg', 'image', 'image/svg+xml', 200],
  ];
  for (const [pathname, type, mime, status] of mainAssets) {
    const response = await page.request.get(base.origin + pathname);
    assert.equal(response.status(), status, pathname);
    assert.equal(response.headers()['content-type'].includes(mime), true, pathname);
    assert.equal(response.headers()['server'], 'nginx', pathname);
    results[type] = { method: 'GET', url: pathname, status, resourceType: type, contentType: response.headers()['content-type'], bytes: (await response.body()).byteLength };
  }
  const missing = await page.request.get(base.origin + '/api/does-not-exist');
  assert.equal(missing.status(), 404);
  assert.equal(missing.headers()['content-type'].includes('text/html'), true);
  results.missing = { method: 'GET', url: '/api/does-not-exist', status: missing.status(), resourceType: 'document', contentType: missing.headers()['content-type'], bytes: (await missing.body()).byteLength };
  const missingAsset = await page.request.get(base.origin + '/assets/missing.png');
  assert.equal(missingAsset.status(), 404);
  assert.equal(missingAsset.headers()['content-type'].includes('text/html'), true);
  const dir = await page.request.get(base.origin + '/assets/');
  // Nginx denies directory listing when no index file exists.
  assert.equal(dir.status(), 403);
  const blockedSource = await page.request.get(base.origin + '/../server/nginx.conf');
  assert.notEqual(blockedSource.status(), 200);
  results.missingAsset = { method: 'GET', url: '/assets/missing.png', status: missingAsset.status(), contentType: missingAsset.headers()['content-type'] };
  results.directoryIndex = 'No directory listing; GET /assets/ is 403';
  results.sourceNotExposed = `GET /../server/nginx.conf -> ${blockedSource.status()}`;

  // viewport checks, inspecting geometry rather than trusting the stylesheet.
  for (const [name, width, height] of [['mobile', 390, 844], ['tablet', 768, 1024], ['wide', 1440, 1000]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(120);
    await page.screenshot({ path: path.join(evidence, `${name}.png`), fullPage: true });
    const dims = await page.evaluate(() => {
      const fields = [...document.querySelectorAll('.project-info')].map(el => Math.round(el.getBoundingClientRect().left));
      return { innerWidth, rootScrollWidth: document.documentElement.scrollWidth, bodyScrollWidth: document.body.scrollWidth, columns: new Set(fields).size, heroWidth: Math.round(document.querySelector('.hero-grid').getBoundingClientRect().width) };
    });
    assert.ok(dims.rootScrollWidth <= width && dims.bodyScrollWidth <= width, `${name}: horizontal overflow ${JSON.stringify(dims)}`);
    // At tablet (768px) the profiles/projects stay two-column; mobile stacks.
    assert.equal(dims.columns, width >= 768 ? 2 : 1, `${name}: project columns`);
    results[name] = dims;
  }
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.evaluate(() => window.scrollTo(0, 0));

  // The explicit 404 navigation changes the page and is not a broken production dependency.
  const bad = await page.goto(base.origin + '/api/does-not-exist', { waitUntil: 'networkidle' });
  assert.equal(bad.status(), 404);
  assert.equal(await page.locator('h1').innerText(), 'Trang này chưa tồn tại.');
  await page.screenshot({ path: path.join(evidence, '404.png'), fullPage: true });
  // Chromium has one console message for our deliberate top-level 404 document.
  const expectedConsole = errors.length === 1 && /status of 404/.test(errors[0]);
  assert.ok(expectedConsole, errors.join('\n'));
  assert.equal(rejections.length, 0, JSON.stringify(rejections));
  results.browser = { console: errors, expected404Console: true, failedRequests: rejections };
  summaries.acceptance = results;
  summaries.responses = responseLog;
} finally {
  await browser.close();
}
await writeFile(path.join(evidence, 'verification.json'), JSON.stringify(summaries, null, 2) + '\n', 'utf8');
console.log(JSON.stringify(summaries, null, 2));
