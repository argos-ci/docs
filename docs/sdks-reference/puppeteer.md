---
description: >-
  Reference for @argos-ci/puppeteer: argosScreenshot options, stabilization, and
  viewports for visual testing with Puppeteer scripts.
---

# Puppeteer SDK reference (@argos-ci/puppeteer)

Puppeteer already offers a command to take screenshots. The official Argos Puppeteer integration uses it but also does several things:

* Ensuring all images are fully loaded.
* Ensuring all fonts are rendered.
* Confirming the absence of any `aria-busy` (loading) elements on the page.
* Concealing scrollbars.
* Obscuring text cursors or carets.
* Providing CSS utilities to simplify content hiding.

### Compatibility

* **Puppeteer** 1 or later.
* **Node.js** 22 or later.

### Installation

{% stepper %}
{% step %}
### Install package

```
npm install --save-dev @argos-ci/cli @argos-ci/puppeteer
```
{% endstep %}

{% step %}
### Use in your tests

`argosScreenshot` command stabilizes the UI and takes a screenshot.

_How to take a screenshot with `argosScreenshot` command_

```js
import puppeteer from "puppeteer";
import { argosScreenshot } from "@argos-ci/puppeteer";

describe("Integration test with visual testing", () => {
  it("loads the homepage", async () => {
    const browser = await puppeteer.launch();
    const page = await browser.newPage();
    await page.goto("http://localhost:3000");
    await argosScreenshot(page, "homepage");
    await browser.close();
  });
});
```

Screenshots are stored in the `screenshots/argos` folder, relative to the current directory. You can't configure this folder. To write a screenshot elsewhere, pass a path that ends in `.png` as its name, in a folder that exists, then upload that folder with `argos upload`.
{% endstep %}
{% endstepper %}

### API Overview

#### argosScreenshot(page, name\[, options])

