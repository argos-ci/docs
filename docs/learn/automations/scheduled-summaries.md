---
description: "Run an automation every day, weekday or week to post or email a summary of the project's activity: builds, approvals, rejections and test regressions."
---

# Scheduled summaries

A **Schedule** trigger runs a rule at a time you set, with a summary of the project's activity since its previous run: how many builds ran, how many were approved or rejected, and how many tests regressed. Use it for a weekly digest by email, or a daily recap in a channel.

### Set up a schedule

{% stepper %}
{% step %}

#### Switch the trigger to a schedule

Select the **Trigger** node, and under **Runs**, choose **On a schedule**. Argos removes the trigger's conditions: a schedule has no build to test.
{% endstep %}

{% step %}

#### Choose when it runs

* **Repeats**: **Every day**, **Every weekday** (Monday to Friday), or **Every week**, on the day you pick in **On**.
* **At**: a time on the hour or half hour.
* **Time zone**: yours by default.

The panel shows when the rule runs next.
{% endstep %}

{% step %}

#### Add the steps

Add the actions that send the summary: **Post in Slack**, **Post in Microsoft Teams**, **Post in Discord**, **Call a webhook** or **Send an email**.
{% endstep %}
{% endstepper %}

![The trigger panel set to run On a schedule: every week, on Monday, at 9:00 AM, in the Europe/Paris time zone](../../.gitbook/assets/automation-schedule-trigger.png)

The **Weekly activity summary by email** recipe sets up a rule that runs every Monday at 9:00 AM and emails the summary. See [Start from a recipe](README.md#start-from-a-recipe).

### What the summary contains

The summary covers the period since the schedule's previous time: the past week for a weekly schedule, the past day for a daily one. On Monday, a weekday schedule covers the time since Friday's run.

| Count | What it counts |
| --- | --- |
| **Builds** | The builds created in the period. |
| **Approved** | The builds approved in the period. The approvals Argos makes itself don't count. |
| **Rejected** | The builds rejected in the period. |
| **Tests regressed** | The tests that [regressed](../reliability-and-flakiness/resolve-flaky-tests.md#how-argos-detects-a-regression) in the period. |

A Slack, Microsoft Teams or Discord message shows the counts under an **Activity summary** title, with the project and the start of the period, in the schedule's time zone. An email shows the same, with your note above. See [Automation emails](automation-emails.md).

### When nothing happened

When every count is 0, the run sends nothing: none of its actions run, and the run shows as **Skipped** in the rule's [runs](testing-and-runs.md#runs).

### Steps on a schedule

A schedule has no build, so some steps don't run on it:

* **Post in Slack**, **Post in Microsoft Teams**, **Post in Discord**, **Call a webhook**, **Send an email** and **Delay** run on a schedule.
* **Paths**, **Wait for review** and **Request a review** don't. The add-step menu disables them.

### Webhook event

**Call a webhook** on a schedule sends an `activity.summarized` event. Its `data` holds the `project`, the `automationRule` that ran (`id` and `name`), and the `summary`:

| Field | Description |
| --- | --- |
| `from` | The start of the period: the schedule's previous time. |
| `to` | The end of the period: when the schedule ran. |
| `builds` | Builds created in the period. |
| `approvedBuilds` | Builds approved in the period, the approvals Argos made itself left out. |
| `rejectedBuilds` | Builds rejected in the period. |
| `regressedTests` | Tests that regressed in the period. |

A webhook can also subscribe to `activity.summarized` in its settings: it then receives the summaries of every scheduled automation of the projects it covers. See [Webhooks](../integrations/webhooks.md).

### Test a scheduled rule

**Send test** on a schedule sends a summary of the project's last 7 days, marked as a test. See [Send a test](testing-and-runs.md#send-a-test).
