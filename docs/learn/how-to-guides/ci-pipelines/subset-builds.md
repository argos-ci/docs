---
description: >-
  Run subset builds to upload a partial test run without affecting the baseline
  of screenshots it didn't cover.
---

# Subset builds

Subset builds are designed for CI runs that **don't execute the full E2E test suite** on a branch. When a build is marked as subset, Argos **ignores removed screenshots** and only notifies you about **changed and added screenshots** from the tests you did run.

This is helpful for speeding up feature-branch validation while still getting reliable visual feedback from the relevant tests. It's a key ingredient of pipelines where a task cache decides which suites run — see [Cached CI pipelines (Turborepo, Nx)](cached-pipelines.md) for the full setup.

{% hint style="info" %}
You still need to run your full test suite on your main branch to create and update **baseline builds**. Subset builds are not eligible as baselines. See [Baseline build](../../platform-fundamentals/baseline-build.md).
{% endhint %}

### Enable subset builds

You can enable subset builds in any Argos SDK or the CLI.

#### Environment variable

Set the environment variable `ARGOS_SUBSET` to `"true"` in your CI configuration.

```yaml
steps:
  - name: Run tests
    run: npm test
    env:
      ARGOS_SUBSET: "true"
```

#### CLI

Use the `--subset` flag with the CLI.

{% tabs %}
{% tab title="npm" %}
```
npm exec -- argos upload --subset ./screenshots
```
{% endtab %}

{% tab title="yarn" %}
```
yarn run argos upload --subset ./screenshots
```
{% endtab %}

{% tab title="pnpm" %}
```
pnpm exec -- argos upload --subset ./screenshots
```
{% endtab %}

{% tab title="bun" %}
```
bun x argos upload --subset ./screenshots
```
{% endtab %}
{% endtabs %}

#### SDK option

Most SDKs expose a `subset` option on the upload configuration.

{% code title="upload.js" %}
```js
import { upload } from "@argos-ci/core";

await upload({
  root: "./screenshots",
  subset: true,
});
```
{% endcode %}

### Examples

#### Playwright

For Playwright, simply set `ARGOS_SUBSET=true` in your CI job. The reporter will mark the build as a subset build.

{% code title=".github/workflows/ci.yml" %}
```yaml
steps:
  - uses: actions/checkout@v6
  - uses: actions/setup-node@v6
    with:
      node-version: 22
  - run: npm ci
  - name: Run Playwright tests
    env:
      ARGOS_SUBSET: "true"
    run: npx playwright test
```
{% endcode %}

#### Cypress

For Cypress, set `ARGOS_SUBSET=true` in your CI job that runs Cypress and uploads screenshots.

{% code title=".github/workflows/ci.yml" %}
```yaml
steps:
  - uses: actions/checkout@v6
  - uses: actions/setup-node@v6
    with:
      node-version: 22
  - run: npm ci
  - name: Run Cypress tests
    env:
      ARGOS_SUBSET: "true"
    run: npx cypress run
```
{% endcode %}

#### Storybook

With the Storybook Vitest addon, Vitest's `--changed` option captures only the stories affected by a pull request. Run it as a subset build:

```bash
ARGOS_SUBSET=true npx vitest run --project=storybook --changed origin/main
```

See [Capture only changed stories](../../../sdks-reference/storybook.md#capture-only-changed-stories) for the CI setup.

### Troubleshooting / FAQ

<details>

<summary>Why are removed screenshots ignored?</summary>

Subset builds only include a portion of your test suite, so missing screenshots may simply be from skipped tests, not actual deletions. Ignoring removals avoids false positives.

</details>

<details>

<summary>Do omitted screenshots count toward my quota?</summary>

A subset build does not copy baseline screenshots omitted from the upload into the new build. Omitted screenshots are ignored for comparison. They are neither removals nor carried-over screenshots.

Only screenshots captured and uploaded in the subset build are registered. Each registered screenshot counts toward your quota, even when it is unchanged from the baseline. Baseline screenshots omitted from the upload do not consume quota merely because they exist in the baseline. See [How usage is counted](../../billing-and-subscription/spend-management.md#how-usage-is-counted).

</details>

<details>

<summary>Can I approve a subset build?</summary>

Yes. Approving it passes its commit status, and your approvals [carry over](../../review-workflow/review-a-build.md#when-new-commits-are-pushed) to the next builds of the pull request. The build still never becomes a baseline: the baseline moves forward when the full suite runs on your main branch.

</details>

<details>

<summary>How do I know whether a build is a subset?</summary>

Its [baseline eligibility](../../platform-fundamentals/baseline-build.md#check-whether-a-build-can-be-a-baseline) says so in the app, and the screenshots it left out are listed under **Skipped** instead of **Removed**. The API doesn't return it.

</details>

<details>

<summary>Why can’t a subset build be a baseline?</summary>

Baselines must represent the full test suite. Subset builds are incomplete by design and would cause missing screenshots in comparisons.

</details>
