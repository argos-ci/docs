---
description: >-
  The API keys and tokens the Argos API accepts, how to tell them apart and
  create each one, which endpoints take which, and what authentication errors
  mean.
icon: key
---

# Authentication

Every request to the Argos API, apart from a few public endpoints, carries an API key or a token in the `Authorization` header:

```
Authorization: Bearer <token>
```

Argos issues four kinds of credential: two kinds of API key you create, and two kinds of token Argos issues to applications and CI. Each acts either as a project or as a user, and each endpoint accepts only some kinds.

## Credential types

| Credential                | Format                         | Acts as                          | Used by                                      |
| ------------------------- | ------------------------------ | -------------------------------- | -------------------------------------------- |
| Project API key           | `argos_` + 34 characters (40)  | The projects it is linked to     | CI uploads, and reading project data         |
| Personal API key          | `arp_` + 36 characters (40)    | The user who created it          | User actions from scripts and the CLI        |
| OAuth access token        | `argos_oat_` + 40 characters   | The user who authorized the app  | The CLI after `argos login`, and MCP clients |
| Short-lived project token | `argos_tmp_` + 40 characters   | One project                      | GitHub Actions OIDC and tokenless uploads    |

The API tells credentials apart by their prefix. An API key that starts with `arp_` is always a personal API key, never a project API key. Project API keys and personal API keys are both 40 characters long, so check the prefix, not the length.

### Project API key

A project API key acts as the projects it is linked to, not as a person. CI uses it to upload builds and deployments, and scripts can use it to read builds and snapshot tests.

To create one, open the project's **Settings → Authentication** and, on the **Project API keys** card, select **Create API key**. For an API key linked to several projects, use **Team Settings → API keys** instead. Argos shows the API key once: copy it right away.

