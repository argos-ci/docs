---
description: Connect Argos to Slack for build notifications and rich previews when you paste an Argos build URL.
---

# Slack integration

Connect Argos to Slack to notify your team about visual changes and get rich previews when an Argos build URL is shared in Slack.

{% hint style="info" %}
The Slack integration is available on Pro and Enterprise plans.
{% endhint %}

### What you get

* Slack notifications when a build completes or gets reviewed, when a visual test regresses, or on a schedule with a summary of the project's activity.
* Rich previews when pasting an Argos build URL in Slack.
* Fine-grained control over notifications with [automation conditions](../automations/triggers-and-conditions.md#only-when).

### Slack notifications

Notifications are driven by [**automations**](../automations/README.md): rules that post messages to the right channels at the right time. Typical signals you may want to route to Slack:

* A build is ready for review.
* A build waits a day without a review.
* A build is rejected.
* A visual test you resolved regresses.
* A weekly summary of the project's activity.

Notifications include the build status, the commit with its title and author, the branch, the pull request, and a direct link to the build. See [what a notification shows](../automations/steps.md#what-a-notification-shows).

![Slack notification sent by Argos](<../../.gitbook/assets/slack notification example 937c6480622562c1b7b2641fd364e254.png>)

_Example of a Slack notification sent by Argos_

### URL unfurling in Slack

When you paste an Argos build URL into Slack, Argos automatically unfurls it.

The preview includes:

* Build status and outcome
* Project and branch
* Direct shortcut to open the build in Argos

This works in messages, threads, and shared links, which makes reviews and handoffs easier without extra clicks.

### Connect Slack to your team

Connecting your Slack workspace enables URL unfurling and makes Slack available as an automation action.

1. From the dashboard, select your team from the scope selector.
2. Go to the team's **Settings** tab.
3. Select the **Integrations** section.
4. Select **Connect to Slack** and follow the connection flow.

### Set up Slack notifications

Slack messages come from an [automation](../automations/README.md#create-an-automation). Start from the **Post in Slack when a build needs review** recipe, or add a step to any rule:

1. Select **+** on the canvas and choose **Post in Slack**. If your workspace isn't connected yet, select **Connect Slack** and follow the connection flow.
2.  Enter the Slack **Channel**, and optionally its **Channel ID**.

    ![Locate Slack channel ID](<../../.gitbook/assets/slack channel id 7e607e0f5800c51bc38f17bb856ac88c.png>)

    _Finding the ID of a Slack channel_
3. Select **Send test to #channel** to check the connection. Argos posts a test message about a recent build of the project in the channel. See [Send a test](../automations/testing-and-runs.md#send-a-test).

### Troubleshooting and tips

* Make sure the Argos app is authorized in your Slack workspace.
* For private channels, manually invite the bot with `/invite @Argos`.
* Only Argos team admins can configure Slack integrations.
* You can test a Slack step anytime with its **Send test to #channel** button.

Need help setting up Slack integration? Reach out via [Discord](https://argos-ci.com/discord) or [contact support](https://argos-ci.com/contact).
