---
description: >-
  Argos records how long each Playwright and Vitest test takes in CI, splits
  your shards so they finish together, and shows where your test time goes.
  In beta.
---

# Test balancing & insights

{% hint style="info" %}
**Beta.** Test balancing and Test insights are in beta, free on every plan. Test reports don't count toward your screenshots.
{% endhint %}

When you split a suite with `--shard`, Playwright and Vitest give each shard the same number of tests or files, not the same amount of work. One shard gets the slow files, and your CI waits for it while the others sit idle.

Argos splits the work by time instead, from the reports your tests send:

1. **Your tests report.** In CI, the Argos reporter sends a [test report](test-reports.md) at the end of each run: how long each test took and whether it passed. It's on by default.
2. **Argos balances your shards.** With `balancing: true`, each shard gets the tests that make every shard [finish at about the same time](balance-shards.md). You keep `--shard` and your CI jobs as they are.
3. **You see the gain.** [Test insights](test-insights.md) shows how long your runs take, the time balancing saves, and your slowest, flaky and failing tests.

![Test insights: the time balancing saves on a Playwright suite, and what it would save on a Vitest suite](../../.gitbook/assets/test-insights.png)

### Supported test runners

| Test runner              | Test reports                               | Balancing                                                          |
| ------------------------ | ------------------------------------------ | ------------------------------------------------------------------ |
| Playwright               | `@argos-ci/playwright` 8.2 or later        | `@argos-ci/playwright` 8.3 or later, with Playwright 1.65 or later |
| Vitest                   | `@argos-ci/vitest` 0.13 or later, Vitest 4 | `@argos-ci/vitest` 0.14 or later, with Vitest 4 or later           |
| Storybook (Vitest addon) | `@argos-ci/storybook` 7.2 or later         | `@argos-ci/storybook` 7.2 or later, with Vitest 4 or later         |

Test balancing and Test insights work with the tests you write and run in these frameworks, with or without screenshots. For the screenshots Argos follows across builds, see the [Snapshots dashboard](../reliability-and-flakiness/tests-dashboard.md).

### In this section

* [Test reports](test-reports.md): what the reporters send from CI, how to turn it off, and how long Argos keeps it.
* [Balance your shards](balance-shards.md): turn on balancing for Playwright, Vitest or Storybook, and what happens when Argos can't balance.
* [Test insights](test-insights.md): your runs, the time balancing saves and how Argos estimates it, and the slowest, flaky and failing tests. Read them from the [API, MCP and CLI](test-insights.md#read-test-insights-from-the-api-mcp-and-cli) too.
