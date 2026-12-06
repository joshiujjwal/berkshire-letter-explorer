# Berkshire Letter Explorer - Task Breakdown

## How to Use This File

1. Write one behavior test first and confirm it fails.
2. Implement until that test passes.
3. Review the diff manually.
4. Commit with a descriptive message.
5. Update AGENTS.md, CLAUDE.md, or this TODO when the workflow learns something durable.

## Phase 0: Foundation ✅

- [x] Create static project scaffold.
- [x] Add data and performance public modules.
- [x] Add first red/green Node tests.
- [x] Add local validation command.

## Phase 1: Source Catalogue 🟨

- [x] Capture the official 1977-2024 source list.
- [x] Record 1998-2003 landing pages with actual PDF document URLs.
- [ ] Re-run source audit immediately before public publication.

## Phase 2: Explorer UI 🟨

- [x] Render searchable, theme-filterable timeline.
- [x] Render selected letter cards with source links.
- [x] Render native SVG performance chart and accessible table.
- [x] Add approved development-only Playwright browser checks for startup, filters, year links, error reporting, keyboard navigation, and narrow layouts.

## Phase 3: Editorial Review ⬜

- [ ] Replace source-linked draft summaries with fully reviewed letter-by-letter explainers.
- [ ] Add paragraph/page-level citations for every summary and lesson.
- [ ] Verify author and publication metadata per letter.

## Phase 4: Ship ⬜

- [ ] Restore GitHub CLI auth.
- [ ] Create public repository if available.
- [ ] Enable GitHub Pages from an allowlisted site artifact.
- [ ] Verify deployed hash links and project-prefix assets.

## Lessons Learned 📝

- The official index points 1998-2003 to HTML landing pages; those pages link to the real PDF letters.
- The 2024 performance table uses Berkshire per-share market value and S&P 500 with dividends, not book value.
