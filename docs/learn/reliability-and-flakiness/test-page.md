---
description: >-
  Investigate a single snapshot on its own page: flakiness metrics over time, every
  change it produced, discussion with your team, and a prompt to hand to an AI
  agent.
---

# Snapshot page

The [Snapshots dashboard](tests-dashboard.md) tells you _which_ snapshots are flaky. The snapshot page tells you _why_. It gathers everything Argos knows about one snapshot: how often it changed, what those changes looked like, when they started, what your team said about it, and a prompt you can hand to an AI agent to fix it.

![Snapshot page showing history and flaky score](<../../.gitbook/assets/test page example 44fb44458d2d5a457bad6eb9d6ddb29c.png>)

_A snapshot page with its metrics and change history_

### Open a snapshot page

Any of these routes get you there:

- From the [Snapshots dashboard](tests-dashboard.md), select a row.
- From a build review, select **See all** in the [Snapshot insights](flaky-test-detection.md) section of the sidebar.
- From the [Ignored changes](ignored-changes.md) page, select the snapshot a change belongs to.

The page header shows the snapshot's name and its status:

- **Ongoing** — the snapshot still runs. It appeared in the latest build of its build name.
- **Removed** — it did not, so it was deleted, renamed, or skipped.

Once the snapshot is [resolved](resolve-flaky-tests.md), a **Resolved** or **Regressed** badge sits next to its status, and the button on the right resolves it, unresolves it, or resolves it again.

### Choose the period

Every number and chart on the page is computed over a period you pick at the top: the last 24 hours, 3 days, 7 days, 30 days, or 90 days. It defaults to the last 7 days, and it lives in the URL — so a link you share opens on the same window you were looking at.

### What counts toward the metrics

Only **auto-approved builds** count. A change on a branch usually means someone changed the UI on purpose; a change on an auto-approved build means the snapshot moved on its own.

