---
description: "The steps an automation runs after its trigger: post in Slack, Microsoft Teams or Discord, call a webhook, request a review, send an email, split into Paths, add a Delay or a Wait for review."
---

# Steps

Steps run below the trigger, top to bottom. A step is an action, such as posting in a channel, or a step that shapes the run: **Paths**, **Delay** and **Wait for review**.

### Add and arrange steps

Select **+** on a line of the canvas to add a step there. The menu lists the actions, then **Split into paths**, **Delay** and **Wait for review**. A step that can't go there is disabled, with the reason below it, such as **Doesn't run on a schedule**.

Select a node to edit it in the panel on the right. Each node also has a menu: select **⋯** on the node, or right-click it.

* On a step: **Add step above**, **Add step below**, **Duplicate**, **Move up**, **Move down**, and **Remove step**. A **Paths** step adds **Add path**.
* On a path of a **Paths** step: **Add step below**, **Add path**, **Move left**, **Move right**, and **Remove path and its steps**.

**Paths** and **Wait for review** end the line they are on: the steps after them go in their paths. So nothing can go below them, and they can't be duplicated. Removing one removes the steps in its paths too.

### Actions

| Action | What it does |
| --- | --- |
| **Post in Slack** | Posts a message in a channel of the team's Slack workspace. |
| **Post in Microsoft Teams** | Posts a card in a Teams channel the team added. |
| **Post in Discord** | Posts an embed in a Discord channel the team added. |
| **Call a webhook** | Sends the event to one of the team's webhooks. |
| **Request a review** | Asks project members to review the build. |
| **Send an email** | Emails project members, and people outside the team who confirmed. |

#### Post in Slack

Needs the [Slack integration](../integrations/slack-integration.md). When Slack isn't connected, the panel shows **Connect Slack**, which takes a team owner. When the app's permissions are out of date, it shows **Reconnect Slack**.

* **Channel**: the name of a channel in your workspace, with or without `#`.
* **Channel ID**: optional. When set, Argos uses it instead of the name.

For a private channel, invite the Argos app to it first: `/invite @Argos`.

#### Post in Microsoft Teams and Post in Discord

Choose a channel the team added in its integration settings. When it has none, the panel shows **Connect Microsoft Teams** or **Connect Discord**. See the [Microsoft Teams](../integrations/microsoft-teams-integration.md) and [Discord](../integrations/discord-integration.md) integrations.

When a channel is removed from the team's settings, the step says so: choose another channel to save the rule.

#### What a notification shows

On a build event, Slack, Microsoft Teams and Discord messages carry the same details: the build status and a link to the build, the project, the screenshot counts, the pull request when there is one, the commit, the branch, and the commit's author. On **Build Reviewed**, the status is the review. On **Visual Test Regressed**, the message names the visual test that regressed and why Argos considers it regressed.

The commit is shown by its short SHA, linked to your repository, followed by its title. On a pull request, it is the pull request's head commit, the one that was pushed, rather than the merge commit GitHub Actions checks out.

Argos records the commit's title and author when the build is created:

* The Argos CLI sends them, read from the Git checkout in your CI.
* Otherwise, when the project has an active automation, Argos reads them from GitHub, with or without content access, or from GitLab.

When neither can tell, the notification shows the commit SHA alone.

On a **Schedule**, the message is an activity summary instead. See [Scheduled summaries](scheduled-summaries.md#what-the-summary-contains).

#### Call a webhook

Choose one of the team's [webhooks](../integrations/webhooks.md) that covers the project. Only team administrators see the team's webhooks, so only they can choose one. When the team has none, select **Add a webhook**.

The webhook receives the event that ran the rule, signed like every webhook request: `build.completed`, `build.reviewed` or `test.regressed`, or `activity.summarized` on a [Schedule](scheduled-summaries.md#webhook-event). It receives it once: a webhook subscribed to that event already got it, and doesn't get it twice. The request appears in the webhook's deliveries, with its retries.

A webhook with no event selected in its settings receives only what automations send it. Use one to call an endpoint on the builds your conditions select, rather than on every build.

#### Request a review

Choose up to 20 **Reviewers** among the project's members. They get an email and show as [reviewers](../review-workflow/review-a-build.md#request-reviewers) on the build.

**Request a review** runs on **Build Completed** and **Build Reviewed**. Someone who leaves the project shows as **Former member**: remove them to save the rule.

#### Send an email

Emails a summary of the build, or of the project's activity on a schedule, to project members and to outside addresses that confirmed. See [Automation emails](automation-emails.md).

### Paths

**Split into paths** adds a **Paths** step: the run takes one path, depending on the build.

* Each path has a **Name** and conditions under **Only when**, at least one. They are the same conditions as the trigger's. See [Only when](triggers-and-conditions.md#only-when).
* Argos tests the paths in order, left to right, and runs the first path whose conditions match. **Otherwise** runs when none does.
* Add up to 10 paths with **Add path**, and reorder them with **Move left** and **Move right**. **Otherwise** stays last.
* Add the steps that follow inside the paths: nothing can come after a **Paths** step.

**Paths** and **Wait for review** nest up to 5 levels deep. **Paths** don't run on a schedule, which has no build to test.

### Delay

**Delay** holds the run, then goes on with the steps below it. Set a **Duration** in minutes, hours or days, from 1 minute to 30 days. A new delay lasts 1 hour.

When you [show a waiting run on the canvas](testing-and-runs.md#show-a-run-on-the-canvas), the node says when it resumes.

### Wait for review

**Wait for review** holds the run until the build is approved or rejected, then runs the **Approved** or **Rejected** path. When no review comes before the **Timeout**, it runs **Timed out**. The timeout goes from 1 minute to 30 days, 1 day for a new step.

![A rule that requests a review, waits a day for it, and when it times out posts in Slack, waits 2 hours and asks another reviewer](../../.gitbook/assets/automation-wait-for-review.png)

* A comment doesn't end the wait: only an approval or a rejection does.
* When the build is already approved or rejected as the run reaches the step, the run takes that path at once.
* **Wait for review** needs **Build Completed** as the trigger's only event.
* A newer build of the same pull request cancels the wait: nobody reviews the older build anymore.

Add the steps that follow inside its paths: nothing can come after a **Wait for review**.

#### When a waiting run stops

A run waiting at a **Delay** or a **Wait for review** is cancelled when:

* a newer build of the same pull request replaces its build;
* you pause or delete the rule;
* you remove the step it waits at;
* its build is deleted, or its visual test is no longer regressed.

Other edits apply: when the wait ends, the run goes on with the rule as you last saved it.

### Which steps run on which trigger

| Step | Build Completed | Build Reviewed | Visual Test Regressed | Schedule |
| --- | --- | --- | --- | --- |
| **Post in Slack**, **Post in Microsoft Teams**, **Post in Discord** | Yes | Yes | Yes | Yes |
| **Call a webhook** | Yes | Yes | Yes | Yes |
| **Request a review** | Yes | Yes | No | No |
| **Send an email** | Yes | Yes | No | Yes |
| **Paths** | Yes | Yes | Yes | No |
| **Delay** | Yes | Yes | Yes | Yes |
| **Wait for review** | Yes | No | No | No |

A step must fit every event of its trigger. When you tick an event a step doesn't run on, the trigger panel lists that step, and the rule can't be saved until you change one or the other.
