import { test, expect } from '@playwright/test';

test('initial load renders an accessible comparison chart and annual table', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('./');

  await expect(page.getByRole('heading', { name: '2024 Berkshire Hathaway shareholder letter' })).toBeVisible();
  await expect(page.getByRole('status')).toBeEmpty();
  const chart = page.getByRole('img', { name: 'Hypothetical growth of $100 invested at the start of 1977' });
  await expect(chart).toBeVisible();
  await expect(chart).toHaveAccessibleDescription(/S&P 500 including dividends/);
  await expect(chart.locator('path.series')).toHaveCount(2);
  await page.getByText('Show annual data table', { exact: true }).click();
  await expect(page.locator('#performance-table tbody tr')).toHaveCount(48);
  await expect(page.locator('#performance-table tbody tr').first()).toContainText('1977');
  expect(errors).toEqual([]);
});

test('year selection exposes the active year and preserves official source links', async ({ page }) => {
  await page.goto('./');
  const years = page.getByRole('list', { name: 'Letter years' });
  await expect(years.getByRole('button', { name: '2024', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await years.getByRole('button', { name: '1977', exact: true }).click();
  await expect(page).toHaveURL(/#year=1977$/);
  await expect(years.getByRole('button', { name: '1977', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(years.getByRole('button', { name: '2024', exact: true })).toHaveAttribute('aria-pressed', 'false');
  await expect(page.getByRole('article')).toContainText('1977 Berkshire Hathaway shareholder letter');
  await expect(page.getByRole('article').getByRole('link', { name: 'Official 1977 shareholder letter' }))
    .toHaveAttribute('href', 'https://www.berkshirehathaway.com/letters/1977.html');
});

test('search and theme filters combine and report no matching letters', async ({ page }) => {
  await page.goto('./');
  const years = page.getByRole('list', { name: 'Letter years' });
  await expect(years.getByRole('button')).toHaveCount(48);
  await page.getByRole('searchbox', { name: 'Search letters' }).fill('1977');
  await page.getByRole('combobox', { name: 'Theme', exact: true }).selectOption({ label: 'insurance' });
  await expect(years.getByRole('button')).toHaveCount(1);
  await expect(page.getByRole('article')).toContainText('1977 Berkshire Hathaway shareholder letter');
  await page.getByRole('searchbox', { name: 'Search letters' }).fill('no-such-letter');
  await expect(years).toContainText('No letters match the current filters.');
  await expect(years.getByRole('button')).toHaveCount(0);
  await page.getByRole('searchbox', { name: 'Search letters' }).fill('');
  await page.getByRole('combobox', { name: 'Theme', exact: true }).selectOption('');
  await expect(years.getByRole('button')).toHaveCount(48);
});

test('project-prefixed entry points load data and honor year hashes', async ({ page }) => {
  await page.goto('./#year=1998');
  await expect(page.getByRole('article')).toContainText('1998 Berkshire Hathaway shareholder letter');
  await expect(page.locator('#performance-table tbody tr')).toHaveCount(48);
  await page.goto('./index.html#year=1900');
  await expect(page.getByRole('status')).toHaveText('Year 1900 is not available. Showing 2024.');
  await expect(page.getByRole('article')).toContainText('2024 Berkshire Hathaway shareholder letter');
});

test('data-loading failures remain explicit', async ({ page }) => {
  await page.route('**/data/letters.json', (route) => route.fulfill({ status: 503, body: 'Unavailable' }));
  await page.goto('./');
  await expect(page.getByRole('status')).toHaveText('Could not load ./data/letters.json: HTTP 503');
  await expect(page.getByRole('status')).toBeVisible();
});

test('keyboard users can skip to content and reach the explorer controls', async ({ page }) => {
  await page.goto('./');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.getByRole('searchbox', { name: 'Search letters' }).focus();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('combobox', { name: 'Theme', exact: true })).toBeFocused();
});

test('narrow screens contain chart and table overflow within their panels', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto('./');
  await expect(page.getByRole('img')).toBeVisible();
  await page.getByText('Show annual data table', { exact: true }).click();
  await expect(page.locator('#performance-table tbody tr')).toHaveCount(48);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  await page.getByRole('searchbox', { name: 'Search letters' }).scrollIntoViewIfNeeded();
  await expect(page.getByRole('searchbox', { name: 'Search letters' })).toBeVisible();
});