A project API key only reaches the projects it is linked to, and only the endpoints its permissions cover: `builds:write`, `deployments:write`, `projects:read`, `media:read` and `media:write`. See [Project API keys](https://argos-ci.com/docs/learn/account-and-access/project-api-keys) for permissions, expiration, and rotation.

### Personal API key

A personal API key acts as the user who created it. Argos checks each request against that user's role on the project or team, and records the user as the author of the reviews and comments it creates.

To create one:

1. Open your personal account's **Settings → API keys** and, on the **Personal API keys** card, select **Create API key**.
2. Enter a **Name**.
3. Under **Scope**, tick the accounts the API key can access: your personal account, your teams, or both.
4. Choose an **Expiration**. The default is 7 days. You can choose up to 1 year, or no expiration.
5. Select **Create API key**, and copy the API key: Argos shows it only once.

The API key reaches the projects of the accounts in its scope, with your own role on each.

### OAuth access token

An OAuth access token also acts as a user, but you don't create it by hand: Argos issues it to an application you authorize. `argos login` authorizes the [Argos CLI](https://argos-ci.com/docs/reference/argos-command-line-interface-cli#authentication), and an MCP client asks for authorization when it first connects to the [Argos MCP server](https://argos-ci.com/docs/agents/mcp-server).

The token only reaches the scopes and accounts granted during authorization, and expires after an hour. The application renews it without asking you again. To revoke an application, open your personal account's **Settings → Applications** and use the **Authorized applications** card.

To build your own OAuth client, see the `oauth2` security scheme in the [OpenAPI specification](README.md#openapi-specification), which lists the authorization and token URLs and every scope.

### Short-lived project token

On GitHub Actions, the Argos SDK can upload without a stored secret. With [OIDC or tokenless authentication](https://argos-ci.com/docs/learn/integrations/github-actions-authentication), it exchanges proof of the workflow run for a short-lived project token, then uploads with it. You never create or store this token yourself.

A short-lived project token is linked to a single project and expires after 10 minutes. One issued through OIDC only works for the commit it was issued for. One issued through tokenless authentication can upload, but not read project data.

## Which endpoints accept which credential

Every endpoint accepts one of four sets of credentials. Short-lived project tokens count as project API keys.

| Accepts                                       | Endpoints                                                                                                                                                                                                                                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Project API key only                          | Uploads: create, update and finalize builds (`POST /builds`, `PUT /builds/{buildId}`, `POST /builds/finalize`), find a baseline (`POST /baseline`), and create, get and finalize deployments (`POST /deployments`, `GET /deployments/{deploymentId}`, `POST /deployments/{deploymentId}/finalize`). Also `GET /project`, which returns the API key's own project. |
| Any credential                                | Reading builds, screenshot diffs, tests, test changes, ignored changes, deployments and project events, and uploading, reading, updating and deleting media.                                                                                                                                |
| Personal API key or OAuth access token        | Everything done as a user: reviews and reviewers, comments, ignoring changes, project and team settings, managing project API keys, members, webhooks, and analytics.                                                                                                                     |
| No credential                                 | Exchanging a GitHub Actions OIDC or tokenless token for a short-lived project token, and resolving a deployment domain.                                                                                                                                                                      |

On endpoints that accept any credential, a project API key needs the permission the endpoint names, such as `projects:read`, and an OAuth access token needs the matching scope. A personal API key is checked against your role instead.

Each operation in the API reference lists the credentials it accepts.

## Authentication errors

A credential of a kind the endpoint doesn't accept gets a `401`, as does a credential Argos can't match. A credential of the right kind that lacks a permission or a scope gets a `403`. The `error` field of the [error response](errors.md) says which:

| Status | `error`                                                                                  | Cause                                                                                                                                 |
| ------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `401`  | `Authorization header is missing`                                                        | The request has no `Authorization` header.                                                                                            |
| `401`  | `Invalid authorization header scheme "…", please use "Bearer"`                           | The header uses another scheme, such as `Token`.                                                                                      |
| `401`  | `This endpoint requires a project API key. See https://argos-ci.com/docs for details.`   | The endpoint only takes a project API key, and the request sent a personal API key or an OAuth access token.                          |
| `401`  | `This endpoint requires a personal API key. See https://argos-ci.com/docs for details.`  | The endpoint acts as a user, and the request sent a project API key.                                                                  |
| `401`  | `Project not found in Argos. If the issue persists, verify your API key.`                | Argos doesn't recognize the API key as a project API key: it is mistyped, truncated, or revoked. An `arp_` API key that isn't exactly 40 characters long ends up here too. |
| `401`  | `This project API key has expired. Create a new one.`                                    | The project API key is past its expiration date.                                                                                      |
| `401`  | `This personal API key has expired. Create a new one.`                                   | The personal API key is past its expiration date.                                                                                     |
| `401`  | `API key not found.`                                                                     | Argos doesn't recognize the personal API key: it is mistyped, or it was deleted.                                                      |
| `401`  | `Access token not found`                                                                 | Argos doesn't recognize the OAuth access token: it is mistyped.                                                                    |
| `401`  | `Access token has expired`                                                               | The OAuth access token expired. The application renews it on its own; run `argos login` again if the CLI can't.                       |
| `401`  | `Access token has been revoked` or `Authorization has been revoked`                      | The application was revoked. Authorize it again, with `argos login` for the CLI.                                                      |
| `403`  | `This project API key lacks a permission. This endpoint requires: …`                     | The project API key doesn't have the permission the endpoint needs. Create an API key with it.                                        |
| `403`  | `Insufficient scope. This endpoint requires: …`                                          | The OAuth access token wasn't granted the scope the endpoint needs. Authorize the application again with it.                          |
| `403`  | `The team "…" requires sign-in with …`                                                   | The team has a [required sign-in method](https://argos-ci.com/docs/learn/account-and-access/required-sign-in-method), and the personal API key or OAuth access token was created from a session that didn't use it. |

### "This endpoint requires a project API key" with an `arp_` API key

A 40-character API key that starts with `arp_` is a personal API key, and upload endpoints only take a project API key. This usually means `ARGOS_TOKEN` holds a personal API key where CI or the SDK uploads builds.

Set `ARGOS_TOKEN` to a project API key from the project's **Settings → Authentication** instead, and keep the personal API key for actions you take as a user.

The opposite happens with the CLI: when `ARGOS_TOKEN` holds a project API key, a command that acts as a user, such as `argos review create`, gets "This endpoint requires a personal API key". Pass a personal API key with `--token`, or unset `ARGOS_TOKEN` so the CLI uses the token stored by `argos login`.
