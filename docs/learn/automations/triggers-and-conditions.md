---
description: "What starts an automation: Build Completed, Build Reviewed, Visual Test Regressed or a Schedule, and the conditions that narrow it to the builds you care about."
---

# Triggers and conditions

The trigger is the first node of a rule. Select it to choose when the rule runs. Under **Runs**:

* **When an event happens**: the rule runs when one of the events you tick happens, and its conditions match.
* **On a schedule**: the rule runs every day, weekday or week, with a summary of the project's activity. See [Scheduled summaries](scheduled-summaries.md).

![The trigger panel: Build Completed and Build Reviewed ticked, and three conditions under Only when, matched with Any condition](../../.gitbook/assets/automation-trigger-conditions.png)

### Events

| Event | Happens when |
| --- | --- |
| **Build Completed** | A build finishes comparing its screenshots. |
| **Build Reviewed** | A build receives a review: an approval, a rejection or a comment. This includes the approvals Argos makes itself. |
| **Visual Test Regressed** | A [resolved visual test](../reliability-and-flakiness/resolve-flaky-tests.md) changes again in an auto-approved build that contains its fix. See [How Argos detects a regression](../reliability-and-flakiness/resolve-flaky-tests.md#how-argos-detects-a-regression). |

Tick several events to run the rule on any of them. On **Visual Test Regressed**, the build is the auto-approved build that caught the visual test changing again.

Some steps and conditions only make sense on some events, such as **Wait for review**, which needs **Build Completed** alone. When the events you tick don't fit a step, the trigger panel lists the steps that won't run, and the canvas marks them. See [Which steps run on which trigger](steps.md#which-steps-run-on-which-trigger).

### Only when

Conditions narrow the trigger to the builds you care about. Without conditions, the rule runs on every event you ticked: the trigger node reads **Every build**, or **Every regression** for **Visual Test Regressed**.

Select **Add condition…** to add one. With two conditions or more, choose how they combine:

* **All conditions**: every condition must match.
* **Any condition**: one matching condition is enough.

Most conditions compare one value with **is** or **is not**. **Paths** take the same conditions, tested on the same event. See [Paths](steps.md#paths).

| Condition | What it tests | Operators | Events |
| --- | --- | --- | --- |
| **Build conclusion** | **No changes** or **Changes detected**. | is, is not | All |
| **Build type** | **Auto-approved**, **Check**, **Orphan** or **Skipped**. See [build types](../platform-fundamentals/README.md#build-types). | is, is not | All |
| **Build mode** | **CI** or **Monitoring**. See [build modes](../platform-fundamentals/build-modes.md). | is | All |
| **Build name** | One of the names the project's builds use, for a project that [splits its builds](../how-to-guides/ci-pipelines/monorepos-setup.md). | is, is not | All |
| **Build branch** | The build's branch, by name or by a glob pattern such as `release/*`. | is, is not, matches, does not match | All |
| **Screenshot count** | How many screenshots of a kind the build has. See [Screenshot count](#screenshot-count). | more than, fewer than | All |
| **Merge queue** | Whether the build ran in a [merge queue](../integrations/github-integration.md#merge-queue-support). | is in, is not in | All |
| **Review state** | **Approved**, **Rejected** or **Commented**. | is, is not | **Build Reviewed** only |
| **Reviewed by** | **A person**, **A coding agent** reviewing on someone's behalf, or **Argos (auto-approval)**. | is, is not | **Build Reviewed** only |
| **Visual test name** | The name of the visual test that regressed, by a glob pattern such as `checkout/*`. | matches, doesn't match | **Visual Test Regressed** only |

"All" means **Build Completed**, **Build Reviewed** and **Visual Test Regressed**. No condition runs on a **Schedule**, which has no build to test. A condition for one event alone needs that event as the trigger's only event, so **Add condition…** lists it only then. Tick another event afterwards, and the trigger node says what's wrong, such as **Needs Build Reviewed only**.

**Build name** appears in the menu once the project has builds, and lists the names they used.

#### Glob patterns

**Build branch** with **matches** or **does not match**, and **Visual test name**, take a glob pattern:

* `*` matches any characters except `/`: `release/*` matches `release/2.4`, not `release/2.4/hotfix`.
* `**` matches across `/`: `release/**` matches both.
* `{a,b}` matches either: `{main,develop}`.

#### Screenshot count

**Screenshot count** compares how many screenshots of a kind the build has with a number. Pick the kind first:

* **Changed screenshots**, **Added screenshots**, **Removed screenshots** and **Ignored screenshots**, as the build page groups them. See [Snapshot statuses](../review-workflow/review-a-build.md#snapshot-statuses).
* **Framework test failures**: the screenshots your test framework took when a test failed.
* **Flaky changes**: the changed screenshots Argos marks as flaky on the build page. A change is flaky when Argos saw it more than once in the last 7 days, or when its visual test's flakiness over those days is 0.35 or more. See [Flaky test detection](../reliability-and-flakiness/flaky-test-detection.md).
* **Changes that aren't flaky**: the other changed screenshots. **Flaky changes** and **Changes that aren't flaky** add up to **Changed screenshots**.

For example, **Changes that aren't flaky** **more than** `0` runs the rule only when a build has a change worth a look.

### Examples

<details>

<summary>Builds that need a human</summary>

**Build Completed**, **All conditions**: **Build conclusion** is **Changes detected**, and **Build type** is **Check**.

This skips builds without changes and [auto-approved builds](../platform-fundamentals/baseline-build.md#auto-approved-builds), so the rule only runs on builds someone has to review.

</details>

<details>

<summary>Release branches only</summary>

**Build Completed**: **Build branch** matches `release/*`.

</details>

<details>

<summary>Rejections by a person</summary>

**Build Reviewed**, **All conditions**: **Review state** is **Rejected**, and **Reviewed by** is **A person**.

</details>

<details>

<summary>Large changes</summary>

**Build Completed**: **Screenshot count**, **Changed screenshots** more than `20`.

</details>

<details>

<summary>A regression in the checkout visual tests</summary>

**Visual Test Regressed**: **Visual test name** matches `checkout/**`.

</details>
