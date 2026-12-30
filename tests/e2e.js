// Real-browser journeys against the built site. Network calls are stubbed.
const assert = require('assert');
const fs = require('fs');
const http = require('http');
const { chromium } = require('playwright');

const server = http.createServer((req, res) => {
  const js = req.url.startsWith('/app.js');
  res.setHeader('Content-Type', js ? 'text/javascript' : 'text/html; charset=utf-8');
  res.end(fs.readFileSync(js ? 'dist/app.js' : 'dist/index.html'));
});

(async () => {
  await new Promise((r) => server.listen(0, r));
  const base = `http://localhost:${server.address().port}/`;
  const browser = await chromium.launch();
  try {
    for (const width of [375, 1280]) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      const errors = [];
      page.on('pageerror', (e) => errors.push(e.message));
      await page.route('https://raw.githubusercontent.com/**', (r) => r.fulfill({ body: '# Stub doc\n\n<script>window.pwned=1</script>', headers: { 'access-control-allow-origin': '*' } }));
      await page.route('https://mermaid.ink/**', (r) => r.abort());
      const fits = async (name) => assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${name} overflows at ${width}px`);

      await page.goto(base); await fits('home');
      assert.strictEqual(await page.locator('.card').count(), 17);
      await page.click('text=Builder'); await page.waitForSelector('#json'); await fits('builder');
      for (const scheme of ['light', 'dark']) {
        await page.emulateMedia({ colorScheme: scheme });
        const palette = await page.evaluate(() => {
          const option = getComputedStyle(document.querySelector('#theme option'));
          const body = getComputedStyle(document.body);
          return { optionColor: option.color, optionBackground: option.backgroundColor, pageColor: body.color, pageBackground: body.backgroundColor };
        });
        assert.strictEqual(palette.optionColor, palette.pageColor, `${scheme} option text matches page text`);
        assert.strictEqual(palette.optionBackground, palette.pageBackground, `${scheme} option background matches page background`);
      }
      await page.selectOption('#theme', 'nord');
      assert((await page.inputValue('#json')).includes('"nord"'), 'form updates JSON');
      await page.fill('#json', '{"md":"https://raw.githubusercontent.com/u/r/main/a.md","theme":"sepia"}');
      assert.strictEqual(await page.inputValue('#theme'), 'sepia', 'JSON updates form');
      const link = await page.textContent('#url');
      await page.fill('#json', '{bad');
      assert((await page.textContent('#status')).startsWith('Invalid JSON'));
      await page.fill('#json', '{"md":"https://evil.example/a.md"}');
      assert((await page.textContent('#url')).startsWith('Fix'), 'blocked host gives no link');

      await page.goto(link); await page.waitForSelector('#mdr-ui', { state: 'attached' });
      assert((await page.textContent('h1')).includes('Stub doc'));
      assert.strictEqual(await page.evaluate(() => window.pwned), undefined);
      await page.selectOption('#mdr-ui select', 'dracula');
      assert(page.url().includes('theme=dracula'));
      await page.goto(`${link}&embed=true`); await page.waitForSelector('h1');
      assert.strictEqual(await page.locator('#mdr-ui').count(), 0);
      await page.goto(`${base}?demo`); await page.waitForSelector('#mdr-ui', { state: 'attached' }); await fits('demo');
      await page.goto(`${base}?docs`); await page.waitForSelector('#mdr-ui', { state: 'attached' }); await fits('guide');
      await page.goto(`${base}?url=http://x.test/a.md`); await page.waitForSelector('text=Return home');
      assert.deepStrictEqual(errors, []);
      await page.close();
      console.log(`ok ${width}px`);
    }
  } finally {
    await browser.close(); server.close();
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
