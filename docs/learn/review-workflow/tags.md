---
description: Categorize and filter screenshots by tag or by language so you can focus a build review on the changes you care about.
---

# Tags

Tags let you categorize screenshots so you can quickly filter a build down to the changes you care about. For example, you might tag screenshots by page area, feature, or test suite and then review only the relevant subset during a build review.

### Filtering by tags in the UI

![The snapshot list filtered by a snapshot tag, with the filter menu open on the test tags](<../../.gitbook/assets/filter button 2 3476f14b8e3670b8e55d112ce91efa7b.png>)

1. Open a build in Argos.
2. Click the **Filter button**.
3. Select one or more tags to narrow the screenshot list.
4. Once selected, a filter chip appears.

### Where tags come from

Tags can come from two sources in [screenshot metadata](../../sdks-reference/screenshot-metadata.md):

| Source         | Field       | Description                                                                                                                                       |
| -------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Screenshot** | `tags`      | Custom tags you define to categorize the screenshot itself.                                                                                       |
| **Test**       | `test.tags` | Tags inherited from the test that generated the screenshot (e.g. Playwright [test tags](https://playwright.dev/docs/test-annotations#tag-tests)). |

### Adding custom tags through SDKs

#### Playwright

Playwright test tags are automatically forwarded to Argos. You have several options for how to add tags to your Playwright tests.

<pre class="language-ts" data-title="tests/homepage.spec.ts"><code class="lang-ts"><strong>import { test } from "@playwright/test";
</strong>import { argosScreenshot } from "@argos-ci/playwright";

// Option 1: At the describe level with the @ prefix
test.describe("Homepage @desktop @homepage", () => {
  // Option 2: In the test name with the @ prefix
  test("homepage @desktop @homepage", async ({ page }) => {
    await page.goto("/");
    await argosScreenshot(page, "homepage");
  });

  // Option 3: As a test option
  test("homepage", { tag: ["@desktop", "@homepage"] }, async ({ page }) => {
    await page.goto("/");
    await argosScreenshot(page, "homepage");
  });

  // Option 4: In the argosScreenshot options
  test("homepage", async ({ page }) => {
    await page.goto("/");
    await argosScreenshot(page, "homepage", {
      tag: ["@desktop", "@homepage"],
    });
  });
});
</code></pre>

Read the [Playwright test tags documentation](https://playwright.dev/docs/test-annotations#tag-tests) for more details on how to use test tags in your tests.

#### Cypress

In Cypress, you can add tags to screenshots through the `tag` option in the `cy.argosScreenshot` command.

{% code title="cypress/e2e/homepage.cy.js" %}
```js
it("screenshot homepage", () => {
  cy.visit("http://localhost:3000/");
  cy.argosScreenshot("homepage", { tag: ["@desktop", "@homepage"] });
});
```
{% endcode %}

#### Puppeteer

In Puppeteer, you can add tags to screenshots through the `tag` option in the `argosScreenshot` function.

{% code title="screenshot.mjs" %}
```js
import puppeteer from "puppeteer";
import { argosScreenshot } from "@argos-ci/puppeteer";

const browser = await puppeteer.launch();
const page = await browser.newPage();
await page.goto("http://localhost:3000/");
await argosScreenshot(page, "homepage", {
  tag: ["@desktop", "@homepage"],
});
await browser.close();
```
{% endcode %}

### Filter by language

To review a multilingual site one language at a time, use the **Language** filter instead of a tag per language. It is in the same filter menu as tags, and the **Metadata** panel of a snapshot shows its language.

The Playwright, Puppeteer, Cypress, Storybook, and Vitest SDKs read the language from the `lang` attribute of the page when they take the screenshot:

```html
<html lang="de">
```

The browser's own language, such as Playwright's `locale` setting, is not used.

If your site keeps the same `lang` in every language, set the language yourself:

* **Playwright, Puppeteer, and Cypress**: pass the `locale` option, a [BCP 47 language tag](https://developer.mozilla.org/en-US/docs/Glossary/BCP_47_language_tag) such as `de` or `fr-CH`.

  ```ts
  await argosScreenshot(page, "homepage", { locale: "de" });
  ```
* **Storybook**: set `lang` from your locale global. See [Filter modes by language](../how-to-guides/visual-coverage/storybook-story-modes.md#filter-modes-by-language).
* **Vitest**: set `document.documentElement.lang` in your test before the screenshot. Vitest's test page is in `en` by default.

{% hint style="info" %}
**The Language filter doesn't show?** It appears when the snapshots of a build have at least two languages. Check the language in the **Metadata** panel of a snapshot. If there is none, add `lang` to your pages or update your SDK: the language is recorded from `@argos-ci/playwright` 8.1.0, `@argos-ci/puppeteer` 7.1.0, `@argos-ci/cypress` 8.1.0, `@argos-ci/storybook` 7.1.4, and `@argos-ci/vitest` 0.12.5.
{% endhint %}
