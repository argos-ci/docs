---
description: >-
  Mark a flaky visual test as resolved once your fix lands. Argos watches it and tells
  the people following it if it flakes again.
---

# Resolve flaky tests

Fixing a flaky visual test is half the work: you also want to know the fix held. Resolve the visual test once the fix lands and Argos keeps watching it. If a build containing the fix shows it flaking again, Argos marks it as **regressed** and notifies everyone following it.

![A visual test resolved by a pull request, then caught flaking in a later build](<../../.gitbook/assets/test page regressed.png>)

_A visual test resolved by a pull request, then caught flaking again in build #128_

### How Argos detects a regression

A resolved visual test regresses when an [auto-approved build](../platform-fundamentals/baseline-build.md#auto-approved-builds) contains the fix and shows it still flakes.

**The build contains the fix** when the visual test was resolved in a commit and the build ran on that commit or on a later commit that has it in its history. Argos checks the history with the commits your CI sends and with your Git provider. When the visual test was resolved without a commit, every auto-approved build created after the resolution counts. The build it is compared with must contain the fix too, so the build that brings the fix in never regresses the visual test: its baseline may have caught it flaking, and going back to normal there looks like one of its changes.

**The visual test still flakes** when the build captures a change on it, and either:

- **The change is recurring.** Argos already saw it on an auto-approved build: the same diff, recognized by its fingerprint (see [How Argos recognizes the same change](flaky-test-detection.md#how-argos-recognizes-the-same-change)). A change seen for the first time is what an intentional UI change looks like once it is merged, so on its own it doesn't count. A glitch that comes and goes does: the diff it leaves when it appears and the one it leaves when it goes away share a fingerprint.
- **The visual test changes as often as before.** Some visual tests come out different every time, so no diff ever repeats. Since the fix, the visual test changed in at least 3 auto-approved builds, and in as large a share of them as in the 30 days before you resolved it, or more. Argos counts from the day after the fix reached your auto-approved branch. A visual test that changed fewer than 3 times in those 30 days is only checked for recurring changes.

Only auto-approved builds count, as for the [flakiness metrics](flaky-test-detection.md): a change on a pull request is usually the point of the pull request. [Ignored changes](ignored-changes.md) count too, because an ignored change that comes back means the visual test still flakes.

When Argos can't tell whether a build contains the fix, for example because your Git provider doesn't know the commit, the build does not regress the visual test.

{% hint style="info" %}
Resolving a visual test doesn't change how its changes are reviewed. To stop a change from asking for review, [ignore it](flaky-test-detection.md#ignore-changes).
{% endhint %}

### Resolve a visual test from its page

1. Open the [visual test page](test-page.md).
2. Select **Resolve**.

**Resolve** watches every auto-approved build from now on. If the fix hasn't reached your auto-approved branch yet, the builds still running without it would mark the visual test as regressed too early. Resolve it in the commit carrying the fix instead:

1. Open the menu next to **Resolve** and select **Resolve in a commit…**.
2. Paste the full commit SHA, usually the merge commit of the pull request that fixed the visual test.
3. Select **Resolve**.

The header shows a **Resolved** badge, and the **Activity** feed records who resolved the visual test and in which commit. Select **Unresolve** to stop watching it.

Resolving a visual test requires the **review** permission on the project. See [Team members & roles](../account-and-access/team-members-and-roles.md).

### Resolve a visual test from a pull request

Write a keyword followed by the visual test's ID in the description of the pull request that fixes it:

```
The price column animated on load. Wait for the animation to end.

Fixes WEB-XF23D
```

When the pull request is merged, Argos resolves the visual test in the merge commit, so only builds that contain the fix can regress it. Nothing happens while the pull request is open, or if it is closed without being merged.

- **Keywords:** `fix`, `fixes`, `fixed`, `close`, `closes`, `closed`, `resolve`, `resolves`, `resolved`, in any case, optionally followed by a colon: `Fixes: WEB-XF23D`.
- **Several visual tests:** repeat the keyword, or list the IDs after it: `Fixes WEB-XF23D, WEB-K8P2`.
- **The ID** is the last part of the visual test page URL, also shown in its breadcrumb. It starts with the project name in capitals.
- **Which visual tests:** only the ones of the projects linked to the pull request's repository. A description can't resolve a visual test of another project.
- **Credit:** the activity feed shows the pull request. When the author's GitHub account is connected to Argos, the resolution is theirs and they follow the visual test.

This works with pull requests on [GitHub](../integrations/github-integration.md). GitLab merge requests are not supported yet.

{% hint style="success" %}
Asking an agent to fix the visual test? Tell it to write `Fixes <test ID>` in its pull request description, so the visual test resolves itself when you merge. See [Fix flaky tests with AI agents](fix-flaky-tests-with-ai-agents.md).
{% endhint %}

### Resolve a visual test from the CLI, the API, or an agent

In CLI commands, API paths and MCP tool names, a visual test is a `test`:

```bash
argos test resolve <testId> --commit <sha> --project owner/project
argos test unresolve <testId> --project owner/project
```

Both need a [personal API key](../../sdks-reference/argos-command-line-interface-cli.md#project-api-keys-and-personal-api-keys) with review permission. Leave out `--commit` to resolve the visual test from now on. See [Resolving a flaky test](../../sdks-reference/argos-command-line-interface-cli.md#resolving-a-flaky-test) in the CLI reference.

The same operations are `resolveTest` and `unresolveTest` in the [REST API](https://argos-ci.com/docs/api-reference) and on the [MCP server](../../agents/mcp-server.md). `getTest` returns a visual test's `resolution`.

### Get notified when a visual test regresses

When a visual test regresses, Argos emails the users following it. Resolving a visual test follows it for you, like commenting does, and so does resolving it from a pull request you authored. Use the bell in the visual test's **Activity** header to follow or unfollow it. Only members of the project are notified.

To stop these emails for every visual test, turn off **Visual tests** in your personal settings, under **Notifications**.

To hear about regressions somewhere else, subscribe a [webhook](../integrations/webhooks.md) to the `test.regressed` event: post to a chat, open an issue, or hand the visual test back to an agent. The event carries the visual test, its resolution, the build that caught it and, when that is what regressed it, how often the visual test changed since the fix and before. An agent connected to the [MCP server](../../agents/mcp-server.md) can poll the same event, and the [events feed](../integrations/webhooks.md#read-events-from-the-api) of the REST API returns it.

### Find the fixes that didn't hold

The [Visual tests dashboard](tests-dashboard.md) shows a **Resolved** or **Regressed** badge next to each resolved visual test. From the CLI:

```bash
argos test list --resolution regressed --project owner/project --json
```

A regressed visual test stays regressed until you act on it. Open its page: the **Activity** feed links to the build that caught it flaking, with how often the visual test changed since the fix and before when that is what regressed it, and the changes list shows what moved. Once it is fixed again, select **Resolve again**, or merge a new pull request that says `Fixes <test ID>`. To stop tracking it instead, select **Unresolve** in the menu next to the button.

### FAQ

<details>

<summary>Why didn't my visual test regress when it changed?</summary>

Check the conditions in [How Argos detects a regression](#how-argos-detects-a-regression): the build must be an auto-approved build and contain the commit the visual test was resolved in. Then the change must be one Argos already saw, or the visual test must keep changing as often as before the fix, in at least 3 builds. A single change that appears for the first time is not enough.

</details>

<details>

<summary>Can I resolve a visual test that isn't flaky?</summary>

Yes. Any visual test can be resolved, and Argos watches it the same way.

</details>

<details>

<summary>What does resolving again do?</summary>

It replaces the previous resolution and clears the regression. Argos starts watching again from the new commit, or from now on.

</details>
