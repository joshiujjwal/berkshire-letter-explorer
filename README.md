# Berkshire Letter Explorer

🚧 Early Development

A simple public GitHub Pages site for exploring Berkshire Hathaway shareholder letters, concise lessons, and a sourced market-return comparison from 1977 onward.

## Stack

- Plain HTML, CSS, and JavaScript ES modules
- Checked-in JSON data assets
- Node built-in test runner
- GitHub Pages static deployment

## Getting started

```bash
npm install
npm run check
npm run dev
```

Open <http://127.0.0.1:4173/>.

## Browser checks

```bash
npx playwright install chromium
npm run test:browser
```

Playwright checks the landing page in desktop and mobile Chromium, using local data
and a project-prefixed static server. Analytics checks also serve an intercepted
production-URL fixture and block all external requests, so no test traffic reaches
Google. The Pages workflow runs these checks before deployment. Browser reports
and traces are ignored by Git.

## Optional GA4 audience measurement (disabled)

Tracking is **disabled**: `site/src/analytics-config.js` exports an empty
`measurementId`. No Google tag is loaded in that state. This is a public
configuration value, not a credential; do not put account tokens in the site.
The Pages workflow publishes `site/` directly, with no build-time secrets.

To activate after account-owner review:

1. Obtain the real `G-...` measurement ID from the GA4 **web data stream for this
   project**, with stream URL
   `https://joshiujjwal.github.io/berkshire-letter-explorer/`.
2. In that stream, turn **Enhanced Measurement off entirely** (including page
   views/history changes, site search, outbound clicks, downloads, scrolls,
   video and forms). Turn off Google Signals and user-provided data collection;
   do not enable User-ID, advertising features, or additional event tags.
   The integration sends its own single page view; automatic events must not
   collect search text or changing URLs.
3. Review the cookie/privacy requirements for the intended audience before
   activation; this integration is not a consent banner. If prior consent is
   required, keep the ID empty until consent gating is implemented.
4. Set `measurementId` to that real ID in `site/src/analytics-config.js` and
   update the on-page privacy disclosure in `site/index.html` to say measurement
   is enabled. Never use a placeholder ID.
5. Run `npm run check` and `npm run test:browser`, review the diff, and merge
   through the normal Pages process. After owner-approved deployment, the
   account owner can verify a permitted real visit in GA4 Realtime; deterministic
   tests do not contact Google or generate test visits.

When configured, analytics runs only over HTTPS on the exact production host
and `/berkshire-letter-explorer/` or `/berkshire-letter-explorer/index.html`.
Local development, previews and other projects never load the tag. Do Not Track
and Global Privacy Control suppress it before any Google request. The explorer
has no dependency on the tag loading or being permitted.

Only one explicit page view is queued per document, using a fixed title and
canonical project URL. Query strings, hashes/year selections, referrer URLs,
search inputs and theme selections are not sent by this integration; no custom
interaction events, user identifiers or personal-data fields are configured.
Google may still process network/device information and use GA cookies when
enabled. Google Signals and ad-personalization signals are also disabled in tag
configuration. Disable measurement again by restoring the empty ID and the
disabled disclosure. Account-side Enhanced Measurement settings remain an
activation prerequisite because they cannot be enforced by this repository.

## Source boundaries

This project links to Berkshire Hathaway's official archive. It stores original summaries and structured citations, not full letters or PDFs. It is unaffiliated with Berkshire Hathaway and is not financial advice.

## Contributing

Use red/green TDD in vertical slices: write one failing behavior test, implement the minimum passing code, then review the diff. PRs need test output, source-review notes for changed letter content, and manual evidence for browser changes. Keep PRs focused and do not publish unreviewed generated content.
