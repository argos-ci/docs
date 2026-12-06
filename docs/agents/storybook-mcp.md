---
description: "Connect coding agents to a Storybook deployed on Argos, so they read its components, props and stories through the Storybook MCP."
---

# Storybook MCP

Every Storybook you deploy on Argos can serve a [Storybook MCP](https://storybook.js.org/docs/ai/mcp/overview) server at its URL plus `/mcp`. A coding agent connected to it reads your design system's components, their props and their story snippets. It reuses the components you have instead of inventing props or copying outdated patterns.

{% hint style="success" %}
The Storybook MCP comes with every [deployment](../learn/deployments/README.md), on every plan.
{% endhint %}

## What agents get

The server runs Storybook's own MCP library on the [components manifest](https://storybook.js.org/docs/ai/manifests) of your build. It gives agents three read-only tools:

| Tool              | What it does                                                       |
| ----------------- | ------------------------------------------------------------------ |
| `docs-list`       | Lists the components and docs pages of the Storybook.              |
| `docs-show`       | Shows a component: its description, props, and the stories it has. |
| `docs-show-story` | Shows the code of one story, with the import the component needs.  |

These are the tools a static build can serve. The tools that render stories or run tests need Storybook's dev server: run [`@storybook/addon-mcp`](https://storybook.js.org/docs/ai/mcp/overview) locally for those.

## Requirements

- **Storybook 10.3 or later**, with a framework that writes the components manifest: React, Vue 3 with Vite, Angular with Vite, Svelte, Web Components with Vite, or Solid.
- **The components manifest turned on.** Storybook 11 turns it on by default for React. Otherwise, turn it on as shown below.
- **The Storybook deployed with `argos deploy`.** Argos serves the MCP from the files it hosts, so a [deployment hosted elsewhere](../learn/deployments/report-external-deployments.md) has none.

## Set up

{% stepper %}
{% step %}
### Turn on the components manifest

In `.storybook/main.ts`, add the `componentsManifest` feature:

```ts
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
  // ...
  features: {
    componentsManifest: true,
  },
};

export default config;
```

Build your Storybook: the build now writes `storybook-static/manifests/components.json`.
{% endstep %}

{% step %}
### Deploy the Storybook

Deploy the build as usual. See [Deployments](../learn/deployments/README.md) to set it up, or [Use deployments in CI](../learn/deployments/use-deployments-in-ci.md) to deploy every pull request.

```bash
npm exec -- argos deploy ./storybook-static
```

Argos detects the manifest when the deployment is finalized. A deployment created before you turned the manifest on has no MCP: deploy again.
{% endstep %}

{% step %}
### Copy the MCP URL

In your project's **Deployments** tab, select **Storybook MCP** on the deployment. It shows the MCP URL, and the command that adds it to Claude Code.

Any URL of the deployment works with `/mcp` appended. See [Choose a URL](#choose-a-url) for the one to pick.
{% endstep %}

{% step %}
### Connect your agent

Add the URL to your agent as a remote MCP server. See [Connect your agent](#connect-your-agent) for each client.
{% endstep %}
{% endstepper %}

## Choose a URL

Every [URL of a deployment](../learn/deployments/urls-and-domains.md) serves its MCP. Pick one that follows your new deployments, so the agent reads your latest components without being set up again:

- **Production domain** (`https://<your-slug>.argos-ci.live/mcp`) or **custom domain**: the Storybook of your production branch. The best fit for a design system shared across teams.
- **Branch URL** (`https://<project>-<branch>-<account>.argos-ci.live/mcp`): the latest deployment of a branch.
- **Deployment URL**: one exact build, which never changes.

The **Storybook MCP** button on the Deployments tab shows the most stable URL of the deployment: the custom domain, then the production domain, then the branch URL.

## Connect your agent

The server is remote and uses the streamable HTTP transport: there is nothing to install. The examples below name it `storybook` and use `https://design-system-acme.argos-ci.live/mcp`: replace it with your URL.

{% tabs %}
{% tab title="Claude Code" %}
```bash
claude mcp add --transport http storybook https://design-system-acme.argos-ci.live/mcp
```

For a [private Storybook](#private-storybooks), run `/mcp` in Claude Code to sign in.
{% endtab %}

{% tab title="Claude.ai" %}
1. Open **Settings** in the sidebar.
2. Go to **Connectors** and select **Add custom connector**.
3. Enter a name, such as `Storybook`, and the MCP URL.
{% endtab %}

{% tab title="Grok Build (Cursor)" %}
Add the server to your project's or your global `.cursor/mcp.json`:

```json
{
  "mcpServers": {
    "storybook": {
      "url": "https://design-system-acme.argos-ci.live/mcp"
    }
  }
}
```

For a private Storybook, select the **Needs login** prompt to sign in.
{% endtab %}

{% tab title="VS Code" %}
1. Open the Command Palette and run **MCP: Add Server**.
2. Select **HTTP**, and enter the MCP URL and the name `storybook`.
3. Select **Global** or **Workspace**, then start the server.
{% endtab %}

{% tab title="Codex CLI" %}
```bash
codex mcp add storybook --url https://design-system-acme.argos-ci.live/mcp
```
{% endtab %}

{% tab title="Windsurf" %}
Add the server to your `mcp_config.json`:

```json
{
  "mcpServers": {
    "storybook": {
      "serverUrl": "https://design-system-acme.argos-ci.live/mcp"
    }
  }
}
```
{% endtab %}
{% endtabs %}

To make the agent use it, ask it to check the Storybook before writing UI code, for example in your `AGENTS.md` or `CLAUDE.md`: "Use the components documented in the `storybook` MCP server, and read a component's docs before using it."

## Private Storybooks

The MCP has the same [access protection](../learn/deployments/access-protection.md) as the Storybook. When a URL of the Storybook requires sign-in, its MCP does too:

1. The first time the agent connects, it opens your browser on Argos.
2. Sign in, select the teams to share, and authorize the agent to **read your private deployments**.
3. The agent can now read the Storybook, as long as you have access to its project.

One authorization reaches every deployment under `argos-ci.live` that you can view, and nothing else: it can't call the [Argos MCP server](mcp-server.md) or the REST API. Your agent still asks you to sign in once for each MCP URL you add.

An authorization given for a [custom domain](../learn/deployments/urls-and-domains.md#custom-domain) works on that domain only.

You can revoke an authorization at any time from your Argos settings, under **Authorized applications**.

### Headless agents

When an agent can't open a browser, for example in CI, send a [personal access token](mcp-server.md#personal-access-token) in the `Authorization` header of its MCP configuration:

```json
{
  "mcpServers": {
    "storybook": {
      "url": "https://design-system-acme.argos-ci.live/mcp",
      "headers": {
        "Authorization": "Bearer ${env:ARGOS_PERSONAL_ACCESS_TOKEN}"
      }
    }
  }
}
```

Project tokens are not accepted: they identify a project, not a user.

## Storybook composition

Storybook can [compose](https://storybook.js.org/docs/sharing/storybook-composition) a published Storybook into a local one through `refs`, and the local Storybook MCP then serves the docs of both. For a private Storybook on Argos, the local server can't sign in yet: connect your agent to the deployment's MCP URL as a second server instead.

## Troubleshooting

### There is no Storybook MCP button on the deployment

The deployment has no components manifest. Check that the build writes `manifests/components.json` at the root of the directory you deploy, then deploy again.

Calling the MCP of such a deployment returns `This deployment has no Storybook components manifest.`

### The agent gets "You don't have access to this Storybook"

You don't have access to the project of the deployment. Ask a team owner to [invite you](../learn/account-and-access/team-members-and-roles.md).

### The agent gets "This token can't access the team that owns this Storybook"

The team was not selected when you authorized the agent. Remove the server from your agent, add it again, and select the team when you sign in.

If the team requires SAML, sign in to Argos with SAML before you authorize the agent.

### The tools fail to read the manifest

The manifest was written by a newer Storybook than the version Argos reads. [Contact us](https://argos-ci.com/contact) with your Storybook version.

### A page of my site was at `/mcp`

Argos answers `/mcp` and the OAuth discovery paths under `/.well-known/` on every deployment. A deployment without a components manifest keeps its own page there: Argos redirects `/mcp` to `/mcp/`, which serves the same `mcp/index.html`.
