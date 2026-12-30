---
description: >-
  Track your team's screenshot usage, understand what happens at your plan
  limit, and set spend thresholds to get notified or pause builds.
---

# Usage & spend management

Argos bills on screenshot usage, so keeping an eye on it is how you keep costs under control. This page covers where to find your usage, what happens when you reach your plan's limit, and how to cap spending with spend management.

### How usage is counted

Argos counts every screenshot registered in a build during the billing period. A few rules worth knowing:

- **Usage is counted per account.** The screenshots of every project on your personal account or team add up against one allowance, whether the projects are public or private.
- **Unchanged screenshots count.** Every screenshot in a build counts toward your quota, whether or not it differs from the baseline — comparing is the work Argos does on each one. Running the same commit again creates a new build, which counts again, even when the files are identical.
- **Failed builds count.** Screenshots count once their upload completes, including builds whose test suite failed or that errored during comparison. A build that never finishes uploading isn't billed, but the screenshots it uploaded count toward your plan's limit and your spend amount until the billing period ends.
- **Omitted screenshots don't count.** In a [subset build](../how-to-guides/ci-pipelines/subset-builds.md), only the screenshots you upload are counted, not the baseline screenshots you leave out.

See [What counts as a screenshot](pricing-plans.md#what-counts-as-a-screenshot) for ARIA snapshots, media uploads and the Storybook rate.

### Upload fewer screenshots

- **Skip pull requests that can't change the interface.** Don't run the suite on them, or create a [skipped build](../how-to-guides/ci-pipelines/skipping-a-build.md) if the Argos check is required. Always run the full suite on your main branch, which keeps the baselines current.
- **Upload only the affected tests** of a pull request, with a [subset build](../how-to-guides/ci-pipelines/subset-builds.md).
- **Cancel outdated runs.** Argos can't cancel a build, but a run canceled before its upload ends isn't billed. On GitHub Actions, add this at the top level of the workflow to cancel a pull request's previous run when you push again:

  ```yaml
  concurrency:
    group: visual-tests-${{ github.event.pull_request.number || github.run_id }}
    cancel-in-progress: true
  ```

  Outside a pull request, each run has its own group, so the builds of your main branch always finish. On GitLab CI, use [`interruptible`](https://docs.gitlab.com/ci/yaml/#interruptible).

### Monitor your usage

To see your usage details:

1. From the dashboard, select your team or personal account from the scope selector.
2. Select the **Settings** tab and go to the **Billing** section.

The plan card shows the screenshots counted in the current period against your plan's included screenshots, for all your projects together. When the total mixes several kinds of usage, it is broken down into Storybook screenshots, classic screenshots and media uploads. Select **Show usage detail** to see the usage of each project.

### What happens at your plan's limit

When you approach your plan's included screenshots, Argos alerts you. What happens when you exceed them depends on your plan:

- **Hobby plan**: Uploads are paused until the next billing period. To keep uploading, upgrade to the [Pro plan](pricing-plans.md) — you can transfer your project to a newly created team.
- **Pro plan (Stripe, usage-based)**: Extra screenshots are billed at the [per-screenshot rate](pricing-plans.md). Uploads continue uninterrupted — use [spend management](#manage-your-spend) to cap the extra cost.
- **Pro trial**: The paid plan starts right away if the team has a payment method. Otherwise, uploads are rejected until it subscribes. See [When the trial ends](how-to-subscribe.md#when-the-trial-ends).
- **Pro plan (GitHub Marketplace, fixed size)**: Uploads are paused until the next billing period. To keep uploading, [upgrade your plan](https://github.com/marketplace/argos-ci) to a larger size (S, M, L, XL).

### Manage your spend

{% hint style="info" %}
Spend management is available on Pro and Enterprise plans with usage-based pricing.
{% endhint %}

Spend management lets you act automatically when your team reaches a spend amount you set:

- **Get notified** when you reach thresholds of your spend amount.
- **Pause builds** on all your projects when the amount is reached.

The spend amount covers additional screenshots beyond your plan's included usage, across all projects on your team. It does not include separate **add-ons**, which Argos charges per billing period. The amount is set per billing cycle, and Argos checks your usage against it at every build.

{% hint style="warning" %}
Setting a spend amount does not stop usage by itself. To stop builds at the amount, keep the [Pause builds](#pause-builds-at-the-spend-amount) option enabled.
{% endhint %}

#### Set a spend amount

To configure spend management, you need the **Owner** or [**Billing**](../account-and-access/team-members-and-roles.md#billing-role) role on your team.

{% stepper %}
{% step %}

### Open your team's billing settings

From the dashboard, select your team from the scope selector, then open the **Settings** tab and go to the **Billing** section.
{% endstep %}

{% step %}

### Enable Spend Management

Scroll to **Spend Management** and enable the switch.

![The Spend Management section enabled in Billing settings](<../../.gitbook/assets/spend management section 9076213ed403afcd2136d0f06cc85c8b.jpg>)
{% endstep %}

{% step %}

### Set your spend amount

Enter the amount at which you want to be notified or take action. Setting the amount halfway through a billing cycle takes your current spend into account — if you set it below what you have already spent, the configured actions (including pausing projects) trigger immediately.
{% endstep %}
{% endstepper %}

#### Threshold notifications

Once a spend amount is set, Argos emails all team owners and billing members when spending reaches **50%**, **75%**, and **100%** of the amount. The thresholds are not customizable.

#### Pause builds at the spend amount

When spend management is enabled, the **Pause builds** option is on by default: once your team reaches the spend amount, Argos pauses builds for all projects on the team. To confirm the option, enter the team slug and select **Continue**.

When builds are paused, creating a new build fails with an error explaining that the spend amount was reached. **Your CI builds will fail until you increase the spend amount or disable the Pause builds option.**
