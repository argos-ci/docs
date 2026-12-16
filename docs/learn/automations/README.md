---
description: "Rules that react to builds, reviews, visual test regressions or a schedule: post in Slack, Microsoft Teams or Discord, call a webhook, request a review or send an email."
---

# Automations

An automation is a rule on a project: a trigger, then the steps it runs. When a build completes, gets reviewed, or a visual test regresses, or at a time you set, Argos runs the steps for you: it posts in a channel, calls a webhook, asks for a review or sends an email. Nobody has to watch Argos to know a build needs review.

![The automation editor: a rule drawn on the canvas, from its trigger down to its steps, with the panel of the selected trigger on the right](../../.gitbook/assets/automation-editor.png)

### How a rule works

You build a rule on a canvas, top to bottom:

* The **trigger** starts it: one or more events (**Build Completed**, **Build Reviewed**, **Visual Test Regressed**) with optional conditions, or a **Schedule**. See [Triggers and conditions](triggers-and-conditions.md).
* **Steps** run below it, in order: actions, **Paths** that split the rule by conditions, a **Delay**, or a **Wait for review**. See [Steps](steps.md).

Select a node on the canvas to edit it in the panel on the right.

Each time the trigger matches, Argos records a run: the steps it went through and what each action did. See [Testing and runs](testing-and-runs.md).

### Who can use automations

