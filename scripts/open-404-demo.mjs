// Manual demo: load a clean home page and issue ONE deliberate request for a missing resource.
// Nothing under site/ is modified. Nginx receives the missing path and returns 404.
// Runs with a visible Chromium profile (separate from your normal browser). Open F12 > Network.
import { chromium } from 'patchright';
import { existsSync } from 'node:fs';
const installedChrome = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const executablePath = process.env.BROWSER_PATH || (existsSync(installedChrome) ? installedChrome : undefined);
const browser = await chromium.launch({ headless: false, executablePath });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
page.on('console', message => console.log(`[console.${message.type()}] ${message.text()}`));
page.on('response', response => console.log(`${response.status()} ${response.request().resourceType().padEnd(10)} ${response.url()}`));
await page.goto('http://127.0.0.1:8080/', { waitUntil: 'networkidle' });
console.log('HOME READY — DevTools > Network is part of the visible browser if opened with F12.');

const result = await page.evaluate(async () => {
  const response = await fetch('/api/does-not-exist');
  const text = await response.text();
  return { ok: response.ok, status: response.status, contentType: response.headers.get('content-type'), has404Page: text.includes('404.') };
});
console.log('DELIBERATE ERROR REQUEST:', JSON.stringify(result));
console.log('Leave this browser open while taking your Network screenshot; press Ctrl+C here to stop the demo.');
await new Promise(() => { });
