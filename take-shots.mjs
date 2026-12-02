// take-shots.mjs — render Sproutwood Garden's 4 screenshots with headless Chromium.
// Serves game/ with the repo's serve.ts on port 8080, opens each ?shot= scene,
// waits 600 ms to settle, and saves a 1280x800 JPEG. Reports requests/errors.
import { chromium } from '/home/hatch/workspace/screenshot-tool/node_modules/playwright/index.mjs';
import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';

const shots = JSON.parse(readFileSync(new URL('./shots.json', import.meta.url), 'utf8'));
const server = spawn('node', ['serve.ts', '--port', '8080'], { cwd: new URL('.', import.meta.url).pathname, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1200));

const browser = await chromium.launch();
try {
  for (const shot of shots) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    let requests = 0, external = 0, errors = 0;
    page.on('request', (req) => { requests++; if (!req.url().startsWith('http://localhost:8080')) external++; });
    page.on('pageerror', () => errors++);
    page.on('console', (msg) => { if (msg.type() === 'error') errors++; });
    await page.goto(`http://localhost:8080/${shot.query}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(600);
    await page.screenshot({ path: `screenshots/${shot.name}`, type: 'jpeg', quality: 88 });
    console.log(`${shot.name}: requests=${requests} external=${external} errors=${errors}`);
    await page.close();
  }
} finally {
  await browser.close();
  server.kill();
}
console.log('done');