- **Pull request builds never count**, even once approved. They still show the [Snapshot insights](flaky-test-detection.md), which read these metrics, but they don't add to them.
- **Pushes to an [auto-approved branch](../platform-fundamentals/baseline-build.md#auto-approved-branches) count** when no pull request is linked to the build. By default, that is your default branch.
- **Ignored changes still count.** Ignoring a change hides it from reviews and notifications, not from the metrics: an ignored flake is still a flake. The score drops once the change stops coming back and falls out of the period.

A project that [turns off auto-approval](../platform-fundamentals/baseline-build.md#turn-off-auto-approval) has no auto-approved builds, so its metrics stop updating.

### Read the metrics

| Metric          | What it means                                                                                                                        |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| **Flakiness**   | A score from 0 to 100: 100 minus the average of stability and consistency. Higher is worse, and Argos flags a snapshot as flaky from 35. |
| **Builds**      | How many auto-approved builds ran the snapshot over the period.                                                                          |
| **Changes**     | How many of those builds it changed in, ignored changes included.                                                                    |
| **Stability**   | The share of builds where it did _not_ change. Lower means it changes often.                                                         |
| **Consistency** | The share of changes that were one-offs. Lower means the same change keeps coming back.                                              |

The chart beside them breaks the same counts down over time, which is what tells a snapshot that has _always_ been flaky apart from one that only started recently. A cliff in the chart usually points at the commit that introduced the instability.

In the sidebar, **First change** and **Last change** link to the builds where the snapshot first and last changed — regardless of the selected period, so you can find the origin of a long-running flake.

### Explore the changes

A **change** is one exact visual difference, not one occurrence of it. Argos groups every diff that looks the same under a single change, so a screenshot flickering between two states is two changes here — however many builds it flickered in. That grouping is what makes a recurring change visible: it's the one with a high occurrence count.

The changes list is ordered by how often each one came back, and every card tells you which kind you're looking at:

- **Recurring — N×** — it came back N times. Nothing in the UI explains a change that reappears, so this is the flakiness signal to chase.
- **One-off** — it happened once. More likely a real, intentional change.
- **Ignored** — Argos skips it when it reappears. See [Ignored changes](ignored-changes.md).

Select a card to inspect that change: the baseline next to the captured screenshot, its **Occurrences** out of the total build count, and when it was **First seen** and **Last seen**, each linking to the build.

Use the **All** / **Ignored** toggle above the list to switch between every change and only the ignored ones. Like the period, the filter is in the URL.

From the toolbar you can **Ignore** the change you're looking at, exactly as you would from a build review — see [Ignore changes](flaky-test-detection.md#ignore-changes).

{% hint style="info" %}
Comment pins aren't available in this view. The changes explorer shows a snapshot's history rather than one build's review, so comments belong to the snapshot as a whole — see below.
{% endhint %}

### Discuss the snapshot with your team

The **Activity** section in the sidebar is the snapshot's own conversation, separate from any build review. Use it for what belongs to the snapshot rather than to one run: "this one has been flaky since we added the carousel", "waiting on the upstream fix", "safe to ignore until Q3".

- **Leave a comment** in the composer at the bottom. Comments are written in Markdown, with `/` slash commands for formatting and **@mentions** to notify a teammate.
- **Reply** to a comment to start a thread, **react** with an emoji, and **resolve** a thread once it's settled — reopening it if it comes back.
- The feed opens with when Argos first saw the snapshot, then every thread, oldest first.
- It also records each time the snapshot was [resolved](resolve-flaky-tests.md), with the commit or pull request, each time it was unresolved, and each build that caught it flaking again.

Unlike [build comments](../review-workflow/review-a-build.md#comment-on-exactly-what-changed), a comment on a snapshot posts immediately: there's no pending review to batch it into.

Use the bell in the **Activity** header to **follow** the snapshot and get notified of new comments, and of a [regression](resolve-flaky-tests.md#get-notified-when-a-snapshot-regresses) once it is resolved. Commenting or resolving the snapshot follows it for you.

Leaving comments requires a role that can review — see [Team members & roles](../account-and-access/team-members-and-roles.md).

### Fix the flakiness with an AI agent

The **Fix with AI** card gives you a prompt to copy into a coding agent working in your repository — Claude Code, Codex, Grok Build (formerly Cursor), or any other. The prompt names the snapshot, carries the flakiness Argos measured, and tells the agent how to pull the recurring changes and their screenshots for itself before it starts editing.

1. Select **Copy prompt**. Use **Preview the prompt** first if you want to read it.
2. Paste it into your agent, in a session that has access to the repository.

The card expands on its own when the snapshot looks flaky. On a stable one there's nothing to fix, so it stays folded into its header — still one click away.

For what the agent needs to authenticate and what to expect from it, see [Fix flaky tests with AI agents](fix-flaky-tests-with-ai-agents.md).

### Resolve the snapshot once it is fixed

When the fix lands, select **Resolve**, or **Resolve in a commit…** from the menu next to it. Argos then watches the snapshot and tells its followers if it flakes again in a build containing the fix. A merged pull request whose description says `Fixes <test ID>` resolves it for you. See [Resolve flaky tests](resolve-flaky-tests.md).

### Read the same data from the API or CLI

Everything on this page is available outside the UI, so you can script it or hand it to an agent. The CLI, the REST API and the MCP server call it a snapshot test, and their commands, paths and tools name it `test`:

```bash
argos test get <testId> --json
argos test changes <testId> --json
```

They return flakiness, stability and consistency from 0 to 1: a score of 71 in the app is `0.71`.

See [Inspecting builds and tests](../../sdks-reference/argos-command-line-interface-cli.md#inspecting-builds-and-tests) in the CLI reference for what each command returns, and [Reviewing and commenting](../../sdks-reference/argos-command-line-interface-cli.md#reviewing-and-commenting) for `test comment`. The same data is available over the [REST API](https://argos-ci.com/docs/api-reference) and the [MCP server](../../agents/mcp-server.md).
