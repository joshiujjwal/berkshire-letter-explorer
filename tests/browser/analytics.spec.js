import { test, expect } from '@playwright/test';

const productionUrl = 'https://joshiujjwal.github.io/berkshire-letter-explorer/';
const measurementId = 'G-TESTONLY01';

const mockProduction = async (page, id = measurementId) => {
  const externalRequests = [];
  await page.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (!url.href.startsWith(productionUrl)) {
      externalRequests.push(url.href);
      await route.abort();
      return;
    }
    const path = url.pathname.slice('/berkshire-letter-explorer/'.length) || 'index.html';
    if (path === 'src/analytics-config.js') {
      await route.fulfill({
        contentType: 'text/javascript',
        body: `export const measurementId = ${JSON.stringify(id)};`,
      });
      return;
    }
    const allowed = [
      'index.html', 'styles.css', 'src/main.js', 'src/data.js',
      'src/performance.js', 'src/chart.js', 'src/analytics-entry.js',
      'src/analytics.js', 'data/letters.json', 'data/performance.json',
    ];
    if (!allowed.includes(path)) throw new Error(`Unexpected production fixture request: ${url.href}`);
    const contentType = path.endsWith('.js') ? 'text/javascript' :
      path.endsWith('.json') ? 'application/json' :
        path.endsWith('.css') ? 'text/css' : 'text/html';
    await route.fulfill({ path: new URL(`../../site/${path}`, import.meta.url).pathname, contentType });
  });
  return externalRequests;
};

test('disabled production configuration makes no Google requests and preserves the explorer', async ({ page }) => {
  const externalRequests = await mockProduction(page, '');
  await page.goto(productionUrl);
  await expect(page.getByRole('article')).toContainText('2024 Berkshire Hathaway shareholder letter');
  await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
  expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
  expect(externalRequests).toEqual([]);
});

test('production queues one sanitized page view and stays usable when Google is blocked', async ({ page }) => {
  const errors = [];
  const warnings = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => {
    if (message.type() === 'warning') warnings.push(message.text());
  });
  const externalRequests = await mockProduction(page);
  await page.goto(`${productionUrl}index.html?email=private@example.test&q=secret&utm_campaign=private#year=1977`);
  await expect(page.getByRole('article')).toContainText('1977 Berkshire Hathaway shareholder letter');
  await expect.poll(() => warnings).toContain('Audience measurement could not load; the explorer works without it.');
  await page.getByRole('searchbox', { name: 'Search letters' }).fill('insurance');
  await page.getByRole('combobox', { name: 'Theme', exact: true }).selectOption({ label: 'insurance' });
  await page.getByRole('list', { name: 'Letter years' }).getByRole('button', { name: '1978', exact: true }).click();
  await expect(page.getByRole('article')).toContainText('1978 Berkshire Hathaway shareholder letter');
  await expect(page.getByRole('status')).toBeEmpty();

  const commands = await page.evaluate(() => window.dataLayer.map((command) => Array.from(command)));
  expect(commands).toHaveLength(3);
  expect(commands[1][2]).toMatchObject({
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });
  expect(commands[2]).toEqual(['event', 'page_view', {
    send_to: measurementId,
    page_location: productionUrl,
    page_referrer: '',
    page_title: 'Berkshire Letter Explorer',
  }]);
  expect(JSON.stringify(commands)).not.toMatch(/private|secret|1977|1978|insurance/);
  expect(externalRequests).toEqual([`https://www.googletagmanager.com/gtag/js?id=${measurementId}`]);
  expect(errors).toEqual([]);
});

for (const [signal, value] of [['globalPrivacyControl', true], ['doNotTrack', '1']]) {
  test(`${signal} prevents Google requests on production`, async ({ page }) => {
    const externalRequests = await mockProduction(page);
    await page.addInitScript(({ signal, value }) => {
      Object.defineProperty(navigator, signal, { value, configurable: true });
    }, { signal, value });
    await page.goto(productionUrl);
    await expect(page.getByRole('article')).toContainText('2024 Berkshire Hathaway shareholder letter');
    await expect(page.locator('script[src*="googletagmanager"]')).toHaveCount(0);
    expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
    expect(externalRequests).toEqual([]);
  });
}

test('even a configured local preview never loads analytics', async ({ page }) => {
  const externalRequests = [];
  await page.route('**/*', async (route) => {
    if (new URL(route.request().url()).origin !== 'http://127.0.0.1:4175') {
      externalRequests.push(route.request().url());
      await route.abort();
      return;
    }
    if (route.request().url().endsWith('/src/analytics-config.js')) {
      await route.fulfill({
        contentType: 'text/javascript',
        body: `export const measurementId = '${measurementId}';`,
      });
      return;
    }
    await route.continue();
  });
  await page.goto('./');
  await expect(page.getByRole('article')).toContainText('2024 Berkshire Hathaway shareholder letter');
  expect(await page.evaluate(() => window.dataLayer)).toBeUndefined();
  expect(externalRequests).toEqual([]);
});
