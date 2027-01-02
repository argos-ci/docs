---
description: >-
  Installable agent skills that teach your AI assistant the Argos CLI, a
  complete pull-request visual review workflow, how to explain the changes of a
  build, how to build automations, and how to share screenshots and recordings by
  link.
---

# Agent skills

Argos publishes [agent skills](https://skills.sh) — reusable instruction packs your AI assistant loads to perform Argos tasks reliably, without you writing long prompts. They work with assistants that support skills, such as Claude Code, Codex, and Grok Build (formerly Cursor).

## Available skills

| Skill             | What it teaches the agent                                                                                                                   |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `argos-cli`       | The [Argos CLI](../sdks-reference/argos-command-line-interface-cli.md): commands, flags, authentication rules, and output formats.          |
| `argos-pr-review` | A complete pull-request visual review workflow: find the Argos build, inspect snapshots, summarize changes, and approve or request changes. |
| `argos-explain-changes` | How to [explain the changes](../learn/review-workflow/explain-changes-with-ai-agents.md) of a build to its reviewers, after the agent changed your UI: one explanation per cause, next to the diffs. |
| `argos-upload`    | When and how to share a screenshot or a screen recording by link, how to embed it so a pull request actually renders it, and how to read back the comments a human pinned on it. |
| `argos-automation` | How to build an [automation](../learn/automations/README.md) end to end, from a description of what should happen. |

## Installation

```bash
npx skills add https://argos-ci.com
```

This installs every skill Argos publishes. The skill content lives in the [argos-javascript](https://github.com/argos-ci/argos-javascript) repository.

## Usage

Reference a skill in your prompt to activate it:

```
Use $argos-pr-review to review this pull request with its Argos build.
https://github.com/acme/app/pull/123
```

For the full workflow (the API keys to set, what the agent does, and how to phrase prompts when your assistant does not support skills), see [Review builds with AI agents](../learn/review-workflow/review-builds-with-ai-agents.md).

To have the agent that changed your UI tell reviewers why each snapshot changed, use `$argos-explain-changes`. See [Explain changes with AI agents](../learn/review-workflow/explain-changes-with-ai-agents.md).

To let an agent set up a rule that notifies a channel, reminds reviewers or emails a summary, use `$argos-automation`. See [Build automations with AI agents](../learn/automations/build-automations-with-ai-agents.md).

The `argos-cli` skill also covers the flakiness commands, so an agent can investigate an unstable test and silence a change it can't fix — see [Fix flaky tests with AI agents](../learn/reliability-and-flakiness/fix-flaky-tests-with-ai-agents.md).

{% hint style="info" %}
Skills drive the CLI, so they run wherever the agent has a terminal. If your assistant connects to remote services instead, use the [MCP server](mcp-server.md).
{% endhint %}
