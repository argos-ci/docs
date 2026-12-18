---
description: >-
  Reference for @argos-ci/vitest: the Vitest plugin, argosScreenshot for browser
  mode screenshots, and argosSnapshot for diffing any value from browser or Node
  tests.
---

# Vitest SDK reference (@argos-ci/vitest)

The `@argos-ci/vitest` SDK captures Argos screenshots directly from your [Vitest browser tests](https://vitest.dev/guide/browser/), and snapshots of any serializable value from either browser or Node tests.

### Get started

To get started with Argos and Vitest, follow our [Vitest Quickstart](../quickstart/vitest-quickstart.md).

{% hint style="info" %}
Using **Storybook**? The [Storybook SDK](storybook.md) builds on this same Vitest integration. Follow the [Storybook Quickstart](../quickstart/storybook-quickstart/) instead.
{% endhint %}

### Compatibility

* **Vitest** 4 or later.
* **`@vitest/browser`** and **`@vitest/browser-playwright`** 4 or later, and **`playwright`** 1 or later, for screenshots in browser mode. Snapshots run in any Vitest test, with or without a browser.
* **Node.js** 22 or later.

### Requirements

Install `@argos-ci/vitest`:

{% tabs %}
{% tab title="npm" %}
```
npm i --save-dev @argos-ci/vitest
```
{% endtab %}

{% tab title="yarn" %}
```
yarn add --dev @argos-ci/vitest
```
{% endtab %}

{% tab title="pnpm" %}
```
pnpm add --save-dev @argos-ci/vitest
```
{% endtab %}

{% tab title="bun" %}
```
bun add --dev @argos-ci/vitest
```
{% endtab %}
{% endtabs %}

Capturing **screenshots** requires [Vitest browser mode](https://vitest.dev/guide/browser/) with the [Playwright provider](https://vitest.dev/guide/browser/playwright). Install these peer dependencies as well:

{% tabs %}
{% tab title="npm" %}
```
npm i --save-dev vitest @vitest/browser @vitest/browser-playwright playwright
```
{% endtab %}

{% tab title="yarn" %}
```
yarn add --dev vitest @vitest/browser @vitest/browser-playwright playwright
```
{% endtab %}

{% tab title="pnpm" %}
```
pnpm add --save-dev vitest @vitest/browser @vitest/browser-playwright playwright
```
{% endtab %}

{% tab title="bun" %}
```
bun add --dev vitest @vitest/browser @vitest/browser-playwright playwright
```
{% endtab %}
{% endtabs %}

**Snapshots** (`argosSnapshot`) run in any Vitest test—browser or Node—and require none of the browser-mode dependencies.

### Capturing screenshots

Use the `argosScreenshot` function to capture a screenshot during a browser test. It requires the Argos Vitest plugin to be registered in your config (see [`argosVitestPlugin`](#argosvitestpluginoptions) below).

```ts
import { test } from "vitest";
import { render } from "vitest-browser-react";
import { argosScreenshot } from "@argos-ci/vitest";
import { Button } from "./Button";

test("Button", async () => {
  render(<Button>Click me</Button>);
  await argosScreenshot("button");
});
```

The name is optional. When omitted, Argos derives one from the current test—mimicking [Vitest's snapshot naming](https://vitest.dev/guide/snapshot)—with a per-test counter so several unnamed captures in the same test stay unique:

```ts
test("Button", async () => {
  render(<Button>Click me</Button>);
  await argosScreenshot(); // -> "src/Button.test.tsx > Button 1"
  await argosScreenshot(); // -> "src/Button.test.tsx > Button 2"
});
```

Unlike Vitest—which keeps a per-file `.snap`, so its keys only need to be unique within a file—Argos names are **global** across the build. The generated name therefore includes the test file path, so two tests with the same title in different files never collide. It is also truncated when needed so the resulting filename stays within the filesystem's 255-character limit.

Screenshots are written to the `./snapshots` directory by default and uploaded by the plugin when `uploadToArgos` is enabled.

### Capturing snapshots

`argosSnapshot` captures a snapshot of **any value**—not just a screenshot—and uploads it to Argos to diff across builds, mimicking [Vitest snapshots](https://vitest.dev/guide/snapshot). Unlike `argosScreenshot`, it does **not** need a browser and works in **both** browser and Node tests.

Strings are written verbatim; any other value is serialized with [`@vitest/pretty-format`](https://www.npmjs.com/package/@vitest/pretty-format) (the serializer Vitest itself uses).

The value comes first; the name is optional. Omit it to auto-name the snapshot from the current test (like screenshots above), or pass `options.name` to set it explicitly:

```ts
import { test } from "vitest";
import { argosSnapshot } from "@argos-ci/vitest";

test("API response", async () => {
  const user = await fetchUser();
  // Objects are serialized automatically.
  await argosSnapshot(user); // -> "src/user.test.ts > API response 1"
  await argosSnapshot(user, { name: "user" }); // explicit name
});
```

Use the `extension` option to control how Argos renders and diffs the snapshot, and `tag` to attach tags:

```ts
await argosSnapshot(JSON.stringify(config, null, 2), {
  name: "config",
  extension: ".json",
  tag: "config",
});
```

Snapshots are written to the same `./snapshots` folder as screenshots and uploaded by the plugin when `uploadToArgos` is enabled.

### Tests Sharding

Argos integrates with [Vitest sharding](https://vitest.dev/guide/improving-performance#sharding) (`vitest --shard=<index>/<count>`). When the reporter detects a shard, it turns on [parallel mode](../learn/how-to-guides/ci-pipelines/parallel-testing-sharding.md), and the shards upload into a single Argos build:

```bash
# Each machine runs a shard; they upload into a single Argos build.
vitest run --shard=1/4
vitest run --shard=2/4
# …
```

The shards join the same build through a nonce. On most [CI providers Argos detects](../learn/how-to-guides/ci-pipelines/run-argos-in-ci.md#ci-providers-detected-automatically), Argos derives it from the CI run, such as `CIRCLE_WORKFLOW_ID` on CircleCI or `CI_PIPELINE_ID` on GitLab CI, so `--shard` is all you add. Otherwise, set `ARGOS_PARALLEL_NONCE` to a value the shards share, such as the pipeline run ID. Without a nonce, the upload fails with "Vitest shard mode detected. Please specify the ARGOS_PARALLEL_NONCE environment variable."

The parallel `total` and `index` default to the shard's `count` and `index`, and can be overridden with `ARGOS_PARALLEL_TOTAL` and `ARGOS_PARALLEL_INDEX` if needed.

Vitest gives each shard as many files. To split them by how long each one takes, so the shards finish together, set `balancing: true` on the plugin (beta). It works for any Vitest suite, browser or not. See [Balance your shards](../learn/test-balancing/balance-shards.md).

### API Overview

#### `argosVitestPlugin(options)`

Registers the `argosScreenshot`/`argosSnapshot` browser commands and, when `uploadToArgos` is enabled, the reporter that uploads captured files to Argos. Import it from `@argos-ci/vitest/plugin` and add it to your Vitest config.

```ts
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { argosVitestPlugin } from "@argos-ci/vitest/plugin";

export default defineConfig({
  plugins: [
    argosVitestPlugin({
      // Upload the captured files to Argos at the end of the run.
      uploadToArgos: process.env.CI === "true",
    }),
  ],
  test: {
    browser: {
      enabled: true,
      headless: true,
      provider: playwright(),
      instances: [{ browser: "chromium" }],
    },
  },
});
```

* **`uploadToArgos`**: Upload the captured files to Argos at the end of the run (default: `false`).
* **`ignoreUploadFailures`**: When `true`, an upload error is logged and doesn't fail the run (default: `false`, a failed upload sets the exit code to `1`).
* **`root`**: Folder where screenshots and snapshots are written (default: `"./snapshots"`).
* **`testReport`**: Send a [test report](../learn/test-balancing/test-reports.md) from CI: how long each test took and whether it passed (default: `true`, when `uploadToArgos` or `balancing` is on). Set `false` to turn it off, or `{ name: "unit" }` to name the suite when one CI run has several Vitest suites. `ARGOS_TEST_REPORT=false` also turns it off. A failed test report never fails the run.
* **`balancing`**: Split `--shard` runs by how long each file takes instead of by count, so the shards finish together (default: `false`). The plugin then sends test reports even without `uploadToArgos`. In beta, see [Balance your shards](../learn/test-balancing/balance-shards.md).

The plugin also accepts every option supported by the [Playwright `argosScreenshot` function](playwright.md#argosscreenshothandler-name-options)—including non-serializable ones like `beforeScreenshot` and `afterScreenshot`—and all [upload parameters](https://js-sdk-reference.argos-ci.com/interfaces/UploadParameters.html). These act as defaults for every screenshot and can be overridden per call. For example, `hide: ["#clock"]` on the plugin hides the clock in every screenshot, and a per-call `hide` replaces that list instead of adding to it.

#### `argosScreenshot(name?, options?)`

Take a screenshot in a Vitest browser test. Import it from `@argos-ci/vitest`.

```ts
import { argosScreenshot } from "@argos-ci/vitest";

await argosScreenshot("button"); // explicit name
await argosScreenshot(); // automatic name, derived from the current test
await argosScreenshot({ fullPage: true }); // automatic name, with options
```

* **`name`**: A unique name for the screenshot. When omitted, Argos derives one from the current test (including the test file path, so names stay unique across files).
* **`options`**: Serializable screenshot options (see below).

{% hint style="info" %}
Per-call options cross the Vitest browser/Node boundary, so they must be JSON-serializable. Non-serializable options (`beforeScreenshot`, `afterScreenshot`, a `Locator`/`ElementHandle` `element`, …) can only be set on the plugin.
{% endhint %}

Available options:

* **`element`**: String selector of the element to screenshot.
* **`padding`**: Space to capture around the element, in CSS pixels, to include shadows, focus rings or anything else overflowing its box. A number applies to every side, and an array of 1 to 4 numbers follows the CSS `padding` shorthand, such as `[8, 16]` for 8px above and below and 16px on each side. Requires `element`. The captured area is clamped to the test's content.
* **`viewports`**: Array of [viewports](../learn/how-to-guides/visual-coverage/responsive-viewports.md) to capture.
* **`fullPage`**: Capture the full page instead of fitting the screenshot to the content (default: `false`).
* **`argosCSS`**: Custom CSS evaluated during the screenshot process.
* **`hide`**: Array of selectors of elements to hide. Hidden elements keep their space in the layout, like with the [`data-visual-test="transparent"` helper](../learn/reliability-and-flakiness/flaky-tests/argos-helpers.md). Selectors that match nothing are ignored.
* **`remove`**: Array of selectors of elements to remove. Removed elements no longer take space in the layout, like with `data-visual-test="removed"`. Selectors that match nothing are ignored. An element in both `hide` and `remove` is removed.
* **`mask`**: Array of selectors of elements to cover with a box, in addition to the elements with `data-visual-test="blackout"`. Selectors that match nothing are ignored.
* **`maskColor`**: Color of the box covering masked elements, in CSS color format (default: `"#FF00FF"`).
* **`diff`**: [Diff settings](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#diff-settings) for this screenshot: a preset name (`"strict"`, `"sensitive"`, `"standard"`, `"tolerant"` or `"relaxed"`), or custom detectors such as `{ detectors: [{ colorThreshold: 0.1, minDiffArea: "20px" }] }`. Without it, the upload's `diff` applies, then the project's settings, `standard` by default. Replaces `threshold`, see [Migrate from threshold](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#migrate-from-threshold).
* **`baseName`**: Name, or list of names, to compare this screenshot against instead of its own name. More on [fallback baselines](../learn/how-to-guides/visual-coverage/fallback-baselines.md).
* **`tag`**: A [tag](../learn/review-workflow/tags.md) or array of tags to attach to the screenshot.
* **`description`**: Text that tells reviewers what the screenshot shows or what to check. It appears in the [build sidebar](../learn/review-workflow/review-a-build.md#read-the-screenshot-description), with line breaks kept and URLs and `#123` references linked.
* **`ariaSnapshot`**: Capture an [ARIA snapshot](../learn/how-to-guides/visual-coverage/adding-aria-snapshots-manually.md) along with the screenshot (default: `false`). The ARIA snapshot is attached to the screenshot, so it is [free](../learn/billing-and-subscription/pricing-plans.md#what-counts-as-a-screenshot).
* **`disableHover`**: Disable hover effects by moving the mouse to the top-left corner (default: `true`).
* **`stabilize`**: Wait for the UI to stabilize before taking the screenshot. Set to `false` to disable or pass an object to customize it (default: `true`).

Pass `description` to tell reviewers what a screenshot shows:

```ts
await argosScreenshot("checkout-declined", {
  description: "The payment form after the card is declined.",
});
```

#### `argosSnapshot(content, options?)`

Take a snapshot of any serializable value. Works in both browser and Node tests. Import it from `@argos-ci/vitest`.

```ts
import { argosSnapshot } from "@argos-ci/vitest";

await argosSnapshot(user); // automatic name, derived from the current test
await argosSnapshot(user, { name: "user" }); // explicit name
```

* **`content`**: The value to snapshot. Strings are written as-is; any other value is serialized.
* **`options`**: Snapshot options (see below).

Available options:

* **`name`**: A unique name for the snapshot. When omitted, Argos derives one from the current test (including the test file path, so names stay unique across files).
* **`root`**: Folder where the snapshot is written. In Node tests it defaults to `"./snapshots"`; in browser tests it defaults to the plugin `root`.
* **`extension`**: Extension of the snapshot file. It also determines how Argos renders and diffs the snapshot, e.g. `.txt`, `.json`, `.yml`, `.html`, `.md` (default: `".txt"`).
* **`tag`**: A [tag](../learn/review-workflow/tags.md) or array of tags to attach to the snapshot.
* **`description`**: Text that tells reviewers what the snapshot shows or what to check. It appears in the [build sidebar](../learn/review-workflow/review-a-build.md#read-the-screenshot-description), with line breaks kept and URLs and `#123` references linked.
* **`serialize`**: Custom serializer used when `content` is not already a string. Defaults to `@vitest/pretty-format`.

### Additional Resources

* [Vitest Quickstart](../quickstart/vitest-quickstart.md)
* [@argos-ci/vitest on npm](https://www.npmjs.com/package/@argos-ci/vitest)
* [@argos-ci/vitest on GitHub](https://github.com/argos-ci/argos-javascript/tree/main/packages/vitest)
* [Vitest browser mode documentation](https://vitest.dev/guide/browser/)
