---
description: >-
  Hide or freeze dynamic dates and times to remove a common source of flaky
  visual diffs in Argos.
---

# Stabilize date & time

Dates and times change between test runs, so any visible timestamp produces a diff on every build. Hide them from screenshots, or freeze them so they render the same value on every run.

### Hide the date

Add the `data-visual-test="transparent"` [Argos helper](argos-helpers.md) to render the element invisible in screenshots while keeping its layout space:

```html
<time data-visual-test="transparent">Oct 10, 2024</time>
```

### Freeze the date

To keep dates visible in your screenshots, make them deterministic instead:

* **Freeze the clock in your tests.** Playwright's [Clock API](https://playwright.dev/docs/clock) pins the browser time to a fixed value:

  ```js
  await page.clock.setFixedTime(new Date("2024-10-10T10:00:00Z"));
  ```
* **Pin dates in your test data.** If your UI renders dates from seeded data, run a script that resets those dates just before your tests, so relative labels like "2 days ago" stay constant.

### Keep the formatting consistent

A fixed clock does not fix the locale or time zone used to display a date. The same instant can still render as different text, producing a visual diff. Use an explicit offset (such as `Z` for UTC) in the fixed date and set consistent [locale and time zone options](https://playwright.dev/docs/emulation#locale--timezone) when creating the browser context.

When reusing an existing remote browser profile, check the effective formatting locale and time zone before capturing the screenshot. Apply any changes using the browser provider's lifecycle (for example, [Cloudbrowser applies browser preference changes on resume](https://cloudbrowser.tv/changelog/2026-12)), rather than assuming that connecting a new test client resets the browser's defaults.
