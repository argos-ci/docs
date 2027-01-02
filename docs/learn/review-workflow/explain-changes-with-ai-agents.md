---
description: >-
  Let the coding agent that changed your UI tell reviewers why each snapshot
  changed, next to the diffs, so the expected changes are approved together.
---

# Explain changes with AI agents

A build shows what changed, not why. The coding agent that wrote the change knows: it can attach an **explanation** to the snapshots, one for each cause. Reviewers read it next to the diff, check it against the screenshots, and approve the expected changes together.

An explanation approves nothing. A person still reviews the build, and its [status](review-a-build.md#how-reviews-decide-the-build-status) doesn't change.

### What an explanation says

Each explanation covers every change with the same cause, and has:

* **A verdict**: what the agent makes of these changes.
* **A reason**, in a sentence or two of plain text, such as "The card padding goes from 12px to 16px, which pushes the content below it down."
* **Its author**: the user whose API key or session wrote it, and the agent that did it for them.

| Verdict        | What it means                                                        |
| -------------- | -------------------------------------------------------------------- |
| **Expected**   | The code change intends these changes.                               |
| **Unexpected** | They look like a regression.                                         |
| **Unsure**     | The cause is unclear, or the capture looks flaky. Have a close look. |

### Ask your agent for explanations

{% stepper %}
{% step %}
#### Install the skills

```bash
npx skills add https://argos-ci.com
```

See [Agent skills](../../agents/agent-skills.md).
{% endstep %}

{% step %}
#### Sign in as your Argos user

An explanation is attributed to a user who can [review the build](review-a-build.md#who-can-review), so a project API key can't write one:

```bash
npx @argos-ci/cli login
```
{% endstep %}

{% step %}
#### Ask for them once Argos has compared the build

```
Use $argos-explain-changes to explain the snapshot changes of this branch.
```
{% endstep %}
{% endstepper %}

The agent finds the build of your commit, looks at what changed, finds the cause in your code, and writes one explanation per cause. When a change is a mistake, the skill tells it to fix the code rather than explain it.

To get them on every pull request, add the instruction to the file your agent reads at the start of each session, such as `AGENTS.md` or `CLAUDE.md`:

```markdown
When the Argos build of a pull request detects changes, use the
argos-explain-changes skill before asking for a review.
```

Without skills, an agent writes explanations with the [`argos explanation`](../../sdks-reference/argos-command-line-interface-cli.md#explaining-changes) commands or the [MCP server](../../agents/mcp-server.md).

### Review an explained build

* **On the overview**, the **Explanations** card lists the explanations, unexpected and unsure ones first, with the snapshots they cover. **Approve** marks the changes of an expected explanation as accepted. The others only offer **Review**, which opens the first one.
* **On a snapshot**, the **Explanation** card at the top of the sidebar says why it changed.
* **In the snapshot list**, choose **Explanation** under **Group by** in the [display options](review-a-build.md#choose-how-the-snapshot-list-is-shown) to list the changes by verdict. The option is there when the build has explanations.

Changes without an explanation are counted on the overview and listed under **No explanation**, so what the agent left out is never hidden.

{% hint style="warning" %}
An explanation is a claim, not a check. Look at the screenshots before you approve, an expected change included.
{% endhint %}

### When new commits are pushed

An explanation follows its changes to the next builds of the branch, as [your approvals do](review-a-build.md#when-new-commits-are-pushed): it stays on those that are identical, and the new ones wait for one. Only its author can update or delete it.