Automations run on team projects, on the [Pro and Enterprise plans](../billing-and-subscription/pricing-plans.md). Only [project administrators](../account-and-access/team-members-and-roles.md#project-administrator) see the **Automations** tab, and create, test, pause or delete rules.

Some destinations need a team owner first: connecting [Slack](../integrations/slack-integration.md), adding [Microsoft Teams](../integrations/microsoft-teams-integration.md) or [Discord](../integrations/discord-integration.md) channels, and adding [webhooks](../integrations/webhooks.md).

### Create an automation

{% stepper %}
{% step %}

#### Open the Automations tab

Open your project in Argos and select the **Automations** tab.
{% endstep %}

{% step %}

#### Start from a recipe or from scratch

Select **New automation**, then pick a [recipe](#start-from-a-recipe) or build the rule from the empty canvas. On a project without automations, the tab shows the recipes and **Start from scratch**.
{% endstep %}

{% step %}

#### Name it

Give the rule a name that says what it does, such as "Notify #design about release changes". It takes 3 to 100 characters.
{% endstep %}

{% step %}

#### Set the trigger

Select the **Trigger** node. Under **Runs**, choose **When an event happens** and tick the events, or **On a schedule**. Narrow an event trigger with conditions under **Only when**.
{% endstep %}

{% step %}

#### Add steps

Select **+** on a line of the canvas and choose a step. Select the new node to fill in its panel: the channel to post in, the people to ask or email.
{% endstep %}

{% step %}

#### Send a test

In the panel of a Slack, Microsoft Teams, Discord or email step, select its test button, such as **Send test to #design** or **Send test email**, to check what it sends. See [Send a test](testing-and-runs.md#send-a-test).
{% endstep %}

{% step %}

#### Save

Select **Create rule**. The rule is active right away. If a step is incomplete, Argos selects it and asks you to complete the highlighted steps.
{% endstep %}
{% endstepper %}

### Start from a recipe

A recipe sets the trigger and the steps of a common rule. You fill in what only you know, such as the channel or the recipients.

![The four recipes: Post in Slack when a build needs review, Remind reviewers after a day, Weekly activity summary by email, and Alert when a visual test regresses](../../.gitbook/assets/automation-recipes.png)

| Recipe | What it sets up |
| --- | --- |
| **Post in Slack when a build needs review** | **Build Completed**, only when the build conclusion is **Changes detected**, then **Post in Slack**. |
| **Remind reviewers after a day** | **Build Completed** with **Changes detected**, then a **Wait for review** of 1 day. When it times out, **Post in Slack**. |
| **Weekly activity summary by email** | A **Schedule** every Monday at 9:00 AM in your time zone, then **Send an email** with the week's activity. |
| **Alert when a visual test regresses** | **Visual Test Regressed**, then **Post in Slack**. |

### Manage automations

The **Automations** tab lists the project's rules with their status (**Active** or **Paused**), their trigger, where their actions go, and when they last ran. Select the icon next to the last run to see how each of its actions went.

Open a rule's menu (**⋮**) to **Edit**, **Pause**, **Resume** or **Delete** it. On a rule's page, the header holds the same pause and resume button, and **Delete** sits at the bottom of the editor.

* **Pause** stops the rule and cancels its runs waiting at a **Delay** or a **Wait for review**. The rule keeps its definition and its runs.
* **Resume** runs it again from the next event, or the next scheduled time. Events that happened while it was paused don't run it.
* **Delete** removes the rule and cancels its waiting runs. You can't undo it. To stop a rule for a while, pause it instead.

Saving changes to a paused rule keeps it paused. For runs waiting at a **Delay** or a **Wait for review** when you edit, pause or delete a rule, see [When a waiting run stops](steps.md#when-a-waiting-run-stops).

### Limits

| Limit | Value |
| --- | --- |
| Active automations per project | 100. Pause or delete one to add another. |
| Steps per rule | 50 |
| Conditions per trigger or path | 20 |
| Paths per **Paths** step | 10, plus **Otherwise** |
| Nesting of **Paths** and **Wait for review** | 5 levels |
| **Delay** and **Wait for review** timeout | 1 minute to 30 days |
| Reviewers per **Request a review** | 20 |
| Recipients per **Send an email** | 50 members and 10 other addresses |
| Email note | 1,000 characters |
| New outside addresses per project | 20 a day |

### In this section

<table data-view="cards"><thead><tr><th></th><th></th><th data-hidden data-card-target data-type="content-ref"></th></tr></thead><tbody><tr><td><strong>Triggers and conditions</strong></td><td>The events that start a rule, and the conditions that narrow it.</td><td><a href="triggers-and-conditions.md">triggers-and-conditions.md</a></td></tr><tr><td><strong>Steps</strong></td><td>Actions, Paths, Delay and Wait for review, and which trigger runs each.</td><td><a href="steps.md">steps.md</a></td></tr><tr><td><strong>Scheduled summaries</strong></td><td>Send the project's activity every day, weekday or week.</td><td><a href="scheduled-summaries.md">scheduled-summaries.md</a></td></tr><tr><td><strong>Automation emails</strong></td><td>Email project members, and people outside the team once they confirm.</td><td><a href="automation-emails.md">automation-emails.md</a></td></tr><tr><td><strong>Testing and runs</strong></td><td>Send a test before saving, then follow each run and why an action failed.</td><td><a href="testing-and-runs.md">testing-and-runs.md</a></td></tr><tr><td><strong>Build automations with AI agents</strong></td><td>Let an agent create, test and maintain rules through MCP, the CLI or the REST API.</td><td><a href="build-automations-with-ai-agents.md">build-automations-with-ai-agents.md</a></td></tr></tbody></table>

### FAQ

<details>

<summary>Why didn't my automation run?</summary>

Open the rule and look at **Recent runs**. Argos records a run each time the trigger matches, so a missing run means the trigger didn't match:

* Check that the rule is **Active**.
* Check the events: a build finishing raises **Build Completed**, a review raises **Build Reviewed**.
* Check the conditions under **Only when**. With **All conditions**, one condition that doesn't match stops the rule.

When the run is there but an action failed, its reason says what to fix. See [Runs](testing-and-runs.md#runs).

</details>

<details>

<summary>What's the difference between automations and webhooks?</summary>

A [webhook](../integrations/webhooks.md) receives every event it subscribes to, from every project it covers, for your code to act on. An automation reacts to the events of one project, filters them with conditions, and runs steps: it can post in a channel, ask for a review, email people, or call one of your webhooks with the event. See [Call a webhook](steps.md#call-a-webhook).

</details>

<details>

<summary>Do automations apply to every project of my team?</summary>

No. Automations belong to a project, so a rule you create on one project doesn't run on the others.

</details>
