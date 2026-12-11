---
description: "Let an AI agent create, test and maintain automations through the Argos MCP server, the CLI or the REST API, guided by the argos-automation skill."
---

# Build automations with AI agents

Describe the rule you want, and an AI agent builds it: "post in #releases when a build on a release branch has changes, and remind the reviewers in Slack if nobody reviews it within a day." The agent finds the channels and people the rule can reach, writes the rule, sends a test, and reads its runs once it fires.

### What you need

* The [project administrator](../account-and-access/team-members-and-roles.md#project-administrator) role on the project.
* One of these connections. A project API key can't manage automations.
  * The [Argos MCP server](../../agents/mcp-server.md), with the `projects:read` and `projects:write` scopes.
  * The [Argos CLI](../../sdks-reference/argos-command-line-interface-cli.md#automation-rules), signed in with `argos login` or a personal API key.
  * The [REST API](https://argos-ci.com/docs/api-reference/reference/integrations/automations), with a personal API key.
* The `argos-automation` [agent skill](../../agents/agent-skills.md), when your assistant supports skills.

### Quick start

{% stepper %}
{% step %}

#### Install the skills

```bash
npx skills add https://argos-ci.com
```

The `argos-automation` skill teaches the agent to build a rule end to end.
{% endstep %}

{% step %}

#### Connect the agent to Argos

Connect the [MCP server](../../agents/mcp-server.md), or sign in to the CLI:

```bash
npx @argos-ci/cli login
```
{% endstep %}

{% step %}

#### Describe the rule

```
Use $argos-automation to create an automation on acme/web: when a build
on a release/* branch has changes, post in #releases in Slack. If nobody
reviews it within a day, post a reminder in #releases.
```
{% endstep %}
{% endstepper %}

### How an agent builds a rule

Whichever way it connects, an agent goes through the same operations:

1. **List the targets**: `getAutomationActionTargets` returns what the project's actions can reach, with the ids their payloads take: the Slack workspace, the Microsoft Teams and Discord channels, the webhooks, the members, and the outside addresses with their confirmation status.
2. **Create the rule**: `createAutomationRule` takes a `name` and a `graph`. See [Rule definition](#rule-definition).
3. **Send a test**: `testAutomationActions` sends actions once, about the project's latest event of the kind. It posts and emails for real: messages can't be recalled.
4. **Read the runs**: `listAutomationRuleRuns` returns each run, the steps and paths it went through, and why an action failed.

To change a rule, the agent reads it with `getAutomationRule`, edits the `graph` it returns, and sends it back with `updateAutomationRule`, which replaces the whole definition.

### MCP tools

| Tool | What it does | Scope |
| --- | --- | --- |
| `listAutomationRules` | List a project's automation rules. | `projects:read` |
| `getAutomationRule` | Get a rule, with the `graph` to edit. | `projects:read` |
| `createAutomationRule` | Create a rule. | `projects:write` |
| `updateAutomationRule` | Replace a rule's definition. | `projects:write` |
| `deactivateAutomationRule` | Pause a rule. | `projects:write` |
| `activateAutomationRule` | Resume a paused rule. | `projects:write` |
| `deleteAutomationRule` | Delete a rule. | `projects:write` |
| `listAutomationRuleRuns` | List a rule's runs. | `projects:read` |
| `getAutomationActionTargets` | List what actions can reach, with their ids. | `projects:read` |
| `testAutomationActions` | Send actions once, as a test. | `projects:write` |
| `resendAutomationEmailConfirmation` | Send the confirmation email again to an outside address. | `projects:write` |

See [MCP server tools](../../agents/mcp-tools.md#automations) for the type of each tool.

### CLI commands

The `argos automation` commands cover the same operations:

| Command | What it does |
| --- | --- |
| `argos automation list` | List a project's rules. |
| `argos automation get` | Print a rule, with its `graph`. |
| `argos automation create` | Create a rule from a JSON definition. |
| `argos automation update` | Replace a rule's definition. |
| `argos automation pause` | Pause a rule. |
| `argos automation resume` | Resume a paused rule. |
| `argos automation delete` | Delete a rule. |
| `argos automation runs` | List a rule's runs. |
| `argos automation targets` | List what actions can reach. |
| `argos automation test` | Send actions once, as a test. |
| `argos automation resend-confirmation` | Send the confirmation email again to an outside address. |

{% hint style="info" %}
`pause`, `resume`, `delete`, `runs`, `targets`, `test` and `resend-confirmation` ship with the next release of the CLI. Until then, `argos automation deactivate` pauses a rule.
{% endhint %}

See [Automation rules](../../sdks-reference/argos-command-line-interface-cli.md#automation-rules) in the CLI reference.

### Rule definition

The API, the MCP tools and the CLI describe a rule as a `name` (3 to 100 characters) and a `graph`: the trigger, then the steps. This one posts in Slack when a build with changes waits a day without a review:

```json
{
  "name": "Remind reviewers after a day",
  "graph": {
    "version": 1,
    "trigger": {
      "events": ["build.completed"],
      "when": {
        "match": "all",
        "conditions": [
          { "type": "build-conclusion", "value": "changes-detected" }
        ]
      }
    },
    "steps": [
      {
        "id": "wait",
        "type": "waitForReview",
        "timeoutMinutes": 1440,
        "approved": { "id": "approved", "steps": [] },
        "rejected": { "id": "rejected", "steps": [] },
        "timedOut": {
          "id": "timed-out",
          "steps": [
            {
              "id": "remind",
              "type": "action",
              "action": {
                "type": "sendSlackMessage",
                "payload": { "name": "releases" }
              }
            }
          ]
        }
      }
    ]
  }
}
```

Each step and path has an `id` of its own: letters, digits, `_` and `-`, up to 64 characters.

* **Events**: `build.completed`, `build.reviewed`, `test.regressed`, or `schedule` alone, with a `schedule` on the trigger: `{ "frequency": "weekly", "day": "monday", "time": "09:00", "timeZone": "Europe/Paris" }`. `frequency` is `daily`, `weekdays` or `weekly`.
* **Conditions**: `{ "type": "build-branch", "value": "main" }`. Wrap one in `{ "glob": … }` to match a pattern, or in `{ "not": … }` to negate it. `match` is `all` or `any`.
* **Steps**: `action`, `branch` (the **Paths** step: `paths`, each with a `name`, a `when` and `steps`, and `otherwise`), `delay` (`minutes`), and `waitForReview` (`timeoutMinutes`, then `approved`, `rejected` and `timedOut`).
* **Actions**: `sendSlackMessage`, `sendMsTeamsMessage`, `sendDiscordMessage`, `callWebhook`, `requestReview` and `sendEmail`, with the ids `getAutomationActionTargets` returns.

A rule without **Paths**, waits or schedule can also be sent as `events`, `conditions` that must all match, and `actions` that run one after the other. The [API reference](https://argos-ci.com/docs/api-reference/reference/integrations/automations) describes every field.
