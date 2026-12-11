---
description: >-
  Send Argos build notifications to a Microsoft Teams channel using an incoming
  webhook.
---

# Microsoft Teams integration

Connect Argos to Microsoft Teams to notify your team about visual changes directly in a channel.

{% hint style="info" %}
The Microsoft Teams integration is configured at team level and is available on Pro and Enterprise plans.
{% endhint %}

### What you get

- Teams notifications when a build completes or gets reviewed, when a test regresses, or on a schedule with a summary of the project's activity.
- Fine-grained control over notifications with [automation conditions](../automations/triggers-and-conditions.md#only-when).
- Notifications rendered as adaptive cards, with the build status, project, screenshot counts, pull request, commit with its title and author, branch, and a direct link to the build. See [what a notification shows](../automations/steps.md#what-a-notification-shows).

![Microsoft Teams notification sent by Argos](../../.gitbook/assets/msteams-notification-example.png)

_Example of a Microsoft Teams notification sent by Argos_

### How it works

Unlike Slack, Argos does not install an app in your Microsoft 365 tenant. You create a **Workflows** flow in Teams that listens for an incoming webhook, and paste the URL it gives you into Argos. Argos then posts adaptive cards to that URL.

This has two consequences worth knowing before you start:

- **One webhook per channel.** Each channel you want to notify needs its own flow and its own URL in Argos.
- **No URL unfurling.** Pasting an Argos build URL in Teams does not produce a build preview. The connection is outbound only, so Argos never sees messages posted in Teams.

{% hint style="warning" %}
Microsoft Teams for personal use (`teams.live.com`) does not support Workflows. You need a Microsoft 365 work or school account.
{% endhint %}

### Create the webhook in Microsoft Teams

{% stepper %}
{% step %}

#### Open the Workflows dialog

In Teams, hover the channel you want to notify, open its **More options** menu, and select **Workflows**.

![Opening Workflows from a channel menu](../../.gitbook/assets/msteams-channel-workflows-menu.png)
{% endstep %}

{% step %}

#### Choose the right template

Search for `webhook` and select **Send webhook alerts to a channel**.

![The four webhook templates offered by Workflows](../../.gitbook/assets/msteams-webhook-templates.png)

{% hint style="warning" %}
Four similar templates exist, and picking the wrong one breaks every notification. Do **not** use **Send webhook alerts from specific people to a channel** or **Send webhook alerts from people in an org to a channel**: they authenticate the caller through Microsoft Entra ID, and Argos posts server-to-server without a user identity. **Send webhook alerts to a chat** targets a chat instead of a channel.
{% endhint %}
{% endstep %}

{% step %}

#### Select the team and channel

Confirm the target team and channel, then select **Save**.
{% endstep %}

{% step %}

#### Copy the webhook URL

Once the flow is created, select **Copy webhook link** on the flow details page.

The URL looks like `https://<tenant>.<region>.environment.api.powerplatform.com/powerautomate/automations/direct/...`.
{% endstep %}
{% endstepper %}

{% hint style="warning" %}
The webhook URL contains an access signature. Anyone holding it can post messages to that channel. Treat it like a secret and avoid sharing it in tickets or chat.

Argos lists each connected channel with its webhook URL underneath, so you can tell two flows apart. Only team admins see the whole URL; for everybody else the signature is masked as `***`.
{% endhint %}

### Connect the channel to your team

{% stepper %}
{% step %}

#### Open your team integrations

From the dashboard, select your team from the scope selector, go to the team's **Settings** tab, then the **Integrations** section.
{% endstep %}

{% step %}

#### Add the channel

In the **Microsoft Teams** card, enter a **Name** to identify the channel in Argos, paste the **Webhook URL**, and select **Add channel**.

The name is only a label: a webhook URL never reveals which channel it points to, so pick something recognizable such as `#engineering`.
{% endstep %}

{% step %}

#### Send a test message

Open the channel's actions menu (**⋯**) and select **Send a test message** to post a confirmation card. If it arrives in Teams, the connection works.

The same menu holds **Copy webhook URL** and **Remove channel**.
{% endstep %}
{% endstepper %}

### Set up Microsoft Teams notifications

Create a notification rule with Argos [automations](../automations/README.md):

1. Open your project in Argos and select the **Automations** tab.
2. Select **New automation**.
3. Name your automation, such as "Notify Teams when a build needs review".
4. Select the **Trigger** node and tick the events under **Events**. Optionally, add conditions under **Only when**, such as **Build type** is **Check**. See [Triggers and conditions](../automations/triggers-and-conditions.md).
5. Select **+** below the trigger and choose **Post in Microsoft Teams**. If no channel is connected yet, select **Connect Microsoft Teams** and follow the steps above.
6. Select the channel to notify.
7. Select **Send test to #channel** to check the rule. Argos posts a test card about a recent build of the project in the channel. See [Send a test](../automations/testing-and-runs.md#send-a-test).
8. Select **Create rule** to activate it.

### Troubleshooting and tips

- **"This does not look like a Microsoft Teams webhook URL".** Argos only accepts URLs served by Microsoft: `powerplatform.com`, `logic.azure.com`, and `webhook.office.com`. Copy the URL from the flow details page rather than retyping it.
- **Nothing arrives in the channel.** Check that the flow is still **Active** in Teams. Deleting or disabling the flow silently stops delivery; use **Send a test message** in Argos to surface the error.
- **Notifications stopped after a while.** The webhook signature can be rotated or revoked on the Microsoft side. Recreate the flow and replace the URL in Argos.
- **The test button is disabled.** Its hint says why: select an event in the trigger, or choose a channel that still exists.
- Only Argos team admins can add, test, or remove channels.

Need help setting up the Microsoft Teams integration? Reach out via [Discord](https://argos-ci.com/discord) or [contact support](https://argos-ci.com/contact).
