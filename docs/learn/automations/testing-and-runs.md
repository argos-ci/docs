---
description: "Send an automation's actions as a test before you save it, then follow each run: the path it took, what each action did, and why one failed or was cancelled."
---

# Testing and runs

Test an action before you save the rule, then check its runs to see what it did on real events.

### Send a test

The panel of a **Post in Slack**, **Post in Microsoft Teams**, **Post in Discord** or **Send an email** step has a test button: **Send test to #design**, or **Send test email**. It sends the step once, as the rule would, so you can check the channel or the email before saving.

* The test uses the project's latest event of the trigger's first event: its latest build for **Build Completed**, its latest reviewed build for **Build Reviewed**, its latest regression for **Test Regressed**, and its last 7 days of activity for a **Schedule**.
* The message says it's a test, and ignores the rule's conditions.
* A test email goes to you only.
* Nothing is saved and no run is recorded. You can test a rule you haven't saved yet.

**Call a webhook** and **Request a review** have no test: sending one would be the real thing.

When the test can't be sent, the button is disabled and says why, such as "Select an event in the trigger to send a test." or "Connect Discord to send a test." When the project has no event of the kind yet, the test fails with what's missing: "This project has no build yet. Test this automation once CI uploads one."

### Runs

Argos records a run each time a rule's trigger matches: its events and its conditions. An event that doesn't match records nothing.

* The **Automations** tab shows when each rule **Last triggered**. Select the icon next to it to see how each action of that run went.
* A rule's page lists its **Recent runs** below the editor: the 20 most recent runs, with the build or the schedule that ran them, the actions they ran, and why an action failed.

![Recent runs of a rule: runs waiting, cancelled, skipped, failed with the reason a Discord action failed, running, without action, and succeeded](../../.gitbook/assets/automation-run-history.png)

#### Show a run on the canvas

Select **Show on canvas** on a run, or pick one from **Show a run** above the canvas. The canvas shows the path the run took: the steps it didn't reach fade, and each action shows how it went. Select a step to read what it did, or why it didn't run, such as "Not run: this run took another path."

![A run shown on the canvas: the Slack action succeeded, the run took the Release branches path where the Teams action failed, and the Otherwise path faded](../../.gitbook/assets/automation-run-on-canvas.png)

When you changed the rule after the run, the canvas says "The rule changed after this run.", and the steps you added since show as not run. Runs from before Argos recorded their path have no **Show on canvas**.

Select **Stop showing this run** to go back to editing.

#### Run statuses

| Status | What it means |
| --- | --- |
| **Running** | An action is running, or waiting its turn. |
| **Waiting** | The run waits at a **Delay** or a **Wait for review**. |
| **Succeeded** | Every action it ran succeeded. |
| **This path has no action** | The run succeeded on a path without an action. |
| **Failed** | An action failed. The others still run. |
| **Cancelled** | Its wait stopped for good. See [Why a run was cancelled](#why-a-run-was-cancelled). |
| **Skipped** | A scheduled run with no activity to send. See [Scheduled summaries](scheduled-summaries.md#when-nothing-happened). |

Each action has its own status: **Waiting** until it starts, **Running**, **Succeeded**, **Failed**, or **Skipped** when it stopped before it ran.

#### Why an action failed

A failed action shows the reason under it, and what to do about it. For example:

* "The Argos app isn't in #design. Invite it to the channel, or choose another one."
* "#design is archived. Choose another channel."
* "Slack disconnected Argos from this workspace. Reconnect Slack in team settings."
* "This Discord channel was removed from team settings. Choose another channel."
* "The webhook was deleted, or no longer receives this project's events. Choose another."
* "None of the reviewers is a member of the project anymore. Choose other reviewers."
* "None of the recipients can get this email: they left the project, or haven't confirmed their address. Choose other recipients."

Fix the rule or the integration, then send a test to check it.

#### Why a run was cancelled

A run waiting at a **Delay** or a **Wait for review** is cancelled when:

* A newer build of the pull request replaced its build.
* The automation was paused or deleted.
* The rule changed and no longer has the step it waited at.
* Its build was deleted, or its test is no longer regressed.

To read the reason, show the run on the canvas and select the step it waited at.
