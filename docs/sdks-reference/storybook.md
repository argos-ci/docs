---
description: >-
  Reference for @argos-ci/storybook: capture stories with the Storybook Vitest
  addon or Test Runner, choose which stories are captured, set viewports,
  modes, and fit-to-content, take screenshots in play functions, and detect
  Argos captures with isArgos().
---

# Storybook SDK reference (@argos-ci/storybook)

### Get started

To get started with Argos and Storybook, check out our Quickstart guides:

* [Storybook + Vitest](../quickstart/storybook-quickstart/)
* [Storybook + Test Runner](../quickstart/storybook-quickstart/storybook-test-runner-quickstart.md)
* [Storybook Legacy (\<v8)](../quickstart/storybook-quickstart/storybook-legacy-less-than-v8-quickstart.md)

### Compatibility

* **Storybook** 8 through 11, including the 11 pre-releases. The Vitest addon needs Storybook 9 or later; the Test Runner works from Storybook 8.
* **Vitest** 4 or later, with `@vitest/browser` and `@vitest/browser-playwright` 4 or later, when using the Vitest addon.
* **Node.js** 22 or later.

### Comparing Argos and Chromatic

While both Argos and Chromatic provide visual testing for Storybook, they take different approaches:

* **Argos** captures screenshots of your Storybook components **in your CI using Playwright**.
* **Chromatic** captures screenshots of your Storybook components **in the cloud**.

