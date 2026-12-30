---
description: >-
  Argos compares screenshots to a chosen baseline build, determined by analyzing
  the commit history of your Git project.
---

# Baseline build

A **baseline build** is the reference point Argos compares a new build against to detect visual changes. For every new build, Argos looks through the candidate builds in your project and picks the most relevant one.

{% hint style="info" %}
This page covers CI mode, where the baseline comes from your Git history. In [Monitoring mode](build-modes.md#monitoring-mode), Argos ignores Git history and compares against the latest approved build instead.
{% endhint %}

### How Argos selects the baseline

Argos selects the baseline by finding the closest build in your Git history that satisfies two sets of criteria.

**Criteria on the candidate build itself:**

* **It is complete.** Argos has finished processing it.
* **Its tests passed.** None of the tests that produced the screenshots failed. Argos learns this from the test results that the [Playwright reporter](../../sdks-reference/playwright.md#retries-and-baseline-eligibility) and the Cypress [`registerArgosTask`](../../sdks-reference/cypress.md#registerargostaskon-config-options) send with the screenshots. A build uploaded without test results, with the CLI or the Vitest and Storybook SDKs for example, counts as passed.
* **It is not a** [**subset**](../how-to-guides/ci-pipelines/subset-builds.md)**.** It uploaded the full set of snapshots.
* **It has no active rejection.** A build whose changes were rejected (and the rejection not [dismissed](../review-workflow/review-a-build.md)) can never serve as a baseline, whatever its type.

**Criteria relative to the new build:**

* **Same build name and mode.** Only builds with the same [build name](../how-to-guides/ci-pipelines/monorepos-setup.md) and [build mode](build-modes.md) are considered.
* **Commit ancestry.** The candidate's commit must be the **merge base** or one of its ancestors. The merge base is the closest common commit between your branch and the baseline branch: the code your branch started from. On GitHub Actions `pull_request` events, Argos takes the tip of the base branch as the merge base, because GitHub tests your branch merged into it.

#### When the baseline must be approved

The baseline must be **approved**: an [auto-approved build](#auto-approved-builds), an [orphan](#orphan-builds), or a check build with an approved review or a merged pull request. Argos waives this in two cases:

* **The baseline branch is an [auto-approved branch](#auto-approved-branches)** and the new build isn't tied to a pull request, since merging into that branch counts as approving it.
* **The new build's pull request is [stacked](../review-workflow/stacked-pull-requests.md) on another one**: its baseline branch is the head branch of another open pull request. The build of the pull request below is used even before it's approved, since that pull request is still in review.

Among the builds that meet the criteria on the candidate build itself and share the new build's name and mode, Argos looks in this order and stops at the first match:

1. **A build on the merge-base commit**, or on the commit set with [`ARGOS_REFERENCE_COMMIT`](#choose-a-custom-baseline-via-sdk). A build on the reference commit doesn't need to be approved.
2. **The closest build on an ancestor of the merge base.** Argos walks back through the history and skips builds that don't meet the approval rule above. It searches **5,000 commits**, the merge base included. A build further back is never found, and the new build becomes an [orphan](#orphan-builds).
3. **An approved build on the new build's own commit and branch**, as a last resort. This covers running Argos twice without committing, for example while setting it up.

{% hint style="info" %}
When you push directly to a baseline branch that isn't auto-approved, as in a trunk-based workflow where each push is reviewed in Argos, the merge base is the pushed commit itself. Argos then compares the push with the closest approved build in its history, not with the previous push. Approve a build to make it the baseline for the next pushes; until you do, they keep comparing with the last approved one.
{% endhint %}

#### Squash and rebase merges

A squash or rebase merge creates a new commit, so the pull request's own builds aren't in the history of your base branch. Run your suite on the base branch, or in the [merge queue](../integrations/github-integration.md#merge-queue-support).

#### Changes already merged show up in your pull request

Argos used an older build, because the commit it should compare with on the base branch has no eligible build yet: its CI is still running, failed or was skipped. Get a complete build that passes on the base branch, then run the pull request again.

### Check whether a build can be a baseline

Every completed build shows whether it's **eligible to become a baseline** for future builds. Hover its status on the build page, or its baseline-eligibility chip in the [Builds list](../review-workflow/builds-list.md):

* **Eligible as baseline** — "This build is eligible to be used as a baseline by future builds."
* **Not eligible as baseline** — "This build is not eligible to be used as a baseline by future builds."

![The status of a build hovered, saying the build is not eligible as a baseline and why](../../.gitbook/assets/baseline-eligibility-chip.png)

When a build isn't eligible, both list the criteria it failed to meet. So does the **Baseline eligibility** row in the [details of the build](../review-workflow/review-a-build.md#find-the-details-of-a-build).

![The Baseline eligibility row in the details of a build, listing the unmet criteria](../../.gitbook/assets/baseline-eligibility-info-panel.png)

{% hint style="info" %}
Eligibility appears once a build is complete, and it reflects the build on its own. The comparison-dependent criteria — matching build name, mode, and commit ancestry — depend on the build being compared, so Argos evaluates them when a new build looks for its baseline.

Eligibility also requires approval, which Argos [waives](#when-the-baseline-must-be-approved) when the new build's baseline branch is auto-approved, for a [stacked pull request](../review-workflow/stacked-pull-requests.md), and for a build named with `ARGOS_REFERENCE_COMMIT`. A build marked not eligible only because it isn't approved can still become a baseline that way.
{% endhint %}

### The baseline branch

The **baseline branch** is the branch Argos uses as the reference when resolving the merge base:

* For pull request builds, the base branch of the pull request is used. For a [stacked pull request](../review-workflow/stacked-pull-requests.md), that's the branch of the pull request below it.
* For push events, Argos uses the default baseline branch configured in your project.

{% hint style="info" %}
By default, the repository's default branch is used as the baseline branch. You can change this in the Argos project settings.
{% endhint %}

### Auto-approved branches

Builds on **auto-approved branches** are approved automatically, so they can serve as baselines without a manual review. The pattern is a glob, such as `main`, `{main,production}` or `release/**`. To match every branch, use `**`: `*` stops at a slash, so it leaves out `feature/login`.

Only builds that aren't tied to a pull request are auto-approved. A pull request build is never auto-approved, even when its branch matches the pattern.

{% hint style="info" %}
By default, Argos auto-approves your default baseline branch. In the Argos project settings, you can auto-approve the branches matching a pattern instead, or [turn auto-approval off](#turn-off-auto-approval).
{% endhint %}

#### Turn off auto-approval

To review every build, including the ones on your baseline branch, select **Don't auto-approve any branch** in the project settings. No build is auto-approved from then on, which changes two things:

* **A build on the baseline branch becomes a baseline only once it's approved.** Pull request builds and pushes compare against the closest [approved build](#when-the-baseline-must-be-approved) in their history, so approve the builds on your baseline branch to move the baseline forward.
* **Flaky test detection stops collecting data.** [Flaky test detection](../reliability-and-flakiness/flaky-test-detection.md) only learns from auto-approved builds, so test metrics and auto-ignore see no new changes.

The pattern is kept while auto-approval is off, so selecting **Auto-approve branches matching a pattern** again restores it.

### Configure branches in project settings

In the project settings, under **Baseline builds**, you can configure the default baseline branch and which branches are auto-approved.

![The Default base branch and Auto-approved branches settings](../../.gitbook/assets/project-baseline-builds-settings.png)

### Choose a custom baseline via SDK

To compare against a specific branch or commit instead of the automatically selected baseline, set one of these environment variables in your CI:

* `ARGOS_REFERENCE_BRANCH`: The branch to use as the baseline.
* `ARGOS_REFERENCE_COMMIT`: The commit hash to select a specific baseline build.

`ARGOS_REFERENCE_COMMIT` selects the build on that exact commit, even when newer builds exist and even if nobody approved it: naming the commit counts as choosing that build. It must still meet the [criteria on the candidate build itself](#how-argos-selects-the-baseline): complete, tests passed, not a subset, and no active rejection. When the commit has no such build, Argos falls back to the closest build among its ancestors, and those follow the usual [approval rule](#when-the-baseline-must-be-approved). This fallback searches a shorter history than the merge base search: **300 commits**, the reference commit included.

If `ARGOS_REFERENCE_COMMIT` is the build's own commit, Argos skips builds on that commit at first and searches its ancestors instead. Only when none of them qualifies does it fall back to an approved build on the same commit and branch (the last step of the [search order](#when-the-baseline-must-be-approved)).

### Auto-approved builds

An **auto-approved build** is a CI build that runs on an [auto-approved branch](#auto-approved-branches) and isn't tied to a pull request. It's also called a **reference build**, the name of its type inside Argos. It has nothing to do with `ARGOS_REFERENCE_COMMIT` and `ARGOS_REFERENCE_BRANCH`, which [choose the baseline](#choose-a-custom-baseline-via-sdk) of a build.

Argos approves it as soon as it's complete:

* **Its commit status passes**, even when it has changes: "…, automatically approved".
* **Nobody reviews it.** The **Submit review** button is disabled with "Build is auto-approved".
* **It can serve as a baseline right away**, for the builds whose merge base is its commit or one of its descendants.
* **[Flaky test detection](../reliability-and-flakiness/flaky-test-detection.md) learns from it**, since a change on an auto-approved build means a test changed on its own.

To create one, run your tests on an auto-approved branch outside a pull request. In practice, run your pipeline on every push to your default branch: each merged pull request then produces an auto-approved build, and the baseline moves forward with your code.

A build in [Monitoring mode](build-modes.md#monitoring-mode) is never auto-approved. Approve it to make it a baseline.

### Orphan builds

An **orphan build** is a build for which Argos found no baseline to compare against. Its build page says **No baseline yet**.

* **Every screenshot is added**, since there is nothing to compare it with.
* **The build concludes with Changes detected**, so its commit status waits for your decision until someone approves it.
* **In CI mode, it can serve as a baseline without a review.** An orphan counts as approved when Argos looks for a baseline, as long as nobody rejected it. In [Monitoring mode](build-modes.md#before-a-build-is-approved), an orphan becomes a baseline only once it's approved.

#### A project's first build

What the first build becomes depends on where it runs:

* **On an auto-approved branch, outside a pull request**, it's an [auto-approved build](#auto-approved-builds), not an orphan. Its screenshots are all added, its status passes, and it's the baseline of the next builds.
* **In a pull request, or on another branch**, it's an orphan. Pull request builds keep being orphans until a build exists on your baseline branch, so run your pipeline on your default branch first.
* **In Monitoring mode**, it's an orphan, and so are the next builds with the same name until you approve one.

Once a build on your baseline branch is approved (or auto-approved), subsequent builds find their baseline automatically.

A build is also an orphan when its closest eligible build is more than [5,000 commits](#when-the-baseline-must-be-approved) behind its merge base. This can happen to a suite that doesn't run on every commit of the baseline branch, for example one that runs only when its files change (a `paths` filter in GitHub Actions). Unrelated merges then move the baseline branch away from the suite's last build. To keep a baseline within reach, run the suite on the baseline branch regularly, on every push or on a schedule, or name its baseline with [`ARGOS_REFERENCE_COMMIT`](#choose-a-custom-baseline-via-sdk).
