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

* **Freeze the clock in your tests.** Playwright's [Clock API](https://playwright.dev/docs/clock) pins the browser time to a fixed value. End the date with `Z` (UTC), so it is the same instant on every machine, and [set the time zone](#set-the-locale-and-time-zone) too:

  ```js
  await page.clock.setFixedTime(new Date("2024-10-10T10:00:00Z"));
  ```
* **Pin dates in your test data.** If your UI renders dates from seeded data, run a script that resets those dates just before your tests, so relative labels like "2 days ago" stay constant.

### Set the locale and time zone

A frozen date can still render as different text on two machines. By default, Playwright uses the time zone of the machine it runs on, so `2024-10-10T10:00:00Z` shows as 10:00 AM in a CI job running in UTC and 12:00 PM on a laptop in Paris. The locale changes the format too: `10/10/2024` in `en-US`, `10.10.2024` in `de-DE`.

Set both in your Playwright configuration:

{% code title="playwright.config.ts" %}
```ts
import { defineConfig } from "@playwright/test";

export default defineConfig({
  use: {
    locale: "en-US",
    timezoneId: "UTC",
  },
});
```
{% endcode %}

To test another locale or time zone, override them for a file or a group of tests with `test.use()`. See [Locale & Timezone](https://playwright.dev/docs/emulation#locale--timezone) in the Playwright documentation.
