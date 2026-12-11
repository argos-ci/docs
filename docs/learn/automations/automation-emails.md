---
description: "Email a build summary, or a scheduled activity summary, to project members and to people outside the team, who confirm their address first."
---

# Automation emails

**Send an email** emails a summary of the build to the people you pick: project members, and addresses outside the team, such as a designer at an agency or a client. On a [schedule](scheduled-summaries.md), it emails a summary of the project's activity instead.

It runs on **Build Completed**, **Build Reviewed** and **Schedule**.

### Add an email step

{% stepper %}
{% step %}

#### Add the step

Select **+** on the canvas and choose **Send an email**.
{% endstep %}

{% step %}

#### Pick the recipients

Under **Recipients**, select **Add recipient** and pick project members, up to 50.
{% endstep %}

{% step %}

#### Add people outside the team

Under **Other addresses**, type an address and select **Add**, up to 10. Each new address must confirm before it gets anything. See [Addresses outside the team](#addresses-outside-the-team).
{% endstep %}

{% step %}

#### Write a note

Optional. The **Note** shows above the summary, such as what to look at: "Check the header on mobile before merging." It takes up to 1,000 characters of plain text.
{% endstep %}

{% step %}

#### Send a test

Select **Send test email**. The test goes to you only, never to the recipients.
{% endstep %}
{% endstepper %}

![The Send an email panel: a member as recipient, four outside addresses with their confirmation status, a note, and Send test email](../../.gitbook/assets/automation-send-email.png)

### What the email contains

On a build event, the email's title says what happened to the build: its status, or the review on **Build Reviewed**. It names the automation that sent it, shows your note, then the build's details: its screenshot changes, branch, commit with its title and author, and pull request, with a link to the build.

On a schedule, it shows the period and the counts of the [activity summary](scheduled-summaries.md#what-the-summary-contains), with your note and a link to the project.

The build of a private project only opens for members of the team: an email to an outside address says so instead of linking to it.

### Project members

Members can turn these emails off in their notification settings.

Someone who leaves the project stops getting the emails, and shows as **Former member** in the step: remove them to save the rule.

### Addresses outside the team

Argos emails an address outside the team only once it confirms it wants the emails. Otherwise anyone could make Argos send their text to strangers.

1. When you save the rule, Argos sends each new address a confirmation email, such as "Confirm automation emails from the acme team on Argos". It names your team and project, and nothing else you wrote: no rule name, no note.
2. The address opens the link in that email and selects **Confirm**.
3. From then on, every automation of the project can email it.

The step shows where each address stands:

| Status | What it means |
| --- | --- |
| **Asked when you save** | A new address: Argos asks it to confirm when you save the rule. |
| **Waiting for confirmation** | Argos sent the confirmation email. Select **Resend** to send it again. |
| **Confirmed** | The address gets the emails. |
| **Unsubscribed** | The address stopped the emails. Argos doesn't email it again. |

Every email to an outside address has a link to unsubscribe. The same page lets it subscribe again.

Argos sends an address one confirmation email a day, whichever team adds it, so a resend waits for the next day. A project sends up to 20 confirmation emails a day: to add more addresses, wait until the next day.

### When an email fails

An email goes to the recipients who can get it: the members still in the project, and the confirmed addresses. When none of them can, the action fails with "None of the recipients can get this email". Choose other recipients, or wait for an address to confirm. See [Runs](testing-and-runs.md#runs).
