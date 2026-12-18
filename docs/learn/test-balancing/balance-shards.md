---
description: >-
  Split Playwright and Vitest shards by how long each test takes, so they
  finish together. Add balancing to the Argos reporter and keep --shard.
---

# Balance your shards

{% hint style="info" %}
**Beta.** Test balancing is free on every plan during the beta.
{% endhint %}

Playwright and Vitest split a `--shard` run by count: each shard gets as many tests, or as many files. Balancing splits it by duration, from the [test reports](test-reports.md) Argos has, so the shards finish at about the same time and your CI waits less for the slowest one.

### Requirements

* **Playwright** 1.65 or later with `@argos-ci/playwright` 8.3 or later, or **Vitest** 4 or later with `@argos-ci/vitest` 0.14 or later. For stories run with the Storybook Vitest addon, `@argos-ci/storybook` 7.2 or later.
* A suite that runs in shards with `--shard` in CI.
* A [project API key](../account-and-access/project-api-keys.md) or [GitHub Actions OIDC](../integrations/github-actions-authentication.md#oidc). Argos sends no durations to tokenless authentication.

### Turn on balancing

{% stepper %}
{% step %}
### Add `balancing: true`

{% tabs %}
{% tab title="Playwright" %}
Add it to the Argos reporter:

{% code title="playwright.config.ts" %}
```ts
import { defineConfig } from "@playwright/test";
import { createArgosReporterOptions } from "@argos-ci/playwright/reporter";

export default defineConfig({
  reporter: [
    process.env.CI ? ["dot"] : ["list"],
    [
      "@argos-ci/playwright/reporter",
      createArgosReporterOptions({
        uploadToArgos: !!process.env.CI,
        balancing: true,
      }),
    ],
  ],
});
```
{% endcode %}

The reporter sends its test report along with the build it uploads, so keep `uploadToArgos` on in CI.
{% endtab %}

{% tab title="Vitest" %}
Add the Argos plugin, or add the option to the one you have:

{% code title="vitest.config.ts" %}
```ts
import { defineConfig } from "vitest/config";
import { argosVitestPlugin } from "@argos-ci/vitest/plugin";

export default defineConfig({
  plugins: [
    argosVitestPlugin({
      uploadToArgos: !!process.env.CI,
      balancing: true,
    }),
  ],
});
```
{% endcode %}

The plugin balances any Vitest suite, unit tests included. A suite without screenshots can leave out `uploadToArgos`: with `balancing`, the plugin sends its test reports anyway, and no build.
{% endtab %}

{% tab title="Storybook" %}
Add it to the Argos plugin of your Storybook project:

{% code title="vitest.config.ts" %}
```ts
argosVitestPlugin({
  uploadToArgos: !!process.env.CI,
  balancing: true,
}),
```
{% endcode %}

Stories report as a suite named `storybook`, apart from the other Vitest suites of the same CI run.
{% endtab %}
{% endtabs %}
{% endstep %}

{% step %}
### Keep `--shard`

Your CI runs the same jobs as before, with the same shard count:

```bash
npx playwright test --shard=1/4
npx vitest run --shard=1/4
```

The shards of a CI run find each other as they do for a [parallel build](../how-to-guides/ci-pipelines/parallel-testing-sharding.md). On a [CI Argos detects](../how-to-guides/ci-pipelines/run-argos-in-ci.md#ci-providers-detected-automatically), there is nothing to add. On any other CI, set `ARGOS_PARALLEL_NONCE` to a value the shards share, such as the pipeline ID.
{% endstep %}

{% step %}
### Run your tests in CI

The first run has no durations yet: the shards split the tests by count and print why.

```
⚠️ Argos could not balance the shards, Playwright shards the tests itself: Argos has no durations for these tests yet. It reads the test reports uploaded from CI over the 14 days before the run.
```

The reports of that run give Argos its durations. From the next commit, the shards are balanced.
{% endstep %}
{% endstepper %}

To see what balancing saves, open [Test insights](test-insights.md).

### How Argos splits the tests

* **Durations**: each test or file counts for its mean duration over the last 14 days and today, from the runs where it passed on its first attempt. A test Argos doesn't know yet, such as a new one, counts as the median.
* **The split**: each group of tests, longest first, goes to the shard with the least work so far.
* **The same on every shard**: the first shard to ask saves the durations of its suite for the commit. Every shard gets the same durations and computes the same split, so no test runs twice and none is skipped. A job you run again on the same commit, such as with **Re-run failed jobs**, gets the same tests as the first time.
* **Playwright**: tests that run in one worker stay together, such as the tests of a file that isn't [fully parallel](https://playwright.dev/docs/test-parallel). Setup and teardown projects run on every shard that needs them, as without balancing. Each shard starts its longest files first, so its workers finish together too.
* **Vitest**: files go to a shard whole, each counting its setup and imports. Your `sequence.sequencer` still orders the files of each shard.

### When Argos can't balance

**When Argos has no durations to send for this run**, each shard prints a warning and the runner splits the tests by count, as without balancing. The run goes on. This happens:

* Before Argos has any report of these tests, or when test reports are [turned off](test-reports.md#turn-test-reports-off).
* Without a project API key or OIDC, or with tokenless authentication.
* Without a parallel nonce: set `ARGOS_PARALLEL_NONCE`.
* With Playwright before 1.65, or Vitest before 4.

Every shard of the run meets the same problem, so they all fall back together.

**When Argos can't be reached**, because of a network error or no answer within 60 seconds, retries included, the shard fails:

```
Argos could not send the test durations (<reason>). Other shards may have balanced the tests, so this one can't shard them itself without running some twice and skipping others. Run the job again, or turn balancing off.
```

Other shards may have received their durations. Splitting the tests by count, this shard would run some of their tests again and skip some of its own, and your CI would pass without running every test. Run the job again.

**When there are fewer groups of tests than shards**, a shard gets no tests and prints a warning: use fewer shards.

```
⚠️ Argos gave shard 4/4 no tests: there are 3 groups of tests that can run apart. Use fewer shards.
```

### Tests that depend on each other

Balancing moves files to other shards and, with Playwright, changes the order a shard starts them in. A test that relies on what another test leaves behind, such as a record in a shared database or a setting another test changed, can start failing. It can also change a screenshot without failing.

After you turn on balancing, check the first balanced builds for changed screenshots, not only for failed tests. Make each test create the data it needs.

### Turn balancing off

Remove `balancing: true`. The shards split the tests by count again. The reporters keep sending test reports, so you can turn balancing back on at any time.
