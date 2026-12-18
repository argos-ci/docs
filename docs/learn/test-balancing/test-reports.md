---
description: >-
  What the Argos reporters for Playwright and Vitest send from CI at the end of
  each run, how to name or turn off test reports, and how long Argos keeps
  them.
---

# Test reports

{% hint style="info" %}
**Beta.** Test reports are free on every plan during the beta, and don't count toward your screenshots.
{% endhint %}

At the end of each run in CI, the Argos reporter for Playwright or Vitest sends a test report: how long each test took and whether it passed. [Balancing](balance-shards.md) reads its durations from these reports, and [Test insights](test-insights.md) is drawn from them.

### When a reporter sends a report

A report is sent by default, at the end of a run that:

* **Runs in CI**: on a [CI provider Argos detects](../how-to-guides/ci-pipelines/run-argos-in-ci.md#ci-providers-detected-automatically), or on any CI that sets the `CI` environment variable. A run on your machine sends nothing.
* **Uses the Argos reporter**: in Playwright, the Argos reporter with `uploadToArgos` on, as the [quickstart](../../quickstart/playwright-quickstart.md) sets it in CI. In Vitest and Storybook, the Argos plugin with `uploadToArgos` or `balancing` on. Vitest sends nothing in watch mode or when it merges reports (`--merge-reports`): the shards already sent theirs.
* **Authenticates with a project API key or GitHub Actions OIDC**: the same `ARGOS_TOKEN`, or [OIDC](../integrations/github-actions-authentication.md#oidc), as your builds. The API key needs the **Upload builds** permission. Argos accepts no test report from [tokenless authentication](../integrations/github-actions-authentication.md#tokenless-authentication): anyone can use it while a public repository's workflow runs, and reports feed the statistics of the whole project.

A test report never fails your run. When it can't be sent, the reporter prints a warning and the run keeps its result:

```
⚠️ Argos could not upload the test report: <reason>
```

When a suite runs in shards, each shard sends its own report, and Argos groups them into one test run. Shards find each other as they do for a [parallel build](../how-to-guides/ci-pipelines/parallel-testing-sharding.md): on a CI Argos detects, from the CI run; on any other CI, set `ARGOS_PARALLEL_NONCE` to a value the shards share, such as the pipeline ID.

### What a report contains

A report follows [CTRF](https://ctrf.io), the Common Test Report Format. For each test, it holds:

* Its title, the titles of its `describe` blocks, its tags, and its file (relative to the repository root) and line.
* Its project: a Playwright project or a Vitest project.
* Its status, its duration and when it started, and the same for each retry.
* The error message and stack trace of each failed attempt, without terminal colors, cut at 4,000 and 16,000 characters. They can include values from your test, such as the expected and received values of an assertion.

For the whole run, it holds how long each file took (with Vitest, its setup and imports included), the test runner and its version, and the commit, branch, pull request, CI run and shard it ran on.

A report holds no test code, no console output (stdout or stderr), and no traces, videos or screenshots.

Argos reads reports of up to 100,000 tests and 200 MB before compression. Split a larger run into shards.

### Turn test reports off

Set `testReport: false` in the reporter or plugin options:

{% tabs %}
{% tab title="Playwright" %}
{% code title="playwright.config.ts" %}
```ts
reporter: [
  [
    "@argos-ci/playwright/reporter",
    createArgosReporterOptions({
      uploadToArgos: !!process.env.CI,
      testReport: false,
    }),
  ],
],
```
{% endcode %}
{% endtab %}

{% tab title="Vitest" %}
{% code title="vitest.config.ts" %}
```ts
plugins: [
  argosVitestPlugin({
    uploadToArgos: !!process.env.CI,
    testReport: false,
  }),
],
```
{% endcode %}
{% endtab %}
{% endtabs %}

Or set `ARGOS_TEST_REPORT=false` in your CI. Without test reports, balancing has no durations: the shards split the tests themselves, as without balancing.

### Name your suites

Argos groups reports by suite. A suite is named after its test runner: `playwright`, `vitest`, or `storybook` for the Storybook plugin. When one CI run runs two suites of the same runner, such as unit tests and browser tests with Vitest, give each a name with `testReport: { name }`:

{% code title="vitest.unit.config.ts" %}
```ts
plugins: [
  argosVitestPlugin({
    testReport: { name: "unit" },
    balancing: true,
  }),
],
```
{% endcode %}

Without names, both suites report to one test run, and Argos rejects the reports and balancing requests of the second when its shard count differs. Names also tell suites apart in [Test insights](test-insights.md).

### Data retention

| Data                                                                      | Kept for  |
| ------------------------------------------------------------------------- | --------- |
| Test runs, the result of each test, and the report files                  | 90 days   |
| Daily statistics of each test: runs, mean duration, flaky and failed runs | 13 months |

Argos deletes them a month at a time, so a test run can stay up to four months. Deleting a project deletes its test reports.
