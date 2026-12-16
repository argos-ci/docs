---
description: Get a project-wide view of visual test stability, with every visual test ranked by flakiness score in the Argos dashboard.
---

# Visual tests dashboard

A **visual test** is one screenshot name, followed across builds. The name you give a screenshot is the name of its visual test.

The Visual tests dashboard gives you a view of their stability ranked by flakiness score, so the most flaky ones show up first. It comes in two scopes: a **project** dashboard for a single project, and an **account** dashboard that aggregates visual tests across every project you can access.

![Visual tests dashboard showing a list of visual tests with flakiness metrics](<../../.gitbook/assets/tests dashboard 0e272203e4b55b8d11f669564169009f.png>)

_**A project Visual tests dashboard with flakiness metrics**_

### Open the project dashboard

1. Open your project in Argos.
2. Select the **Visual tests** tab.

### How visual tests are ranked

Visual tests are sorted by **flakiness score** (descending). The ones at the top are the most flaky.

### Columns explained

* **Visual test**: The latest screenshot uploaded for the visual test, its name, and the build name. A **Resolved** or **Regressed** badge flags the visual tests someone [resolved](resolve-flaky-tests.md).
* **Last change**: The most recent change detected on an auto-approved build during the selected period.
* **Flakiness**: A score that summarizes how flaky a visual test is based on its stability and consistency.
* **Changes**: The number of changes detected for the visual test on auto-approved builds during the selected period.
* **Stability**: The share of [auto-approved builds](../platform-fundamentals/baseline-build.md#auto-approved-builds) in which the visual test did not change. A lower stability rate means it is more likely to be flaky.
* **Consistency**: The ratio of one-off changes to total changes. A lower consistency rate means the visual test is more likely to be flaky.

### Filter and time range

* Filter visual tests by **build name** to focus on a subset of runs.
* Choose a **time period** to control which changes and scores are included.

### Open a visual test page

Select any row to open the [visual test page](test-page.md), which breaks the same metrics down over time, lists every change the visual test produced, and carries its discussion.

### See visual tests across all your projects

The account-level **Visual tests** dashboard aggregates the active visual tests across every project you can see and ranks them by flakiness, so the noisiest ones surface first — wherever they live.

1. Select your account or team in Argos.
2. Select the **Visual tests** tab.

It shows the same flakiness, stability, and consistency metrics as the project dashboard, plus a **Project** column so you can tell where each visual test comes from. A visual test counts as **active** when it appears in the latest auto-approved build for its build name. You only see visual tests from projects you have access to.