For a deeper comparison, see our [Argos vs Chromatic guide](https://argos-ci.com/compare/chromatic).

### Vitest vs Test Runner

Argos supports both [Vitest](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon) and [Test Runner](https://storybook.js.org/docs/writing-tests/integrations/test-runner) for visual testing in Storybook.

Storybook recommends using Vitest for testing and Argos experience is also better if you use it. To learn more about the differences, see [Vitest vs Test Runner comparison guide](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon#comparison-to-the-test-runner).

### Interactions using the play function

The `play` function in Storybook lets you define interactions for your components, ensuring they are in a specific state before capturing a screenshot.

When running tests, either [Vitest](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon) or [Test Runner](https://storybook.js.org/docs/writing-tests/integrations/test-runner) **automatically executes the `play` function** before taking a screenshot.

If you use Vitest, you can also take custom screenshots in your tests using the `argosScreenshot` function:

```ts
import { argosScreenshot } from "@argos-ci/storybook/vitest";

export const FormStory: Story = {
  play: async (ctx) => {
    const { canvasElement } = ctx;

    // Take a screenshot before filling the form
    await argosScreenshot(ctx, "before-fill");

    const canvas = within(canvasElement);

    await userEvent.type(
      canvas.getByLabelText("Email", { selector: "input" }),
      "example-email@email.com",
      { delay: 100 },
    );

    // Take a screenshot after filling the form
    await argosScreenshot(ctx, "after-fill");

    await userEvent.click(canvas.getByRole("button"));
  },
};
```

### Story Modes

Argos supports Story modes to capture different states of your components. Read our [Story modes guide](../learn/how-to-guides/visual-coverage/storybook-story-modes.md) for more details.

### Viewports

Argos captures a story at the viewport selected by its `viewport` global, whether the global comes from a [story mode](../learn/how-to-guides/visual-coverage/storybook-story-modes.md) or from the story’s own `globals`. The value is resolved against `parameters.viewport.options` (`parameters.viewport.viewports` on Storybook 8):

* `"compact"`: a key of the viewport options.
* `{ value: "compact", isRotated: true }`: Storybook’s global format, where `isRotated` swaps the width and height.
* `800`: a number is used as the width.

When no viewport matches, the story is captured at the default size: `browser.viewport` in your Vitest configuration, or 1280x720 with Test Runner.

### Fit to Content vs Page

By default, Argos screenshots are cropped to fit the rendered component (`fitToContent: true`). You can capture the entire page instead by setting `parameters.argos.fitToContent` to `false`.

#### Per Story

`src/components/ProductPage/ProductPage.stories.js`

```ts
import { ProductPage } from "./ProductPage";

export default {
  title: "Pages/ProductPage",
  component: ProductPage,
  parameters: {
    argos: {
      fitToContent: false,
    },
  },
};
```

#### Project-Wide Setting

`.storybook/preview.js`

```ts
const preview = {
  parameters: {
    argos: {
      fitToContent: false,
    },
  },
};

export default preview;
```

#### Options

* **`fitToContent`**: Adjusts the screenshot to the content size (default: `true`).
* **`fitToContent.padding`**: Sets padding around the content in pixels (default: `16`).
* **`fitToContent.zoom`**: CSS zoom applied to the story before the capture, so small components stay readable (default: `2`). With the defaults, a 100x40 component gives a 264x144 image: its size and the padding on each side, times 2.

### Diff settings

By default, stories are compared with the project's [diff settings](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#diff-settings). Set `parameters.argos.diff` to compare a story differently, with a preset name such as `"relaxed"` or custom detectors:

`src/components/RevenueChart/RevenueChart.stories.js`

```ts
import { RevenueChart } from "./RevenueChart";

export default {
  title: "Charts/RevenueChart",
  component: RevenueChart,
  parameters: {
    argos: {
      diff: "relaxed",
    },
  },
};
```

Set it in `.storybook/preview.js` to apply it to every story. A story's `diff` wins over the `diff` option of the plugin. `diff` replaces the `threshold` option, see [Migrate from threshold](../learn/platform-fundamentals/how-argos-detects-visual-differences.md#migrate-from-threshold).

### Detect an Argos capture

`isArgos()` tells your preview or your components that a story is rendered for an Argos screenshot. Argos already stops CSS animations and transitions before each screenshot; use `isArgos()` to turn off what it can't, such as JavaScript animations, random data or live data. It is the Argos equivalent of Chromatic's `isChromatic()`.

{% code title=".storybook/preview.tsx" %}
```tsx
import type { Preview } from "@storybook/react-vite";
import { MotionConfig } from "motion/react";
import { isArgos } from "@argos-ci/storybook";

const preview: Preview = {
  decorators: [
    // Skip Motion animations in Argos screenshots.
    (Story) => (
      <MotionConfig skipAnimations={isArgos()}>
        <Story />
      </MotionConfig>
    ),
  ],
};

export default preview;
```
{% endcode %}

`isArgos()` returns `true` while Argos captures the story, whether or not the run uploads the screenshots. It returns `false` everywhere else: when you browse Storybook, in a [deployed Storybook](../learn/deployments/), and in your app.

* **With the Vitest addon**, there is nothing to set up: it is `true` in every story test the Argos plugin runs.
* **With Test Runner**, call `argosPreVisit(page)` in the `preVisit` hook, which runs before each story renders:

{% code title=".storybook/test-runner.ts" %}
```ts
import type { TestRunnerConfig } from "@storybook/test-runner";
import {
  argosPreVisit,
  argosScreenshot,
} from "@argos-ci/storybook/test-runner";

const config: TestRunnerConfig = {
  async preVisit(page) {
    await argosPreVisit(page);
  },
  async postVisit(page, context) {
    await argosScreenshot(page, context);
  },
};

export default config;
```
{% endcode %}

Call `isArgos()` while the story renders, in a decorator, a loader or a component, not at the top level of a module. Test Runner loads `.storybook/preview` before `argosPreVisit` runs, so a value read when the module loads stays `false`.

### Choose which stories are captured

With the Vitest addon, Argos takes a screenshot after each story test that `@storybook/addon-vitest` runs. A story that doesn't run as a test is not captured. Argos has no parameter of its own to skip a story: `parameters.argos` only reads `modes`, `fitToContent` and `diff`, and Chromatic's `disableSnapshot` is not supported. Use Storybook's test filters instead.

#### Exclude stories with tags

Remove the built-in `test` tag from a story with `tags: ["!test"]`, or give it a custom tag and exclude that tag in `storybookTest()`:

{% code title="Button.stories.ts" %}
```ts
export const Playground: Story = {
  tags: ["no-visual"],
};
```
{% endcode %}

{% code title="vitest.config.ts" %}
```ts
storybookTest({
  configDir: path.join(dirname, ".storybook"),
  tags: { include: ["test"], exclude: ["no-visual"] },
}),
```
{% endcode %}

An excluded story is not tested at all, so it also loses its smoke test and its `play` function assertions. See [Including, excluding, or skipping tests](https://storybook.js.org/docs/writing-tests/integrations/vitest-addon#including-excluding-or-skipping-tests) in the Storybook docs.

#### Skip the screenshot but keep the test

To keep testing every story, run Argos in a Vitest project of its own. One project runs every story test, the other runs the stories you want captured, with the Argos plugin:

{% code title="vitest.config.ts" %}
```ts
import path from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";
import { playwright } from "@vitest/browser-playwright";
import { storybookTest } from "@storybook/addon-vitest/vitest-plugin";
import { argosVitestPlugin } from "@argos-ci/storybook/vitest-plugin";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// Browser settings from the quickstart, as a fresh object for each project.
const browser = () => ({
  enabled: true,
  headless: true,
  viewport: { width: 1200, height: 900 },
  provider: playwright({
    launchOptions: {
      args: ["--disable-lcd-text", "--font-render-hinting=none"],
    },
  }),
  instances: [{ browser: "chromium" as const }],
});

export default defineConfig({
  test: {
    projects: [
      {
        // Every story test, no screenshots.
        extends: true,
        plugins: [
          storybookTest({ configDir: path.join(dirname, ".storybook") }),
        ],
        test: { name: "storybook", browser: browser() },
      },
      {
        // Screenshots of the stories without the `no-visual` tag.
        extends: true,
        plugins: [
          storybookTest({
            configDir: path.join(dirname, ".storybook"),
            tags: { include: ["test"], exclude: ["no-visual"] },
          }),
          argosVitestPlugin({ uploadToArgos: !!process.env.CI }),
        ],
        test: { name: "storybook-visual", browser: browser() },
      },
    ],
  },
});
```
{% endcode %}

Run `npx vitest run --project=storybook-visual` to capture the screenshots. When you run both projects, the captured stories render twice, once per project.

If your stories use [modes](../learn/how-to-guides/visual-coverage/storybook-story-modes.md), a story whose modes are all disabled is not captured either, and its test still runs.

#### Capture one folder

Vitest only runs the test files whose path contains the filter you pass on the command line, and with the Vitest addon your story files are the test files:

```bash
npx vitest run --project=storybook src/components
```

To narrow a project for good, point `storybookTest({ configDir })` at a Storybook configuration whose `stories` globs only cover that folder. The addon tests the stories listed there and ignores Vitest's `test.include`.

If only some runs capture part of your stories, for example on pull requests, mark those builds as [subset builds](../learn/how-to-guides/ci-pipelines/subset-builds.md) so the stories you didn't capture are not reported as removed.

#### Capture only changed stories

Vitest's [`--changed`](https://vitest.dev/guide/cli.html#changed) option runs only the test files affected by your changes. With the Vitest addon your story files are the test files, so Vitest picks the stories and Argos uploads the screenshots of the ones that ran. Mark the build as a [subset build](../learn/how-to-guides/ci-pipelines/subset-builds.md) so the stories that didn't run are not reported as removed:

```bash
ARGOS_SUBSET=true npx vitest run --project=storybook --changed origin/main
```

* **Pass the base branch.** `--changed origin/main` looks at the files changed since your branch left `origin/main`, plus uncommitted changes. Without a branch, `--changed` only looks at uncommitted changes, so it runs no story on a clean CI checkout. The checkout needs the base branch's history: set `fetch-depth: 0` on `actions/checkout`.
* **When no story is affected**, the run passes and Argos creates a subset build with no screenshots.

A story runs when its story file imports a changed file, directly or through other files. Vitest only follows imports, so a change to `.storybook/preview.ts`, or to a global stylesheet it loads, runs no story. Vitest runs every test when a `package.json`, a Vite or Vitest config, or a setup file changes. Add your Storybook configuration to these triggers with `forceRerunTriggers`:

{% code title="vitest.config.ts" %}
```ts
import { configDefaults, defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    // Run every story when the Storybook configuration changes.
    forceRerunTriggers: [
      ...configDefaults.forceRerunTriggers,
      "**/.storybook/**",
    ],
    projects: [
      // ...your Storybook project
    ],
  },
});
```
{% endcode %}

Keep running every story on your base branch, without `ARGOS_SUBSET`: subset builds are never used as baselines. On GitHub Actions:

{% code title=".github/workflows/argos.yml" %}
```yaml
steps:
  - uses: actions/checkout@v6
    with:
      fetch-depth: 0 # --changed compares with the base branch
  - uses: actions/setup-node@v6
    with:
      node-version: 22
  - run: npm ci
  - run: npx playwright install --with-deps chromium

  # Pull requests: the stories affected by the changes
  - if: github.event_name == 'pull_request'
    run: npx vitest run --project=storybook --changed origin/${{ github.base_ref }}
    env:
      ARGOS_SUBSET: "true"
      ARGOS_TOKEN: ${{ secrets.ARGOS_TOKEN }}

  # Base branch: every story, to update the baseline
  - if: github.event_name != 'pull_request'
    run: npx vitest run --project=storybook
    env:
      ARGOS_TOKEN: ${{ secrets.ARGOS_TOKEN }}
```
{% endcode %}

#### With Test Runner

`argosScreenshot` only runs where you call it, so return early in `postVisit` for the stories you don't want captured. Their tests still run:

{% code title=".storybook/test-runner.ts" %}
```ts
import { getStoryContext, type TestRunnerConfig } from "@storybook/test-runner";
import { argosScreenshot } from "@argos-ci/storybook/test-runner";

const config: TestRunnerConfig = {
  async postVisit(page, context) {
    const storyContext = await getStoryContext(page, context);
    if (storyContext.tags.includes("no-visual")) {
      return;
    }
    await argosScreenshot(page, context);
  },
};

export default config;
```
{% endcode %}

To leave stories out of the test run entirely, use the Test Runner's `tags` option or its `--includeTags`, `--excludeTags` and `--skipTags` flags. See [Filter tests](https://storybook.js.org/docs/writing-tests/integrations/test-runner#experimental-filter-tests) in the Storybook docs.

### Where screenshots are saved and uploaded

The Vitest plugin writes every screenshot to `./screenshots`, relative to the directory you run Vitest from. Change it with the `root` option. Screenshots are written whether or not they are uploaded, so you can open them locally.

The plugin uploads them to Argos at the end of the run only when `uploadToArgos` is `true`. If you leave it out, nothing is uploaded. The quickstart sets `uploadToArgos: !!process.env.CI` to upload from CI only. A few more rules:

* Nothing is uploaded in watch mode.
* The upload includes every screenshot in the directory. The plugin doesn't empty it between runs, so files left by an earlier run are uploaded too.
* A failed upload fails the run (exit code 1). Set `ignoreUploadFailures: true` to keep the run passing when the upload fails.
* Failed tests don't stop the upload, and they don't keep the build from becoming a [baseline](../learn/platform-fundamentals/baseline-build.md#how-argos-selects-the-baseline): Argos doesn't use the [test report](../learn/test-balancing/test-reports.md) for that. To prevent it, set `uploadToArgos: false` and run `argos upload ./screenshots` in a step that only runs when the tests pass.

With Test Runner, `argosScreenshot` also writes to `./screenshots`, and you upload the directory with `argos upload ./screenshots`. See the [Test Runner quickstart](../quickstart/storybook-quickstart/storybook-test-runner-quickstart.md).

### Shard stories across CI jobs

With the Vitest addon, run each job with Vitest's `--shard=<index>/<count>` flag. The plugin uploads through the [Argos Vitest reporter](vitest.md#tests-sharding), which detects the shard, so the jobs upload into a single Argos build. You don't set any `ARGOS_PARALLEL_*` variable.

On CircleCI, `parallelism` runs the job on several nodes, and Argos groups their uploads by `CIRCLE_WORKFLOW_ID`:

{% code title=".circleci/config.yml" %}
```yaml
version: 2.1

jobs:
  storybook:
    docker:
      - image: cimg/node:22.23
    parallelism: 4
    steps:
      - checkout
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx vitest run --project=storybook --shard=$((CIRCLE_NODE_INDEX + 1))/$CIRCLE_NODE_TOTAL

workflows:
  visual-tests:
    jobs:
      - storybook
```
{% endcode %}

`CIRCLE_NODE_INDEX` starts at 0 and Vitest shards at 1, hence the `+ 1`. The only variable to add is `ARGOS_TOKEN`, in the project settings or a context. On a CI where Argos can't derive the nonce from the run, also set `ARGOS_PARALLEL_NONCE` to a value the shards share: see [Tests Sharding](vitest.md#tests-sharding).

With Test Runner, upload each shard with `argos upload` in [parallel mode](../learn/how-to-guides/ci-pipelines/parallel-testing-sharding.md#other-sdks).

Vitest gives each shard as many story files. To split them by how long each one takes, so the shards finish together, set `balancing: true` on the plugin (beta). See [Balance your shards](../learn/test-balancing/balance-shards.md).

### Capture several browsers

{% hint style="warning" %}
Capturing several browsers requires `@argos-ci/storybook` 6.5.0 or later. In earlier versions, the browsers write the same files and overwrite each other.
{% endhint %}

List the browsers in the `instances` of your Storybook project. Vitest runs every story in each of them, and the plugin uploads all the screenshots to a single Argos build:

{% code title="vitest.config.ts" %}
```ts
// In the "test" settings of the Storybook project:
browser: {
  enabled: true,
  headless: true,
  viewport: { width: 1200, height: 900 },
  provider: playwright(),
  instances: [
    {
      browser: "chromium",
      // These flags only exist in Chromium.
      provider: playwright({
        launchOptions: {
          args: ["--disable-lcd-text", "--font-render-hinting=none"],
        },
      }),
    },
    { browser: "firefox" },
    { browser: "webkit" },
  ],
},
```
{% endcode %}

Install the browsers on your CI too: `npx playwright install --with-deps chromium firefox webkit`.

Chromium screenshots keep their names, so adding a browser doesn't change their baselines. The names of the others end with the browser:

* `button--primary` in Chromium, `button--primary browser-[firefox]` in Firefox.
* `button--primary mode-[dark] browser-[firefox]` for a story captured in a [mode](../learn/how-to-guides/visual-coverage/storybook-story-modes.md).

Each browser has its own baselines, and each screenshot counts in your usage. Test Runner screenshots follow the same names.

### Troubleshooting

#### My addon is not working with Vitest

To be sure that your addons are properly loaded when running Vitest, be sure to specify your addon annotations in `setProjectAnnotations`:

**Example for `storybook-addon-pseudo-states`**:

```ts
import { setProjectAnnotations } from "@storybook/react-vite";
import * as projectAnnotations from "./preview";
import * as addonAnnotations from "storybook-addon-pseudo-states/preview";

setProjectAnnotations([projectAnnotations, addonAnnotations]);
```

Read more in the [Storybook documentation](https://storybook.js.org/docs/api/portable-stories/portable-stories-vitest#setprojectannotations).

### API Overview

#### `@argos-ci/storybook`

#### isArgos()

Returns `true` when the story is rendered for an Argos screenshot, and `false` otherwise. See [Detect an Argos capture](#detect-an-argos-capture).

```ts
import { isArgos } from "@argos-ci/storybook";
```

#### `@argos-ci/storybook/vitest-plugin`

Exposes the Vitest plugin to capture screenshots of your Storybook stories during tests.

```ts
import { argosVitestPlugin } from "@argos-ci/storybook/vitest-plugin";
import { defineConfig } from "vitest/config";
export default defineConfig({
  plugins: [
    argosVitestPlugin({
      uploadToArgos: !!process.env.CI, // Upload from CI only
      buildName: "My Build Name", // Optional build name
    }),
  ],
});
```

* **`uploadToArgos`**: Upload the screenshots to Argos at the end of the run. Nothing is uploaded unless you set it to `true`.
* **`root`**: Directory where screenshots are written, relative to the working directory. Defaults to `./screenshots`.
* **`buildName`**: Name of the Argos build, to [split builds](../learn/how-to-guides/ci-pipelines/monorepos-setup.md).
* **`ignoreUploadFailures`**: Don't fail the run when the upload fails. Defaults to `false`.
* **`testReport`**: Send a [test report](../learn/test-balancing/test-reports.md) from CI: how long each story took and whether it passed. Defaults to `{ name: "storybook" }`, a suite apart from your other Vitest suites. Set `false` to turn it off. `ARGOS_TEST_REPORT=false` also turns it off.
* **`balancing`**: Split `--shard` runs by how long each story file takes instead of by count. Defaults to `false`. In beta, see [Balance your shards](../learn/test-balancing/balance-shards.md).
* **`stabilize`**: Same as in Playwright, except that the automatic screenshots of your stories don't wait for `aria-busy` unless you set `stabilize: { waitForAriaBusy: true }`. See [Wait for loading](../learn/reliability-and-flakiness/flaky-tests/wait-for-loading.md#storybook).

Also supports all options from the [Playwright `argosScreenshot` function](playwright.md#argosscreenshothandler-name-options) except `viewports` (use [viewports](#viewports) and [modes](../learn/how-to-guides/visual-coverage/storybook-story-modes.md) instead), and all [upload parameters](https://js-sdk-reference.argos-ci.com/interfaces/UploadParameters.html). See [Where screenshots are saved and uploaded](#where-screenshots-are-saved-and-uploaded).

#### `@argos-ci/storybook/vitest`

Take a screenshot of the Story inside the `play` function of a Storybook story (only available when using Vitest).

```ts
import { argosScreenshot } from "@argos-ci/storybook/vitest";

export const Example: Story = {
  play: async (ctx) => {
    // Take a screenshot of the story
    await argosScreenshot(ctx, "example-screenshot");
  },
};
```

* **`ctx`**: The Storybook context provided to the `play` function.
* **`name`**: A name for the screenshot.

#### `@argos-ci/storybook/test-runner`

#### argosScreenshot(page, context\[, options])

Take a screenshot of the Story inside the `postVisit` hook of the Storybook Test Runner.

```ts
import { type TestRunnerConfig } from "@storybook/test-runner";
import { argosScreenshot } from "@argos-ci/storybook/test-runner";

const config: TestRunnerConfig = {
  async postVisit(page, context) {
    await argosScreenshot(page, context);
  },
};

export default config;
```

* **`page`**: The [Playwright Page](https://playwright.dev/docs/api/class-page) instance.
* **`context`**: The test context provided by the Storybook test runner.
* **`options`**: Customizable options for `argosScreenshot`. Explore [available options](playwright.md#argosscreenshothandler-name-options); `viewports` is not supported. As with the Vitest plugin, waiting for `aria-busy` is off unless you set `stabilize: { waitForAriaBusy: true }`.

#### argosPreVisit(page)

Let the stories detect the Argos capture with [`isArgos()`](#detect-an-argos-capture). Call it in the `preVisit` hook of the Storybook Test Runner, which runs before each story renders.

* **`page`**: The [Playwright Page](https://playwright.dev/docs/api/class-page) instance.

### Additional Resources

* [Quickstart with Argos + Storybook + Vitest](../quickstart/storybook-quickstart/)
* [Quickstart with Argos + Storybook Test Runner](../quickstart/storybook-quickstart/storybook-test-runner-quickstart.md)
* [Quickstart with Argos + Storybook Legacy (\<v8)](../quickstart/storybook-quickstart/storybook-legacy-less-than-v8-quickstart.md)
* [Argos + Storybook Test Runner example](https://github.com/argos-ci/argos-javascript/tree/main/examples/storybook-test-runner)
* [Argos + Storybook Vitest example](https://github.com/argos-ci/argos-javascript/tree/main/examples/storybook-vitest)
* [@argos-ci/storybook on GitHub](https://github.com/argos-ci/argos-javascript/tree/main/packages/storybook)
* [@argos-ci/storybook on npm](https://www.npmjs.com/package/@argos-ci/storybook)
