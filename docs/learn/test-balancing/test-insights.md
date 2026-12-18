---
description: >-
  See how long your Playwright and Vitest runs take in CI, the time balancing
  saves and how Argos estimates it, and the slowest, flaky and failing tests of
  a project. Read the same figures from the API, MCP and CLI.
---

# Test insights

{% hint style="info" %}
**Beta.** Test insights is free on every plan during the beta.
{% endhint %}

Test insights shows what the [test reports](test-reports.md) of a project tell: how long your runs take in CI, the time [balancing](balance-shards.md) saves, and which tests are slow, flaky or failing.

Open a project and select the **Test insights** tab. The page covers the last 30 days. When the project runs several suites, such as Playwright and Vitest, pick one in the **Suite** filter, or keep **All suites**: each suite has its own line in the charts, never added to another.

Until a test report comes in, the page explains how to send one. Once reports come in, durations and charts show up when every shard of a run has reported and no test was left out.

![Test insights of a project with a Playwright suite that balances its shards and a Vitest suite that doesn't: the time saved per run, the figures, what balancing Vitest would save, and the run duration charts](../../.gitbook/assets/test-insights.png)

### Time saved by balancing

For each suite that balances its shards, a card at the top compares the median balanced run with the same run without balancing, such as "1m 32s less per run", and says how much less your CI waits for the suite. Under it, the number of balanced runs the figures come from and, once at least 5 runs ran before balancing started, the median of those runs. Compare it with the estimate.

When balancing makes a suite slower, the card says how much more it takes per run.

### Figures

* **Test runs**: the runs of the last 30 days, and how many a day.
* **Median run duration**: how long a run takes, until its last shard finishes. With several suites, the one of the slowest. The time saved card replaces it when every suite balances.
* **Time saved this month**: the time balancing saved since the first day of the month in your time zone, added up from the [estimate](#how-argos-estimates-the-time-saved) of each balanced run.
* **Flaky rate**: the tests that passed on a retry, out of the tests that ran.

### What balancing would save

When a suite doesn't balance its shards and would save at least a second a run, a card says how much, such as "Balance your shards to save about 40s a run", with the total over the last 30 days and the option to add to your config.

### Charts

* **Run duration**: the median run of each day. For a single suite, next to the estimate without balancing when it balances, or with balancing when it doesn't. With more than 5 suites, the chart draws the 5 that run the most: use the **Suite** filter to see the others.
* **Recent runs**: each run split with `--shard`, until its last shard finishes, with the time balancing saved on top.

Medians and charts leave out the runs that don't show how long the suite takes: a run where only some shards balanced, a run stopped before every test ran, and a run where a test ran twice.

### How Argos estimates the time saved

Your CI runs each commit once, balanced or not, so Argos can't measure what the other way would have taken. Once every shard of a run has reported, Argos estimates it from the durations of that run:

* **For a balanced run**, Argos splits its tests as the runner does without balancing: in Playwright, as many tests per shard, in file order; in Vitest, as many files per shard, in its own order. The time saved is how long the slowest shard would have taken, minus how long the run took. It is negative when balancing made the run slower.
* **For a run that isn't balanced**, Argos splits its tests as balancing would, from the durations of the run itself. It is the most balancing could save, so the page says "up to".

Only the time of the tests moves between shards: each shard keeps the time it spent on the rest, such as installing, starting a server or running setup projects. Argos also counts the workers each shard runs at once.

An estimate isn't a measurement: CI machines don't all run at the same speed. To check it, compare it with the median of the runs before balancing started, shown under the time saved card.

### Slowest, flaky and failing tests

Under the charts, four tables rank the tests of the selected suite over the last 30 days. Filter them by **variant**, a Playwright project or a Vitest project.

![The slowest tests of a project, each with its mean duration, its trend over the last 7 days and its runs](../../.gitbook/assets/test-insights-rankings.png)

* **Slowest files** and **Slowest tests**: by mean duration, from the runs that passed on their first attempt. **Trend** compares the mean of the last 7 days with the 23 days before.
* **Flaky tests**: by flaky runs, the runs that passed on a retry, with the flaky rate and the last flaky run.
* **Failing tests**: by failed runs, the runs that failed on every attempt, with the failure rate and the last failed run.

### A test's history

Select a test in a table to open its page. It covers the last 90 days:

* **Runs**, **Mean duration** (when it passes on its first attempt), **Flaky rate** and **Failure rate**.
* A chart of its duration per day, and one of its failed and flaky runs per day.
* Every run, with its result, its duration and attempts, its branch and its commit. Filter them by result: **Passed**, **Failed**, **Flaky** or **Skipped**. On GitHub Actions, **View CI run** opens the workflow run.

![The page of a test that stopped flaking after a fix: its runs, mean duration, flaky rate and failure rate, its duration and its flaky runs per day, and its latest runs](../../.gitbook/assets/test-insights-test-history.png)

### Read Test insights from the API, MCP and CLI

Everything on this page is also in the [REST API](https://argos-ci.com/docs/api-reference/reference/test-insights), the [MCP server](../../agents/mcp-server.md) and the [Argos CLI](../../sdks-reference/argos-command-line-interface-cli.md#reading-test-insights), so scripts and AI agents read the same figures:

| On the page                                           | API operation and MCP tool        | CLI command                                 |
| ----------------------------------------------------- | --------------------------------- | ------------------------------------------- |
| Time saved, figures and what balancing would save     | `getTestInsights`                 | `argos test-insights`                       |
| Recent runs                                           | `listTestRuns`                    | `argos test-run list`                       |
| Slowest files and tests, flaky and failing tests      | `listTestCases`                   | `argos test-case list --ranking <ranking>`  |
| The **variant** filter                                | `listTestCaseVariants`            | `argos test-case variants`                  |
| A test's history                                      | `getTestCase`, `listTestCaseRuns` | `argos test-case get`, `argos test-case runs` |

They take a project API key with **Read projects**, a personal API key, or an OAuth token with the `projects:read` scope. Durations are in milliseconds. The page starts the month in your time zone, the API and the CLI in UTC: pass `timeZone` (`--time-zone`) to get the page's time saved this month.

With them, an agent can find why CI got slower, or fix a flaky test and then check in its history that it stopped flaking.
