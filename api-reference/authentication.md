---
description: >-
  The tokens the Argos API accepts, how to tell them apart and create each
  one, which endpoints take which token, and what authentication errors mean.
icon: key
---

# Authentication

Every request to the Argos API, apart from a few public endpoints, carries a bearer token in the `Authorization` header:

```
Authorization: Bearer <token>
```

Argos issues four kinds of token. A token acts either as a project or as a user, and each endpoint accepts only some kinds.

## Token types

| Credential                | Format                         | Acts as                          | Used by                                      |
| ------------------------- | ------------------------------ | -------------------------------- | -------------------------------------------- |
| Project token             | `argos_` + 34 characters (40)  | The projects it is linked to     | CI uploads, and reading project data         |
| Personal access token     | `arp_` + 36 characters (40)    | The user who created it          | User actions from scripts and the CLI        |
| OAuth access token        | `argos_oat_` + 40 characters   | The user who authorized the app  | The CLI after `argos login`, and MCP clients |
| Short-lived project token | `argos_tmp_` + 40 characters   | One project                      | GitHub Actions OIDC and tokenless uploads    |

The API tells tokens apart by their prefix. A token that starts with `arp_` is always a personal access token, never a project token. Project tokens and personal access tokens are both 40 characters long, so check the prefix, not the length.

### Project token

A project token acts as the projects it is linked to, not as a person. CI uses it to upload builds and deployments, and scripts can use it to read builds and tests.

To create one, open the project's **Settings → Authentication** and, on the **Project tokens** card, select **Create token**. For a token linked to several projects, use **Team Settings → Tokens** instead. Argos shows the token once: copy it right away.

