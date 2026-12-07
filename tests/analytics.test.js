import assert from 'node:assert/strict';
import test from 'node:test';
import { initializeAnalytics } from '../site/src/analytics.js';

const productionUrl = 'https://joshiujjwal.github.io/berkshire-letter-explorer/';
// A test-only value, never used by the published configuration.
const measurementId = 'G-TESTONLY01';

const browser = (url = productionUrl, privacy = {}) => {
  const scripts = [];
  const warnings = [];
  const window = {
    location: new URL(url),
    navigator: {},
    console: { warn: (message) => warnings.push(message) },
    ...privacy,
  };
  const document = {
    createElement: () => ({}),
    head: { append: (script) => scripts.push(script) },
  };
  return { window, document, scripts, warnings };
};

test('analytics is off without an explicit valid public measurement ID', () => {
  for (const id of ['', undefined, 'G-REPLACE-ME', 'not-an-id']) {
    const environment = browser();
    assert.equal(initializeAnalytics({ ...environment, measurementId: id }), false);
    assert.equal(environment.scripts.length, 0);
    assert.equal(environment.window.dataLayer, undefined);
  }
});

test('analytics only loads on the exact HTTPS production host and entry paths', () => {
  for (const url of [
    'http://127.0.0.1:4173/',
    'http://localhost:4173/berkshire-letter-explorer/',
    'http://joshiujjwal.github.io/berkshire-letter-explorer/',
    'https://joshiujjwal.github.io/',
    'https://joshiujjwal.github.io/another-project/',
    'https://preview.example/berkshire-letter-explorer/',
    `${productionUrl}preview/`,
    `${productionUrl}index.html/`,
  ]) {
    const environment = browser(url);
    assert.equal(initializeAnalytics({ ...environment, measurementId }), false, url);
    assert.equal(environment.scripts.length, 0, url);
    assert.equal(environment.window.dataLayer, undefined, url);
  }
  for (const url of [productionUrl, `${productionUrl}index.html`]) {
    const environment = browser(url);
    assert.equal(initializeAnalytics({ ...environment, measurementId }), true, url);
    assert.equal(environment.scripts.length, 1, url);
  }
});

test('browser Do Not Track and Global Privacy Control prevent all analytics loading', () => {
  for (const privacy of [
    { navigator: { doNotTrack: '1' } },
    { navigator: { doNotTrack: 'yes' } },
    { doNotTrack: '1' },
    { navigator: { msDoNotTrack: '1' } },
    { navigator: { globalPrivacyControl: true } },
  ]) {
    const environment = browser(productionUrl, privacy);
    assert.equal(initializeAnalytics({ ...environment, measurementId }), false);
    assert.equal(environment.scripts.length, 0);
    assert.equal(environment.window.dataLayer, undefined);
  }
});

test('one page view uses only canonical URL and fixed title, without query, hash or referrer', () => {
  const environment = browser(`${productionUrl}index.html?email=private@example.test&q=insurance&utm_campaign=secret#year=1977`);
  assert.equal(initializeAnalytics({ ...environment, measurementId }), true);
  const commands = environment.window.dataLayer.map((command) => Array.from(command));
  assert.equal(commands[0][0], 'js');
  assert.deepEqual(commands.slice(1), [
    ['config', measurementId, {
      send_page_view: false,
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
      page_location: productionUrl,
      page_referrer: '',
      page_title: 'Berkshire Letter Explorer',
      ignore_referrer: true,
    }],
    ['event', 'page_view', {
      send_to: measurementId,
      page_location: productionUrl,
      page_referrer: '',
      page_title: 'Berkshire Letter Explorer',
    }],
  ]);
  const [script] = environment.scripts;
  assert.equal(script.src, `https://www.googletagmanager.com/gtag/js?id=${measurementId}`);
  assert.equal(script.async, true);
  assert.equal(script.referrerPolicy, 'no-referrer');

  environment.window.location.hash = '#year=2000';
  assert.equal(initializeAnalytics({ ...environment, measurementId }), false);
  assert.equal(environment.scripts.length, 1);
  assert.equal(environment.window.dataLayer.length, 3);
});

test('a blocked analytics script reports a warning without interrupting the explorer', () => {
  const environment = browser();
  initializeAnalytics({ ...environment, measurementId });
  assert.doesNotThrow(() => environment.scripts[0].onerror());
  assert.deepEqual(environment.warnings, [
    'Audience measurement could not load; the explorer works without it.',
  ]);
});
