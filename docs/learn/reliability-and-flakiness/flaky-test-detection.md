---
description: See flaky badges, stability scores, and detailed history so you can review changed visual tests in Argos with confidence.
---

# Flaky test detection

Argos flags unstable visual tests so you can decide with confidence. See a flaky badge next to every changed visual test and dive into detailed history and stability scores on a dedicated page.

![Flaky indicator next to a visual test change](<../../.gitbook/assets/flaky indicator 8b0a3212a9d038be252e87cea60354d8.png>)

_Example of the flaky indicator in a build review_

### View flaky indicators in your build review

1. Open any build in Argos.
2. Spot the flaky badge beside each changed visual test.
3. Hover over the badge to see details about the visual test's stability.

### Explore the visual test page

Select the flaky badge to open the [visual test page](test-page.md), which gathers everything Argos knows about that one visual test: its flakiness score, how its metrics moved over time, every change it produced, the discussion your team had about it, and a prompt to hand to an AI agent.

### See all flaky visual tests at a glance

The visual test page focuses on a single visual test. For a project-wide view that ranks every visual test by flakiness score, open the [Visual tests dashboard](tests-dashboard.md).

### Ignore changes

When reviewing a build in Argos, you may encounter changes that are not relevant or are caused by flakiness. You can **ignore a specific change** directly from the UI.

From the build page or the visual test page, select the **Ignore** button next to the change you want to ignore.

Once ignored, Argos will no longer notify you if this **exact same change** happens again in future builds. This lets you filter out noise while keeping future regressions detectable.

An ignored change still counts toward the visual test's [flakiness metrics](test-page.md#what-counts-toward-the-metrics): ignoring a change silences it, it doesn't fix the visual test.

#### How Argos recognizes the same change

Each visual change carries a **fingerprint**: a stable signature computed from the shape of its diff. Visually similar diffs on the same visual test produce the same fingerprint, and an ignored change pairs a visual test with a fingerprint — any future diff matching the pair is ignored automatically. The fingerprint absorbs pixel-level noise such as antialiasing but distinguishes genuinely different changes, so ignoring one flaky change never hides a new regression elsewhere in the screenshot. You'll encounter the fingerprint in the [API](https://argos-ci.com/docs/api-reference) and [CLI](../../sdks-reference/argos-command-line-interface-cli.md#silencing-a-flaky-change) as part of a change's identity.

The fingerprint comes from the mask, which depends on the [diff settings](../platform-fundamentals/how-argos-detects-visual-differences.md#diff-settings) the screenshot was compared with. After you change them, some ignored changes stop matching and need to be ignored again.

Every change a project ignores is listed on the [Ignored changes](ignored-changes.md) page, with how often each one still fires — so an ignore that outlived its flake doesn't stay a blind spot.

Ignored screenshots are also reflected in the [pull request comment](../review-workflow/pull-request-comments.md): the **Details** column reports how many screenshots were ignored alongside the other counts (for example, `4 changed, 3 ignored`).

### Configure what Argos ignores

You control the ignore feature per project from **Project Settings → Flaky detection**.

The **Ignore changes** card has a single toggle, **Enable the ignore feature for this project**, which is on by default. When you turn it off:

* New builds ignore nothing — every change is treated as not ignored.
* Auto-ignore is turned off.
* The **Ignore** button is hidden when reviewing builds.

{% hint style="info" %}
Disabling the feature only changes how **new** builds are computed. Previous builds are not affected — changes already ignored stay ignored on those builds.
{% endhint %}

### Automatically ignore recurring flaky changes

When the ignore feature is enabled, Argos can automatically ignore recurring flaky changes across builds, so you don't have to ignore each one by hand.

To configure auto-ignore:

1. Open your project in Argos.
2. Go to **Project Settings → Flaky detection**.
3. In the **Automatically ignore flaky changes** card, enable **Auto-ignore flaky changes**.
4. Set **Minimum occurrences to consider a change flaky (last 7 days)**.
5. Select **Save**.

![Auto-ignore flaky changes in project settings](<../../.gitbook/assets/auto ignore fce4000798bcef00801460c36c56dbad.png>)

A change is considered flaky once it appears at least this many times in auto-approved builds within the last 7 days. The default threshold is **3** occurrences. A project that [turns off auto-approval](../platform-fundamentals/baseline-build.md#turn-off-auto-approval) has no auto-approved builds, so auto-ignore never triggers.

#### Best use cases

* Flaky UI elements that appear/disappear randomly or render inconsistently.
* Non-deterministic image rendering (e.g. base64 previews, antialiasing issues).