A project token only reaches the projects it is linked to, and only the endpoints its permissions cover: `builds:write`, `deployments:write`, `projects:read`, `media:read` and `media:write`. See [Project tokens](https://argos-ci.com/docs/learn/account-and-access/project-tokens) for permissions, expiration, and rotation.

### Personal access token

A personal access token acts as the user who created it. Argos checks each request against that user's role on the project or team, and records the user as the author of the reviews and comments it creates.

To create one:

1. Open your personal account's **Settings → Tokens** and, on the **Tokens** card, select **Generate new token**.
2. Enter a **Token name**.
3. Under **Scope**, tick the accounts the token can access: your personal account, your teams, or both.
4. Choose an **Expiration**. The default is 7 days. You can choose up to 1 year, or no expiration.
5. Select **Create token**, and copy the token: Argos shows it only once.

The token reaches the projects of the accounts in its scope, with your own role on each.

### OAuth access token

An OAuth access token also acts as a user, but you don't create it by hand: Argos issues it to an application you authorize. `argos login` authorizes the [Argos CLI](https://argos-ci.com/docs/sdks-reference/argos-command-line-interface-cli#authentication), and an MCP client asks for authorization when it first connects to the [Argos MCP server](https://argos-ci.com/docs/agents/mcp-server).

The token only reaches the scopes and accounts granted during authorization, and expires after an hour. The application renews it without asking you again. To revoke an application, open your personal account's **Settings → Applications** and use the **Authorized applications** card.

To build your own OAuth client, see the `oauth2` security scheme in the [OpenAPI specification](README.md#openapi-specification), which lists the authorization and token URLs and every scope.

### Short-lived project token

On GitHub Actions, the Argos SDK can upload without a stored secret. With [OIDC or tokenless authentication](https://argos-ci.com/docs/learn/integrations/github-actions-authentication), it exchanges proof of the workflow run for a short-lived project token, then uploads with it. You never create or store this token yourself.

A short-lived project token is linked to a single project and expires after 10 minutes. One issued through OIDC only works for the commit it was issued for. One issued through tokenless authentication can upload, but not read project data.

## Which endpoints accept which token

Every endpoint accepts one of four sets of tokens. Short-lived project tokens count as project tokens.

| Accepts                                       | Endpoints                                                                                                                                                                                                                                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project token only                            | Uploads: create, update and finalize builds (`POST /builds`, `PUT /builds/{buildId}`, `POST /builds/finalize`), find a baseline (`POST /baseline`), and create, get and finalize deployments (`POST /deployments`, `GET /deployments/{deploymentId}`, `POST /deployments/{deploymentId}/finalize`). Also `GET /project`, which returns the token's own project. |
| Any token                                     | Reading builds, screenshot diffs, tests, test changes, ignored changes, deployments and project events, and uploading, reading, updating and deleting media.                                                                                                                                |
| Personal access token or OAuth access token   | Everything done as a user: reviews and reviewers, comments, ignoring changes, project and team settings, managing project tokens, members, webhooks, and analytics.                                                                                                                       |
| No token                                      | Exchanging a GitHub Actions OIDC or tokenless token for a short-lived project token, and resolving a deployment domain.                                                                                                                                                                      |

On endpoints that accept any token, a project token needs the permission the endpoint names, such as `projects:read`, and an OAuth access token needs the matching scope. A personal access token is checked against your role instead.

Each operation in the API reference lists the tokens it accepts.

## Authentication errors

A token of a kind the endpoint doesn't accept gets a `401`, as does a token Argos can't match. A token of the right kind that lacks a permission or a scope gets a `403`. The `error` field of the [error response](errors.md) says which:

| Status | `error`                                                                                | Cause                                                                                                                                 |
| ------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `401`  | `Authorization header is missing`                                                      | The request has no `Authorization` header.                                                                                            |
| `401`  | `Invalid authorization header scheme "…", please use "Bearer"`                         | The header uses another scheme, such as `Token`.                                                                                      |
| `401`  | `This endpoint requires a project token. See https://argos-ci.com/docs for details.`   | The endpoint only takes a project token, and the request sent a personal access token or an OAuth access token.                     |
| `401`  | `This endpoint requires a personal access token. See https://argos-ci.com/docs for details.` | The endpoint acts as a user, and the request sent a project token.                                                              |
| `401`  | `Project not found in Argos. If the issue persists, verify your token.`                | Argos doesn't recognize the token as a project token: it is mistyped, truncated, or revoked. An `arp_` token that isn't exactly 40 characters long ends up here too. |
| `401`  | `This project token has expired. Create a new one.`                                    | The project token is past its expiration date.                                                                                        |
| `401`  | `Personal access token has expired`                                                    | The personal access token is past its expiration date.                                                                                |
| `401`  | `Access token not found`                                                               | Argos doesn't recognize the personal access token or OAuth access token: it is mistyped, or the personal access token was deleted.   |
| `401`  | `Access token has expired`                                                             | The OAuth access token expired. The application renews it on its own; run `argos login` again if the CLI can't.                     |
| `401`  | `Access token has been revoked` or `Authorization has been revoked`                    | The application was revoked. Authorize it again, with `argos login` for the CLI.                                                     |
| `403`  | `This project token lacks a permission. This endpoint requires: …`                     | The project token doesn't have the permission the endpoint needs. Create a token with it.                                            |
| `403`  | `Insufficient scope. This endpoint requires: …`                                        | The OAuth access token wasn't granted the scope the endpoint needs. Authorize the application again with it.                        |
| `403`  | `The team "…" requires sign-in with …`                                                 | The team has a [required sign-in method](https://argos-ci.com/docs/learn/account-and-access/required-sign-in-method), and the token was created from a session that didn't use it. |

### "This endpoint requires a project token" with an `arp_` token

A 40-character token that starts with `arp_` is a personal access token, and upload endpoints only take a project token. This usually means `ARGOS_TOKEN` holds a personal access token where CI or the SDK uploads builds.

Set `ARGOS_TOKEN` to a project token from the project's **Settings → Authentication** instead, and keep the personal access token for actions you take as a user.

The opposite happens with the CLI: when `ARGOS_TOKEN` holds a project token, a command that acts as a user, such as `argos review create`, gets "This endpoint requires a personal access token". Pass a personal access token with `--token`, or unset `ARGOS_TOKEN` so the CLI uses the token stored by `argos login`.