* `page` - A `puppeteer` page instance
* `name` - The screenshot name; must be unique. If it ends with `.png`, it is treated as a path.
* `options` - See [Page.screenshot command options](https://pptr.dev/api/puppeteer.page.screenshot)
* `options.element` - Accept an ElementHandle or a string selector to screenshot an element
* `options.padding`: Space to capture around the element, in CSS pixels, to include shadows, focus rings or anything else overflowing its box. A number applies to every side, and an array of 1 to 4 numbers follows the CSS `padding` shorthand, such as `[8, 16]` for 8px above and below and 16px on each side. Requires `options.element`, and can't be combined with `clip`. The captured area is clamped to the page.
* `options.viewports` - Specifies the viewports for which to capture screenshots. See [viewports configuration](../learn/how-to-guides/visual-coverage/responsive-viewports.md).
* `options.argosCSS`: Specific CSS applied during the screenshot process. More on [injecting CSS](../learn/how-to-guides/visual-coverage/injecting-css.md)
* `options.hide`: Array of string selectors or `ElementHandle`s of elements to hide. Hidden elements keep their space in the layout, like with `data-visual-test="transparent"`. Selectors that match nothing are ignored. More on [helpers](#helper-attributes-for-visual-testing).
* `options.remove`: Array of string selectors or `ElementHandle`s of elements to remove. Removed elements no longer take space in the layout, like with `data-visual-test="removed"`. Selectors that match nothing are ignored. An element in both `hide` and `remove` is removed.
* `options.mask`: Array of string selectors or `ElementHandle`s of elements to cover with a box, in addition to the elements with `data-visual-test="blackout"`. Selectors that match nothing are ignored.
* `options.maskColor`: Color of the box covering masked elements, in CSS color format. Applies to `mask` and to `data-visual-test="blackout"`. Defaults to `#FF00FF`.
* `options.disableHover`: Disable hover effects by moving the mouse to the top-left corner of the page. Defaults to `true`.
* `options.diff`: [Diff settings](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#diff-settings) for this screenshot: a preset name (`"strict"`, `"sensitive"`, `"standard"`, `"tolerant"` or `"relaxed"`), or custom detectors such as `{ detectors: [{ colorThreshold: 0.1, minDiffArea: "20px" }] }`. Without it, the upload's `diff` applies, then the project's settings, `standard` by default. Replaces `threshold`, see [Migrate from threshold](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#migrate-from-threshold).
* `options.baseName`: Name, or list of names, to compare this screenshot against instead of its own name. Useful to compare a variant against an existing screenshot. More on [fallback baselines](../learn/how-to-guides/visual-coverage/fallback-baselines.md).
* `options.stabilize`: Wait for the UI to stabilize before taking the screenshot. Set to `false` to disable stabilization. Pass an object to customize the stabilization. Defaults to `true`.
* `options.stabilize.disableSpellCheck`: Disable spell check before taking the screenshot. Defaults to `true`.
* `options.stabilize.fontAntialiasing`: Force font antialiasing. Defaults to `true`.
* `options.stabilize.hideCarets`: Hide text carets before taking the screenshot. Defaults to `true`.
* `options.stabilize.hideScrollbars`: Hide scrollbars before taking the screenshot. Defaults to `true`.
* `options.stabilize.loadImageSrcset`: Force the loading of images with `srcset` attributes when the viewport changes. Defaults to `true`.
* `options.stabilize.pauseGifs`: Pause animated GIFs on their first frame so they don't capture a random frame on each run. Defaults to `true`. Flag GIFs served from extension-less URLs with `data-image-type="gif"` so they're detected too.
* `options.stabilize.pauseSvgAnimations`: Pause SVG animations that repeat forever (`repeatCount="indefinite"` or `repeatDur="indefinite"`), such as spinners, on their first frame. Defaults to `true`.
* `options.stabilize.roundImageSize`: Round the size of `<img>` elements to the nearest integer. Defaults to `true`.
* `options.stabilize.stabilizeSticky`: Stabilize sticky and fixed elements by switching to `position: absolute`. Defaults to `true`.
* `options.stabilize.waitForAriaBusy`: Wait for the `aria-busy` attribute to be removed from the document. Defaults to `true`.
* `options.stabilize.waitForFonts`: Wait for fonts to be loaded. Defaults to `true`.
* `options.stabilize.waitForImages`: Wait for images to be loaded. Defaults to `true`.
* `options.stabilize.waitForBackgroundImages`: Wait for CSS background images (including `::before`/`::after`) to load before taking the screenshot. Enabled by default, scoped to elements flagged with the `data-visual-test-wait-bg-img` attribute (and their descendants). Pass `true` to scan the whole document, `{ selector: string }` to target a custom selector, or `false` to disable it. A failed image (e.g. a 404) is treated as loaded so it never blocks stabilization.
* `options.tag`: Tag or array of tags to attach to the screenshot for filtering in Argos.
* `options.locale`: Language of the page, as a BCP 47 language tag such as `"de"` or `"fr-CH"`, to [filter by language](../learn/review-workflow/tags.md#filter-by-language) in Argos. Defaults to the `lang` attribute of the `<html>` element.
* `options.description`: Text that tells reviewers what the screenshot shows or what to check. It appears in the [build sidebar](../learn/review-workflow/review-a-build.md#read-the-screenshot-description), with line breaks kept and URLs and `#123` references linked.

The Puppeteer SDK doesn't stop CSS animations and transitions. Turn them off with `argosCSS`:

```js
await argosScreenshot(page, "homepage", {
  argosCSS:
    "*, *::before, *::after { animation: none !important; transition: none !important; }",
});
```

**Example: Describing a screenshot for reviewers:**

```js
await argosScreenshot(page, "checkout-declined", {
  description: "The payment form after the card is declined.",
});
```

Unlike [Puppeteer's `screenshot` method](https://pptr.dev/api/puppeteer.page.screenshot), `argosScreenshot` sets the `fullPage` option to `true` by default. Override it if you prefer partial screenshots of your pages.

An element screenshot is the size of the element's box. If the element scrolls, the content hidden by its scroll isn't captured. `fullPage` doesn't change that: it only covers the height of the page. To capture everything, expand the element with `argosCSS`, for example `.panel { max-height: none !important; overflow: visible !important; }`.

### Helper Attributes for Visual Testing

For tailored visual testing, the `data-visual-test` attributes provide control over how elements appear in Argos screenshots. This can be especially useful for obscuring or modifying elements with dynamic content, like dates.

* `[data-visual-test="transparent"]`: Renders the element transparent (`opacity: 0`), keeping its layout space.
* `[data-visual-test="removed"]`: Removes the element from view (`display: none`).
* `[data-visual-test="blackout"]`: Covers the element with a box in `maskColor`.
* `[data-visual-test-no-radius]`: Strips the border radius from the element.

**Example: Using a helper attribute to hide a div from the captured screenshot:**

```html
<div id="clock" data-visual-test="transparent">...</div>
```

**Example: Using the `hide`, `remove` and `mask` options, without changing the markup:**

```js
await argosScreenshot(page, "dashboard", {
  hide: ["#clock", ".avatar"],
  remove: [".cookie-banner"],
  mask: ["#map"],
});
```

`hide` works like `transparent`, `remove` like `removed`, and `mask` like `blackout`. Selectors that match nothing are ignored, and an element in both `hide` and `remove` is removed. Argos restores the page after the screenshot and applies the options again for each viewport.

### Additional Resources

* [Quickstart with Argos + Puppeteer](../quickstart/puppeteer-quickstart.md)
* [@argos-ci/puppeteer on GitHub](https://github.com/argos-ci/argos-javascript/tree/main/packages/puppeteer)
* [@argos-ci/puppeteer on npm](https://www.npmjs.com/package/@argos-ci/puppeteer)
