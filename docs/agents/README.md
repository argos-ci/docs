---
description: >-
  Everything Argos offers to AI agents: an MCP server, a CLI, installable agent
  skills, and AI-ready documentation.
---

# Argos for AI agents

Argos is built to work with AI agents. Whether your assistant reviews visual changes in a pull request, inspects builds from your terminal, or answers questions about Argos, these are the features it can use.

{% hint style="success" %}
Every agent feature is available on every plan, including the free [Hobby plan](../learn/billing-and-subscription/pricing-plans.md#hobby-plan): the MCP server, the Storybook MCP of your deployments, the CLI, agent skills, and AI-ready docs. So is [flaky test detection](../learn/reliability-and-flakiness/flaky-test-detection.md), which agents use to fix unstable tests. None of them needs an upgrade.
{% endhint %}

<table data-view="cards"><thead><tr><th></th><th></th><th data-hidden data-card-target data-type="content-ref"></th></tr></thead><tbody><tr><td><strong>MCP server</strong></td><td>Connect AI assistants like Claude, Grok Build (formerly Cursor), or Copilot to Argos: list builds, inspect diffs, review changes, and manage projects through the Model Context Protocol.</td><td><a href="mcp-server.md">mcp-server.md</a></td></tr><tr><td><strong>Storybook MCP</strong></td><td>Give coding agents the components, props and stories of a Storybook deployed on Argos, so they reuse your design system.</td><td><a href="storybook-mcp.md">storybook-mcp.md</a></td></tr><tr><td><strong>CLI</strong></td><td>Upload screenshots, inspect builds, and submit reviews from scripts and local workflows — the tool agents use when they work in your terminal.</td><td><a href="../sdks-reference/argos-command-line-interface-cli.md">argos-command-line-interface-cli.md</a></td></tr><tr><td><strong>Agent skills</strong></td><td>Installable skills that teach your assistant the Argos CLI and a complete pull-request visual review workflow.</td><td><a href="agent-skills.md">agent-skills.md</a></td></tr><tr><td><strong>AI-ready docs</strong></td><td>This documentation is optimized for LLMs: Markdown for every page, <code>llms.txt</code> indexes, and its own docs MCP server.</td><td><a href="ai-ready-docs.md">ai-ready-docs.md</a></td></tr></tbody></table>

### Where to start

- To review builds with an AI agent in a pull request, follow the [Review builds with AI agents](../learn/review-workflow/review-builds-with-ai-agents.md) guide — it combines the CLI and agent skills.
- To have the agent that changed your UI tell reviewers why each snapshot changed, follow [Explain changes with AI agents](../learn/review-workflow/explain-changes-with-ai-agents.md).
- To let an agent track down what makes a screenshot unstable, follow [Fix flaky tests with AI agents](../learn/reliability-and-flakiness/fix-flaky-tests-with-ai-agents.md).
- To let an agent find why CI got slower, or fix a flaky Playwright or Vitest test, connect it to the [MCP server](mcp-server.md) or the [CLI](../sdks-reference/argos-command-line-interface-cli.md#reading-test-insights): both read [Test insights](../learn/test-balancing/test-insights.md).
- To let an agent create and test automations, such as a Slack post when a build needs review, follow [Build automations with AI agents](../learn/automations/build-automations-with-ai-agents.md).
- To give a general-purpose assistant access to your Argos account, connect it to the [MCP server](mcp-server.md). [MCP server tools](mcp-tools.md) lists every tool it gets and the scope each one needs.
- To let a coding agent use your design system's components, connect it to the [Storybook MCP](storybook-mcp.md) of your Storybook deployed on Argos.
- To let an agent answer questions about Argos itself, point it at the [AI-ready docs](ai-ready-docs.md).
