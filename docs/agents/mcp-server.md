---
description: >-
  Connect AI assistants to Argos with the official MCP server: inspect builds,
  review visual changes, and manage projects straight from your agent.
---

# Argos MCP server

Connect your AI tools to Argos using the [Model Context Protocol (MCP)](https://modelcontextprotocol.io), an open standard that lets AI assistants interact with your Argos projects.

MCP defines a common way for an AI assistant to discover the tools a service exposes and call them on your behalf. Instead of a bespoke plugin for each assistant, a service publishes one MCP server, and every MCP-compatible client — Claude, Grok Build (formerly Cursor), VS Code, and others — can use it.

## What is the Argos MCP server?

The Argos MCP server is the official remote MCP server for Argos, available at:

```
https://mcp.argos-ci.com
```

It integrates with popular AI assistants like Claude, enabling them to:

- List builds and inspect their screenshot diffs
- Approve or reject builds, dismiss reviews, and request reviewers
- Read and post comments on builds and snapshot tests
- Investigate flaky snapshot tests and ignore the changes behind them
- Read [Test insights](../learn/test-balancing/test-insights.md): slow CI runs, the time balancing saves, and the slowest, flaky and failing Playwright and Vitest tests
- Read and update project settings, contributors, deployments, and automation rules
- Create, list, and revoke [project API keys](../learn/account-and-access/project-api-keys.md)
- Manage a team's members, invites, and email domains
- Retrieve project metadata, account analytics, plan, and usage
- Upload standalone images and videos and get shareable links for them

The server is remote and uses the **streamable HTTP** transport — there is no package to install or process to run locally. Configure your client with the transport `http` (sometimes labeled `streamable-http`) and the URL above. It implements the latest [MCP Authorization](https://modelcontextprotocol.io/specification/2025-06-18/basic/authorization) and [Streamable HTTP](https://modelcontextprotocol.io/specification/2025-06-18/basic/transports#streamable-http) specifications.

## Available tools

Tools are generated directly from the [Argos REST API](https://argos-ci.com/docs/api-reference): every API operation that a personal API key or an OAuth token can call is exposed as an MCP tool, named after the operation's `operationId`, with the same parameters and permissions. When the API gains an endpoint, the MCP server gains the matching tool, with no client update on your side. Tools return the JSON of the API, not images: `listBuildDiffs` gives the URLs of the baseline, the new screenshot and the diff mask, which your agent can download without authentication.

See [MCP server tools](mcp-tools.md) for every tool, grouped by task: builds and their screenshot diffs, reviews, snapshot tests, comments, projects and API keys, team members, webhooks and automation rules, deployments, [Test insights](mcp-tools.md#test-insights), and [standalone media](../learn/media/). For each tool, it gives what it does, whether it reads or changes data, and the scope it needs.

What an agent may actually do is decided by the scopes you grant it, not by the tool list: `profile` for your profile and teams, `projects:read` for inspecting projects, builds, snapshot tests, Test insights and analytics, `comments:read` for reading comments, `reviews:write` for reviews, review requests and ignoring changes, `comments:write` for comments and notification subscriptions, `projects:write` for project configuration, automation rules and project API keys, `media:read` and `media:write` for uploading and managing shared media, and `account:admin` for team administration, project API keys shared by several projects, and webhooks. A scope never grants more than your role in the team allows. A personal API key isn't restricted by scope: it can do everything your role allows.

The server also exposes the Argos [agent skills](agent-skills.md) as MCP resources. It has no prompts and no interactive UI (MCP Apps).

## Events and webhooks

The server supports the draft [MCP Events extension](https://github.com/modelcontextprotocol/modelcontextprotocol/pull/3415) (`io.modelcontextprotocol/events`). Clients that support it can poll a project's build and deployment events with `events/list` and `events/poll`. See [Receive events in an MCP client](../learn/integrations/webhooks.md#receive-events-in-an-mcp-client).

The [webhook API](../learn/integrations/webhooks.md#manage-webhooks-from-the-api) operations are [tools](mcp-tools.md#webhooks) too, such as `createAccountWebhook`, `listWebhookDeliveries` and `resendWebhookDelivery`, so an agent can create a webhook or look into its failed deliveries. They need the `account:admin` scope.

## Authentication

The MCP server supports two authentication methods:

### OAuth (recommended)

Most MCP clients handle OAuth automatically: add the server URL, and your client opens a browser window where you sign in to Argos, choose which organizations to share, and select the scopes to grant. Tokens are scoped to the organizations and permissions you approve, and you can revoke an authorization at any time from your Argos settings under **Authorized applications**.

### Personal API key

For clients or scripts where OAuth is impractical, authenticate with a personal API key, sent in the `Authorization` header. To create one, go to your personal account settings, open **API keys**, then select **Create API key**.

```
Authorization: Bearer <personal-api-key>
```

{% hint style="info" %}
Project API keys (the ones CI uses to upload screenshots) are not accepted by the MCP server: they identify a project, not a user.
{% endhint %}

### Cloud and headless agents

Agents that run in the cloud can use the Argos MCP server too. Hosted agents that support MCP OAuth, such as Grok Build's cloud agents, go through the same sign-in: you authorize them once in your browser.

When an agent can't complete the browser sign-in, for example in CI or another headless environment, pass a personal API key in the `headers` of its MCP server configuration. In Grok Build's `mcp.json`:

```json
{
  "mcpServers": {
    "argos": {
      "url": "https://mcp.argos-ci.com",
      "headers": {
        "Authorization": "Bearer ${env:ARGOS_PERSONAL_ACCESS_TOKEN}"
      }
    }
  }
}
```

Grok Build replaces `${env:ARGOS_PERSONAL_ACCESS_TOKEN}` with that environment variable, so the API key stays out of the file. For Grok Build's cloud agents, set the same header when you add the server from [cursor.com/agents](https://cursor.com/agents). See the [Grok Build MCP documentation](https://docs.grok.com/build/agents-window/mcp) for details.

## Setup

### Claude Code

```bash
# Add the Argos MCP server
claude mcp add --transport http argos https://mcp.argos-ci.com

# Start Claude Code
claude

# Authenticate by typing /mcp
/mcp
```

### Claude.ai and Claude for desktop

1. Open **Settings** in the sidebar
2. Navigate to **Connectors** and select **Add custom connector**
3. Configure the connector:
   - Name: `Argos`
   - URL: `https://mcp.argos-ci.com`

### Grok Build (Cursor)

Add the snippet below to your project-specific or global `.cursor/mcp.json` file. See the [Grok Build documentation](https://docs.grok.com/build/agents-window/mcp) for details.

```json
{
  "mcpServers": {
    "argos": {
      "url": "https://mcp.argos-ci.com"
    }
  }
}
```

Once the server is added, Grok Build displays a `Needs login` prompt. Click it to authorize Grok Build to access your Argos account.

### VS Code with Copilot

1. Open the Command Palette
2. Run **MCP: Add Server**
3. Select **HTTP**
4. Enter the following details:
   - **URL:** `https://mcp.argos-ci.com`
   - **Name:** `Argos`
5. Select **Global** or **Workspace** depending on your needs
6. Click **Add**, then start the server and complete the sign-in flow when prompted

### Codex CLI

```bash
codex mcp add argos --url https://mcp.argos-ci.com
```

When adding the server, Codex detects OAuth support and opens your browser to authorize the connection.

### Windsurf

Add the snippet below to your `mcp_config.json` file. See the [Windsurf documentation](https://docs.windsurf.com/windsurf/cascade/mcp#adding-a-new-mcp-plugin) for details.

```json
{
  "mcpServers": {
    "argos": {
      "serverUrl": "https://mcp.argos-ci.com"
    }
  }
}
```

{% hint style="info" %}
Setup steps may vary based on your MCP client version. Always check your client's documentation for the latest instructions.
{% endhint %}

## Security best practices

- **Verify the official endpoint.** Always confirm you're connecting to Argos's official MCP endpoint: `https://mcp.argos-ci.com`.
- **Grant only what you need.** During the OAuth consent, share only the organizations the agent needs, and prefer read-only scopes when the agent only inspects builds.
- **Review authorized applications.** Audit and revoke authorizations from your Argos settings under **Authorized applications**. Team owners can also review and revoke the applications and personal API keys their members use to reach the team, in the team's **Settings → API keys**.
- **Enable human confirmation.** Keep your agent's approval prompts on for write actions like approving builds or posting comments, so you review each change before it happens.
