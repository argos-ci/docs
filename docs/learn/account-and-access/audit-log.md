---
description: "See who did what in your Argos team: members, sign-in settings, API keys, billing, integrations, projects and visual tests, with how each person signed in and the CLI, MCP client or coding agent they went through."
---

# Audit log

The audit log lists what was done in a team, most recent first, and who did it. Use it to find who removed a member or turned off SAML SSO, to see what a coding agent did on someone's behalf, or to give your security team evidence of a change.

{% hint style="info" %}
Only team members with the [owner role](team-members-and-roles.md#owner-role) can read the audit log. Every team has one, on the Pro and Enterprise plans.
{% endhint %}

### Read the audit log

Go to **Team Settings → Audit log**. Filter it by:

- **Action**: one action, listed by category.
- **User**: the actions of one person.
- **Period**: the last 7, 30 or 90 days, or a custom range.

![The audit log in Team Settings, with an entry from Argos, through MCP, from the app, through the CLI, and from the identity provider.](../../.gitbook/assets/audit-log.png)

### What an entry tells you

- **Who acted**: a team member, your identity provider through [SCIM provisioning](scim-provisioning.md), a [project API key](project-api-keys.md), or Argos itself, for a change it makes on its own, such as removing a member who left the GitHub organization linked through [GitHub single sign-on](github-single-sign-on.md).
- **How they signed in**: in the Argos app, with a personal API key, or through an OAuth application such as the Argos CLI or an MCP client.
- **The client and the agent**: an action through the [Argos CLI](../../sdks-reference/argos-command-line-interface-cli.md) or the [MCP server](../../agents/mcp-server.md) says so, along with the coding agent that sent it when Argos can tell, such as Claude Code, OpenAI Codex or GitHub Copilot.
- **What changed**: the values before and after, and the people, projects and API keys involved. Names are recorded as they were, so an entry still reads right after someone or something is renamed or deleted.

### What is recorded

| Category       | Actions                                                                                                                                                                               |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Team           | The team renamed, its URL changed, the team deleted.                                                                                                                                  |
| Members        | Invites sent and cancelled, the invite link reset, members joining (by invite, invite link, team domain, SSO or SCIM), leaving or removed, role changes, the default access role.     |
| Authentication | Team domains, GitHub SSO, SAML SSO turned on or off, the SAML configuration changed or removed, the [required sign-in method](required-sign-in-method.md), SCIM tokens.               |
| API keys       | Project API keys created, renamed and revoked, members' personal API keys and authorized applications revoked.                                                                        |
| Billing        | The [spend limit](../billing-and-subscription/spend-management.md), the subscription cancelled or resumed, the SAML SSO add-on.                                                       |
| Integrations   | Webhooks, Slack, Discord and Microsoft Teams channels, GitLab, static IP.                                                                                                             |
| Projects       | Projects created, their settings changed, transferred and deleted, repositories linked and unlinked, project contributors, deployment and custom domains, automations, media deleted. |
| Visual tests   | Changes ignored and unignored, visual tests resolved and unresolved.                                                                                                                         |

Comments, reviews, uploads and personal account settings are not in the audit log. A build keeps its own reviews.

### How long entries are kept

Entries are kept as long as the team exists, and deleted with it. When a project moves to another team, its entries go with it, and the team it left keeps a **Project transferred** entry.

### From the API, MCP and the CLI

The same log is in the [REST API](https://argos-ci.com/docs/api-reference/reference/projects-and-teams/audit-log#get-accounts-accountslug-audit-log), with the same filters. It needs a personal API key or an OAuth token with administrator access to the team (`account:admin`).

An agent connected to the [Argos MCP server](../../agents/mcp-server.md) reads it with the `listAccountAuditLog` tool, so you can ask it "Who removed Jane from the team last week?".

The [Argos CLI](../../sdks-reference/argos-command-line-interface-cli.md#managing-a-team) prints it with `argos account audit-log`:

```bash
argos account audit-log --account my-team --actions member.removed,member.level_changed
argos account audit-log --account my-team --user <userId> --from 2026-11-01 --to 2026-11-30 --json
```
