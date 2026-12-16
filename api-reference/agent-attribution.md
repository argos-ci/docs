---
description: >-
  How Argos fills the agent field of comments and reviews, from the CLI's
  User-Agent or the OAuth client, and why it is reported, not verified.
icon: robot
---

# Agent attribution

A coding agent that posts a comment or submits a review through the Argos CLI or the MCP server uses its user's credentials. The comment or review belongs to that user, so the `user` field can't tell it apart from one the person posted. Argos records the agent separately, in an `agent` field, and shows an agent badge on the comment or review in the app.

## The `agent` field

Comments on builds, snapshot tests and media, and build reviews, carry an `agent` field:

```json
"agent": { "id": "claude-code", "name": "Claude Code" }
```

| Field  | Description                                                                                        |
| ------ | -------------------------------------------------------------------------------------------------- |
| `id`   | Stable id of the agent, such as `claude-code`. `unknown` when Argos could not identify the agent. |
| `name` | Name to display, such as `Claude Code`. `null` when `id` is `unknown`.                             |

`agent` is `null` when the user acted directly: in the Argos app, or with a personal API key from a script. The `review` of a [`build.reviewed` webhook](https://argos-ci.com/docs/learn/integrations/webhooks#request-format) has the same field.

## How Argos fills it

Argos sets `agent` once, when the comment or review is created, from the request that creates it. It takes the first of these that applies:

1. **An `agent/<name>` token in the `User-Agent` header.** The Argos CLI adds one when an agent runs it, for example `argos-cli/6.7.0 node/22.11.0 agent/claude-code`.
2. **The OAuth client of the access token.** An MCP client connected to the [Argos MCP server](https://argos-ci.com/docs/agents/mcp-server) is an agent. Argos recognizes it from the details it registered with, and records `unknown` when it can't. The Argos CLI's own OAuth client, from `argos login`, doesn't count as an agent.
3. **Otherwise, `null`.** That includes every request with a personal API key and no `agent/` token.

Editing a comment later doesn't change its `agent`.

### How the CLI detects the agent

The CLI detects the agent running it with [`@vercel/detect-agent`](https://www.npmjs.com/package/@vercel/detect-agent), when it starts. It reads the `AI_AGENT` environment variable first. Without it, it looks for the variables agents set themselves, such as `CLAUDECODE` for Claude Code or `GEMINI_CLI` for Gemini CLI.

To name an agent the CLI doesn't detect, set `AI_AGENT` before you run the CLI:

```bash
AI_AGENT=devin argos review create <buildReference> --event approve
```

The CLI lowercases the name, replaces any character other than letters, digits, `.`, `@`, `_` and `-` with `-`, and cuts it at 64 characters.

### Agent names

Argos resolves the reported name to one of the agents it knows, after dropping a version suffix: `devin@1` resolves to `devin`, and `claude-code_2-1-227_agent` to `claude-code`. A name it doesn't know is recorded as `unknown`, not as the name sent, so Argos never shows a name it hasn't vetted.

| `id`             | `name`             | Also accepted in the `User-Agent`        |
| ---------------- | ------------------ | ---------------------------------------- |
| `claude-code`    | Claude Code        | `claude`, `claudecode`, `cowork`         |
| `claude`         | Claude             | (MCP only)                               |
| `openai-codex`   | OpenAI Codex       | `codex`                                  |
| `chatgpt`        | ChatGPT            |                                          |
| `cursor`         | Grok Build         | `cursor-cli`                             |
| `vscode`         | Visual Studio Code |                                          |
| `windsurf`       | Windsurf           |                                          |
| `zed`            | Zed                |                                          |
| `gemini-cli`     | Gemini CLI         | `gemini`                                 |
| `github-copilot` | GitHub Copilot     | `copilot`, `github-copilot-cli`          |
| `devin`          | Devin              |                                          |
| `replit`         | Replit             |                                          |
| `antigravity`    | Antigravity        |                                          |
| `augment-cli`    | Augment CLI        |                                          |
| `opencode`       | OpenCode           |                                          |
| `v0`             | v0                 |                                          |

`claude` in the `User-Agent` means Claude Code, since only Claude Code runs the CLI. The Claude app reaches Argos through the MCP server, and is recognized from its OAuth client.

## Report an agent from your own integration

A tool of your own that comments or reviews for an agent can report it the same way: add an `agent/<name>` token to the `User-Agent`, separated from the other tokens by a space.

```bash
curl https://api.argos-ci.com/v2/projects/acme/web/builds/1342/comments \
  -X POST \
  -H "Authorization: Bearer $ARGOS_PERSONAL_ACCESS_TOKEN" \
  -H "User-Agent: review-bot/1.0 agent/claude-code" \
  -H "Content-Type: application/json" \
  -d '{"body": "The header spacing regressed on mobile."}'
```

The name can be 1 to 64 letters, digits, `.`, `@`, `_` or `-`. Argos ignores a token in any other shape.

## Reported, not verified

`agent` is what the caller reports. Anyone can set `AI_AGENT` or write an `agent/` token, and an MCP client chooses the details it registers with. The user behind the personal API key or OAuth token is who acted, and their permissions decide what the request can do; `agent` only says which tool they used.

Use `agent` to tell agent-made comments and reviews apart, not to decide whether to trust them.
