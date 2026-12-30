// Refresh the desktop pictures from a clean Setup release checkout. In that checkout:
// pnpm install --frozen-lockfile && node scripts/start_browser_fixture.mjs
// Then run node deploy/site/capture-setup.mjs <setup-checkout> from Factory, with
// FFmpeg and Playwright Chromium installed. The web picture uses the public web
// edition in a separate empty context. Review the crops and HTML dimensions.
import { writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const load = createRequire(resolve(process.argv[2], 'package.json'));
const { chromium } = load('@playwright/test');
const { version } = load('./package.json');
const site = import.meta.dirname;
const blog = 'blog/articles/hoi4-agentic-setup/';
const guide = 'src/img/getstarted/';
const origin = 'http://127.0.0.1:1421/';
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ deviceScaleFactor: 2, reducedMotion: 'reduce' });
  await page.route('**/*', route => route.request().url().startsWith(origin) ? route.continue() : route.abort());
  await page.addInitScript(() => {
    const projectRoot = 'D:\\Mods\\atlantis_rising';
    window.__HOI4_FIXTURE_PATCH__ = { identity: { projectRoot, launcherDescriptorPath: projectRoot + '.mod' } };
  });

  async function scene(name, width) {
    await page.setViewportSize({ width, height: 1180 });
    await page.goto(origin + (name === 'home' ? '?home=empty' : '?screenshot=' + name));
    await page.locator('#screen-title').waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (await page.locator('.brand-version').innerText() !== 'Version ' + version) throw Error('Wrong Setup build');
  }
  async function save(file, selector, edge = 'bottom', fullWidth = false, source = page) {
    const box = await source.locator(selector).first().boundingBox();
    const x = fullWidth ? 0 : box.x - 18;
    const y = fullWidth ? 0 : 78;
    const width = fullWidth ? source.viewportSize().width : box.width + 36;
    const height = Math.round(box.y + (edge === 'bottom' ? box.height + 16 : -9)) - y;
    const clip = { x, y, width, height };
    const jpg = file.endsWith('.jpg');
    const data = await source.screenshot({ clip, type: jpg ? 'jpeg' : 'png', ...(jpg && { quality: 95 }) });
    const output = resolve(site, file);
    if (jpg) {
      await writeFile(output, data);
    } else {
      execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-i', 'pipe:0', '-quality', '93', '-compression_level', '5', output], { input: data });
    }
    console.log(file, width * 2, height * 2);
  }

  await scene('home', 878);
  await save(guide + 'start.webp', '.home-start');
  await scene('identity', 925);
  await save(guide + 'identity.webp', '.identity-summary');
  await scene('ready', 878);
  await save(guide + 'ready.webp', '.completion-hero');
  await scene('home', 1280);
  await save('../docs/assets/setup-home.webp', '.mods-learn', 'bottom', true);
  await scene('identity', 1280);
  await save(blog + 'identity.webp', '.identity-summary');
  await scene('ready', 1280);
  await save(blog + 'cover.jpg', '.first-message');
  await save('src/img/setup-card.webp', '.first-message');
  await scene('environments', 1140);
  await save(blog + 'clients.webp', '.coding-clients');
  await scene('recovery', 1140);
  await save(blog + 'recovery.webp', '.recovery-banner');
  await scene('maintenance', 1140);
  await save(blog + 'maintain.webp', '.usage-settings', 'top');
  await scene('components', 1280);
  await save('../docs/assets/setup-parts.webp', '.component-list');

  const web = await browser.newPage({ viewport: { width: 1280, height: 910 }, deviceScaleFactor: 2, reducedMotion: 'reduce', serviceWorkers: 'block' });
  const app = 'https://hoi4factory.app/setup/';
  await web.route('**/*', route => {
    const request = route.request();
    const url = request.url();
    return request.method() === 'GET' && (url === app || url.startsWith(app + 'assets/')) ? route.continue() : route.abort();
  });
  await web.goto(app, { waitUntil: 'networkidle' });
  await web.getByText('Start your first mod', { exact: true }).first().waitFor();
  await save('../docs/assets/setup-web.webp', '.mods-learn', 'bottom', true, web);
} finally {
  await browser.close();
}
