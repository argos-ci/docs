---
description: Get a project-wide view of snapshot stability, with every snapshot ranked by flakiness score in the Argos dashboard.
---

# Snapshots dashboard

A **snapshot** is a screenshot, or a [text file](../how-to-guides/visual-coverage/compare-non-image-files.md) such as JSON or Markdown, that Argos follows across builds by its name.

The Snapshots dashboard shows how stable your snapshots are, ranked by flakiness score, so the most flaky ones show up first. It comes in two scopes: a **project** dashboard for a single project, and an **account** dashboard that aggregates snapshots across every project you can access.

![Snapshots dashboard showing a list of snapshots with flakiness metrics](<../../.gitbook/assets/tests dashboard 0e272203e4b55b8d11f669564169009f.png>)

_**A project Snapshots dashboard with flakiness metrics**_

### Open the project dashboard

1. Open your project in Argos.
2. Select the **Snapshots** tab.

### How snapshots are ranked

Snapshots are sorted by **flakiness score** (descending). The ones at the top are the most flaky.

### Columns explained

* **Snapshot**: The latest screenshot or text file uploaded for it, its name, and its build name. A **Resolved** or **Regressed** badge flags the snapshots someone [resolved](resolve-flaky-tests.md).
* **Last change**: The most recent change detected on an auto-approved build during the selected period.
* **Flakiness**: A score that summarizes how flaky a snapshot is based on its stability and consistency.
* **Changes**: The number of changes detected for the snapshot on auto-approved builds during the selected period.
* **Stability**: The share of [auto-approved builds](../platform-fundamentals/baseline-build.md#auto-approved-builds) in which the snapshot did not change. A lower stability rate means it is more likely to be flaky.
* **Consistency**: The ratio of one-off changes to total changes. A lower consistency rate means the snapshot is more likely to be flaky.

### Filter and time range

* Filter snapshots by **build name** to focus on a subset of runs.
* Choose a **time period** to control which changes and scores are included.

### Open a snapshot page

Select any row to open the [snapshot page](test-page.md), which breaks the same metrics down over time, lists every change the snapshot produced, and carries its discussion.

### See snapshots across all your projects

The account-level **Snapshots** dashboard aggregates the active snapshots across every project you can see and ranks them by flakiness, so the noisiest ones surface first — wherever they live.

1. Select your account or team in Argos.
2. Select the **Snapshots** tab.

It shows the same flakiness, stability, and consistency metrics as the project dashboard, plus a **Project** column so you can tell where each snapshot comes from. A snapshot counts as **active** when it appears in the latest auto-approved build for its build name. You only see snapshots from projects you have access to.

