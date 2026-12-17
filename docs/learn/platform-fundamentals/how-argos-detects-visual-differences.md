---
description: >-
  Discover how Argos uses deterministic pixel diffing to surface meaningful
  visual changes, how diff settings decide what counts as a change, and how
  Argos tells content that moved apart from content that changed.
---

# How Argos detects visual differences

Argos uses **deterministic pixel diffing**, not AI-based visual comparison. Instead of compensating for flakiness, Argos focuses on eliminating it at the source. This keeps visual tests precise, explainable, and reliable over time.

### What Argos compares

Argos compares the snapshots produced by your tests against their counterparts in the [baseline build](baseline-build.md):

* **Screenshots** — rendered images of your pages, components, or stories.
* **ARIA snapshots** — text representations of your page's accessibility tree, captured by the [Playwright SDK](../../sdks-reference/playwright.md#aria-snapshots), that catch regressions invisible in pixels.
* **Text files** — any [non-image file](../how-to-guides/visual-coverage/compare-non-image-files.md) you upload, such as JSON or Markdown, diffed as text.

For each pair, the question Argos answers is intentionally simple: did it change, or not? No interpretation, no probability, no guesswork.

### The diff algorithm

Argos compares images with [**iris**](https://github.com/argos-ci/iris), its open-source diff engine. iris reproduces the pixel comparison of the [odiff](https://github.com/dmtrKovalenko/odiff) library by Dmitriy Kovalenko, which Argos used before it, in a single pass over each image. The full diff implementation is also open source — you can [inspect it here](https://github.com/argos-ci/argos/blob/main/apps/backend/src/screenshot-diff/diff/image/index.ts).

Each image comparison runs in three stages:

1. **Size alignment**: When the two images have different sizes, Argos places both at the top-left corner of a canvas as wide as the wider image and as tall as the taller one. The area only one of them covers shows up as changed. Images are never scaled.
2. **Detection**: iris measures how much the color of each pixel changed, and leaves out pixels that only differ by [anti-aliasing](#anti-aliasing). In the same pass, it runs every [detector](#detectors) of the screenshot's [diff settings](#diff-settings). A detector fires when enough pixels changed by enough.
3. **Final diff output**: When at least one detector fires, the snapshot has changed, and the detector that found the most changed pixels produces the diff mask and the score. When none fires, the snapshot is unchanged.

By default, Argos compares with the [`standard` preset](#presets). Its two detectors catch both a small, sharp change and a faint color shift across a large area, while ignoring isolated noise.

When at least one snapshot differs from the baseline, the build concludes with **Changes detected** and the diffs await [review](../review-workflow/review-a-build.md). When every snapshot matches, the build concludes with **No changes detected** and the commit status passes.

### Diff settings

Diff settings decide how much a screenshot has to differ from its baseline to be reported as changed. They are either a [preset](#presets) or [custom detectors](#custom-detectors), never both:

```js
// A preset
{ diff: "sensitive" }

// Custom detectors
{
  diff: {
    detectors: [
      { colorThreshold: 0.15, minDiffArea: "min(20px, 0.02%)" },
      { colorThreshold: 0.0225, minDiffArea: "3%" },
    ],
    antialiasing: "classic",
  },
}
```

Set them for a [project](#set-diff-settings-for-a-project), or for a [screenshot](#set-diff-settings-for-a-screenshot) with the SDK's `diff` option.

#### Detectors

A detector fires when at least `minDiffArea` of the image changed color by more than `colorThreshold`. Diff settings hold 1 to 8 detectors, and a screenshot is reported as changed when any of them fires.

Several detectors report different kinds of change at once. Every [preset](#presets) but `strict` pairs a detector that ignores faint color changes but fires on a small area with one that counts faint color changes, but only over a large area.

#### Color threshold

`colorThreshold` sets how much the color of a pixel must change for the pixel to count, from `0` (any change counts) to `1` (nothing counts).

Argos measures each change the way the eye perceives it, with the YIQ color distance that pixelmatch and odiff use: a change in brightness counts most, and a change in blue counts least. Grays only change in brightness, which makes them the easiest way to read a threshold. This table gives the smallest step that counts, out of 255 on each channel:

| `colorThreshold` | Smallest gray step | Smallest step in blue alone |
| ---------------- | ------------------ | --------------------------- |
| `0`              | 1                  | 1                           |
| `0.0225`         | 6                  | 18                          |
| `0.1`            | 27                 | 79                          |
| `0.15`           | 40                 | 119                         |
| `0.2`            | 53                 | 158                         |
| `0.3`            | 80                 | 237                         |

At `0.15`, a gray going from `#808080` to `#a8a8a8`, a step of 40, counts. From `#808080` to `#a7a7a7`, it doesn't. A change in blue alone needs a step about three times as large.

This is how a one-shade color change slips under the default. Moving a button from Tailwind's `blue-500` to `blue-600` changes the color of its pixels by a little over `0.1`:

* The first detector of `standard`, at `0.15`, doesn't count these pixels.
* Its second detector, at `0.0225`, counts them, but only fires when they cover 3% of the screenshot. A button covers far less.

The change is not reported. The first detector of `sensitive`, at `0.1` from 5 pixels, reports it.

Semi-transparent pixels are blended over white before they are compared.

#### Minimum area

`minDiffArea` sets how much of the image must change by more than the color threshold for the detector to fire. It takes three forms:

| Form               | Example              | The detector fires from                                |
| ------------------ | -------------------- | ------------------------------------------------------ |
| Pixel count        | `"20px"`             | 20 changed pixels                                      |
| Share of the image | `"0.5%"`             | 0.5% of the compared image                             |
| Smaller of both    | `"min(20px, 0.02%)"` | 20 changed pixels, or 0.02% of the image when fewer    |

A change of exactly this size is reported. `min()` takes one pixel count and one share, in either order.

* **Pixels are pixels of the screenshot file.** A screenshot taken at a device pixel ratio of 2 holds 4 pixels for each CSS pixel, so a 10 × 10 CSS pixel square covers 400 of them.
* **The share is of the compared image**: the canvas that holds both screenshots, as wide as the wider one and as tall as the taller one.
* **`min()` keeps small screenshots sensitive.** With `min(20px, 0.02%)`, a 1280 × 720 screenshot reports changes from 20 pixels, since 0.02% of it is 184 pixels. A 200 × 100 screenshot of a button reports changes from 4 pixels, its 0.02%.

#### Anti-aliasing

Browsers smooth the edges of text and shapes with intermediate colors, and these pixels often differ between two renders of the same page. `antialiasing` sets how Argos tells them apart from real changes, for every detector:

* **`classic`** (default) ignores pixels that differ only by anti-aliasing, as Argos always has. A pixel counts as anti-aliasing when it is brighter than one neighbor and darker than another, and one of the two sits in a flat area.
* **`subpixel`** ignores any difference that can be the same edge or thin stroke, rendered less than a pixel apart. It also ignores re-hinted text and edges over gradients or photos, which `classic` reports. It reports recolored edges and edges moved by a whole pixel, which `classic` ignores.
* **`off`** counts every pixel that differs.

Every preset uses `classic`. To use another mode, set [custom detectors](#custom-detectors).

### Presets

Five presets cover the common cases, from the most sensitive to the least. Apart from `strict`, the second detector of each catches a faint color change over a large area, such as a background turned a shade darker.

| Preset      | Detectors: `colorThreshold` from `minDiffArea`     | Reports                                                                                   |
| ----------- | -------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| `strict`    | `0` from `1px`                                     | Every changed pixel, except anti-aliasing.                                                |
| `sensitive` | `0.1` from `min(5px, 0.005%)`, `0.0225` from `1%`  | Changes from 5 pixels, including a one-shade color change on a small element.             |
| `standard`  | `0.15` from `min(20px, 0.02%)`, `0.0225` from `3%` | Changes from 20 pixels, and faint color changes over 3% of the screenshot. The default.   |
| `tolerant`  | `0.2` from `min(50px, 0.05%)`, `0.0225` from `10%` | Changes from 50 pixels, and faint color changes over 10% of the screenshot.               |
| `relaxed`   | `0.3` from `min(200px, 0.2%)`, `0.0225` from `25%` | Changes from 200 pixels, and faint color changes over a quarter of the screenshot.        |

Pick the preset that fits what the screenshot shows:

* **`strict`** for components and icons that render the same every time. Any changed pixel is reported, so the screenshot has to be fully stable.
* **`sensitive`** when a one-shade color change on a small element must be reported, as in a design system. Photos may report compression noise.
* **`standard`** for most pages. It is what Argos has always compared with.
* **`tolerant`** for pages with small rendering differences you can't remove at the source. A less sensitive preset also misses more real changes, so [stabilize the screenshot](../reliability-and-flakiness/flaky-tests/README.md) first.
* **`relaxed`** for charts, maps and photos.

### Custom detectors

When no preset fits, set the detectors yourself. Start from the closest preset and change what you need. These settings keep `standard` and add a third detector that reports a one-shade color change from 50 pixels:

```js
{
  diff: {
    detectors: [
      { colorThreshold: 0.15, minDiffArea: "min(20px, 0.02%)" },
      { colorThreshold: 0.0225, minDiffArea: "3%" },
      { colorThreshold: 0.1, minDiffArea: "50px" },
    ],
  },
}
```

`antialiasing` is optional and defaults to `classic`. Argos rejects settings it can't read, with a message that names the field to fix.

### Where diff settings apply

Argos compares each screenshot with the first of these that is set:

1. The screenshot's `diff`, sent by the SDK.
2. The screenshot's [`threshold`](#sensitivity-threshold), sent by an SDK version that predates `diff`.
3. The project's **Diff sensitivity** setting.
4. The `standard` preset.

The settings that apply are used as a whole, never merged. Custom detectors set for a screenshot without `antialiasing` use `classic`, whatever the project's setting.

#### Set diff settings for a project

In **Project Settings → Diff sensitivity**, a slider picks one of the five presets. Hover a step to see what it reports. Turn on **Custom detectors** to edit the detectors and the anti-aliasing mode, starting from the preset selected on the slider. Only project admins can change this setting.

![The Diff sensitivity settings, with a slider over the five presets and the Custom detectors switch](../../.gitbook/assets/project-diff-sensitivity-settings.png)

The [API](https://argos-ci.com/docs/api-reference) exposes it as the project's `diffConfig`: a preset name or custom detectors, `"standard"` by default. Set it to `null` to restore the default.

Only new builds use new settings. Each diff keeps the settings it was computed with, so builds already compared don't change.

#### Set diff settings for a screenshot

Pass `diff` to the SDK's screenshot function. It wins over the project's setting for this screenshot:

```js
await argosScreenshot(page, "revenue-chart", { diff: "relaxed" });
```

Each SDK reference documents the option: [Playwright](../../sdks-reference/playwright.md#argosscreenshothandler-name-options), [Cypress](../../sdks-reference/cypress.md#api-overview), [Puppeteer](../../sdks-reference/puppeteer.md#api-overview), [Vitest](../../sdks-reference/vitest.md#api-overview) and [Storybook](../../sdks-reference/storybook.md#diff-settings). [WebdriverIO](../../sdks-reference/webdriverio.md) has no per-screenshot option. To set it for every screenshot of an upload, pass `diff` to the Playwright reporter or the Vitest or Storybook plugin, or use the [CLI](../../sdks-reference/argos-command-line-interface-cli.md#uploading-from-ci)'s `--diff` flag or the `ARGOS_DIFF` environment variable, which take a preset name or custom detectors as JSON. It applies to each screenshot that doesn't set its own, and wins over the project's setting too. When you upload through the [API](https://argos-ci.com/docs/api-reference), each screenshot of `PUT /builds/{id}` takes `diff`.

#### See which settings a screenshot used

When a screenshot isn't compared with `standard`, the [build page](../review-workflow/review-a-build.md) sidebar shows a chip such as **Diff: Sensitive**, or **Diff: Custom** for custom detectors. Hover it to see whether the SDK or the project set it, and the detectors of a preset.

{% hint style="warning" %}
Changing diff settings changes the diff masks Argos computes. An [ignored change](../reliability-and-flakiness/flaky-test-detection.md#how-argos-recognizes-the-same-change) is matched on the fingerprint of its mask, so after you change settings, some ignored changes stop matching and need to be ignored again.
{% endhint %}

### Sensitivity threshold

The `threshold` option is deprecated, replaced by `diff`. It was a single number between 0 and 1, `0.5` by default, that scaled every color threshold and area of the `standard` preset by 2 × `threshold`.

* **In the API**, `threshold` still works and compares exactly as before: `threshold: 0.5` is the `standard` preset, bit for bit. A screenshot sent with both `diff` and `threshold` is rejected with a 400: "Send either `diff` or `threshold`, not both. `threshold` is deprecated."
* **In the SDKs**, the next major version removes `threshold` and adds `diff`: the `threshold` option, `--threshold` and `ARGOS_THRESHOLD` become `diff`, `--diff` and `ARGOS_DIFF`. `ARGOS_THRESHOLD` is ignored with a warning, so replace it when you upgrade. Earlier versions keep sending `threshold`, and Argos keeps honoring it.

A screenshot sent with a `threshold` other than `0.5` shows **Diff: Custom** in the build sidebar.

#### Migrate from threshold

Replace `threshold` with the closest preset:

| `threshold`       | Preset                                   |
| ----------------- | ---------------------------------------- |
| `0`               | `strict`                                 |
| around `0.33`     | `sensitive`                              |
| `0.5`, or not set | `standard`, the default: remove the option |
| around `0.67`     | `tolerant`                               |
| `1`               | `relaxed`                                |

For a value in between, pick the preset closest to it: `threshold: 0.2` becomes `sensitive`, and `threshold: 0.8` becomes `tolerant`.

Presets scale colors and areas differently from `threshold`, so apart from `standard`, a preset doesn't promise to compare exactly like the threshold it replaces. To keep the same comparison, write the threshold as custom detectors. For `threshold: t`, the first detector is `0.3 × t` from `min(40 × t px, 0.04 × t %)`, and the second is `0.045 × t` from `6 × t %`. For `threshold: 0.2`:

```js
{
  diff: {
    detectors: [
      { colorThreshold: 0.06, minDiffArea: "min(8px, 0.008%)" },
      { colorThreshold: 0.009, minDiffArea: "1.2%" },
    ],
  },
}
```

Moving from `threshold: 0.5`, or from no threshold, to `standard` changes nothing, and your ignored changes keep matching. Any other move can change diff masks, so some ignored changes may need to be ignored again.

### Layout shifts

When an element grows or a banner appears, everything below it moves. Compared pixel by pixel, the whole page then differs, although only one thing changed. Argos tells the content that moved apart from the content that changed.

While it compares two screenshots, iris looks for blocks that appear at another place in the new screenshot. A block counts as moved only when none of its pixels would count as changed there, so a move is never guessed.

When movement explains part of a diff, the [build page](../review-workflow/review-a-build.md) lines up the two screenshots, as the split view of a text diff lines up two files:

* **Moved content sits side by side.** Where one screenshot has rows the other lacks, the other is left blank for as many rows. The blank is hatched and labelled with its height, such as **88 px added** in the baseline or **88 px removed** in the changes, and everything below it is at the same height in both panes.
* **The overlay shows only what changed.** Added and removed rows are tinted with the overlay color, light enough to read through. Content that only moved is left out of the overlay, and out of the change highlights, the previous and next change navigation and the change markers beside the screenshot.
* **The diff itself stays the same.** The score, the [fingerprint](../reliability-and-flakiness/flaky-test-detection.md#how-argos-recognizes-the-same-change) and the snapshot's status still count every changed pixel. A snapshot whose content only moved still needs review, and ignore rules and grouping keep matching.

![A banner added 88 px to the page: the baseline is left blank beside it, the rest of the page lines up, and only the banner and a button label are marked as changes](../../.gitbook/assets/review-layout-shift.png)

To see the two screenshots as they were captured, turn off **Layout shift** in the toolbar, or press `⇧` `D`. The overlay still leaves out content that only moved.

Some blocks are outlined in both panes, where they were in the baseline and where they are in the changes, with the direction and distance they moved, such as ↓ 48 px or ← 8 px:

* **Blocks that moved sideways**, such as navigation links that slide when a label gets shorter.
* **Every moved block, when the screenshots cannot be lined up**: two columns pushed by different amounts, a sidebar that stayed put beside a page that moved, or blocks that swapped places. The screenshots then stay as they were captured.

Turning off **Layout shift** hides the outlines too.

Detection has limits:

* **Moved and changed is a change.** A block that moved and was also re-rendered differently is not recognized as moved.
* **New comparisons only.** Snapshots compared before layout shift detection shipped keep their full diff. Those compared before December 7, 2026 have their moved blocks outlined, not lined up.

### Why pixel diffing instead of AI

Some tools use AI or ML models to decide whether a change is acceptable. Argos intentionally does not: AI compensates for flakiness, while Argos removes it. AI-based approaches often hide small changes without clear explanations, mask rendering inconsistencies, and blur the line between what changed and what was approved — which leads to silent regressions and declining trust in the test suite.

Deterministic pixel diffing has the properties that matter in CI:

* **Deterministic**: Same input, same result.
* **Explainable**: The exact pixels that changed are visible.
* **Review-friendly**: Reviewers assess facts, not model guesses.
* **Auditable**: Approvals have a clear meaning.

And because the diff engine is open source, there is no black box and no hidden thresholds — visual testing should be infrastructure, not magic.

### Flakiness is a signal

A flaky visual test usually points to an underlying problem: non-deterministic animations, time-dependent rendering, uncontrolled fonts, async layout shifts, or environment-specific rendering differences. Argos treats flakiness as **technical debt to fix**, not noise to ignore.

Argos gives you the tools for both sides of the problem: [flaky test detection](../reliability-and-flakiness/flaky-test-detection.md) identifies unstable screenshots automatically, and the [stabilization playbook](../reliability-and-flakiness/flaky-tests/README.md) helps you fix them at the source.
