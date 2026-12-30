---
description: >-
  Learn how to authenticate and make requests to the Argos REST API to
  create builds, fetch results, and automate your visual testing workflow.
icon: book-open
---

# Introduction

The Argos API is organized around [REST](https://en.wikipedia.org/wiki/REST). It has predictable, resource-oriented URLs, accepts and returns [JSON](https://www.json.org)-encoded payloads, and uses standard HTTP response codes, authentication, and verbs.

Most of the time you'll interact with Argos through one of the [SDKs](https://argos-ci.com/docs/reference/playwright) or the [CLI](https://argos-ci.com/docs/reference/argos-command-line-interface-cli), which call this API for you. You can also call it directly to build your own integrations.

New API features are announced in the [changelog](https://argos-ci.com/changelog), and deprecated fields are marked as such in the reference.

## Base URL

All requests are made to the following base URL:

```
https://api.argos-ci.com/v2
```

{% hint style="info" %}
The API is served over HTTPS only. Requests made over plain HTTP will fail.
{% endhint %}

## Authentication

The Argos API authenticates requests with an **API key** or a **token**. Add an `Authorization` header to every request, with the `Bearer` scheme:

```
Authorization: Bearer <your-api-key>
```

Argos issues four kinds of credential, which you can tell apart by their prefix:

| Credential                | Format                        | Used by                                      |
| ------------------------- | ----------------------------- | -------------------------------------------- |
| Project API key           | `argos_` + 34 characters (40) | CI uploads                                   |
| Personal API key          | `arp_` + 36 characters (40)   | User actions, the CLI                        |
| OAuth access token        | `argos_oat_…`                 | The CLI after `argos login`, and MCP clients |
| Short-lived project token | `argos_tmp_…`                 | GitHub Actions OIDC and tokenless uploads    |

A **project API key** acts as a project: it uploads builds and deployments, and reads project data. Create one in your project's **Settings → Authentication** on [argos-ci.com](https://app.argos-ci.com), or in **Team Settings → API keys** for an API key linked to several projects. Argos shows it only once: copy it when you create it. A project API key only reaches the projects it is linked to, and only the endpoints its permissions cover, so it's safe to use in your CI environment. See [Project API keys](https://argos-ci.com/docs/learn/account-and-access/project-api-keys) for permissions, expiration, and rotation.

{% hint style="warning" %}
Your project API key can create and update builds in your project, depending on its permissions. Keep it secret: store it as a CI secret or environment variable, and never commit it to version control or expose it in client-side code.
{% endhint %}

A **personal API key** acts as you: Argos checks each request against your permissions and records you as the author. Endpoints that act on behalf of a user, such as submitting a review, posting a comment, or resolving a thread, require one, or an OAuth access token. Create one in your personal account's **Settings → API keys**.

Each endpoint only accepts some kinds of credential: uploads take a project API key only, user actions a personal API key or an OAuth access token, and reading builds, snapshot tests and media any of them. A credential of a kind the endpoint doesn't accept gets a [`401 Unauthorized`](errors.md) response, such as "This endpoint requires a project API key". See [Authentication](authentication.md) for how to get each credential, which endpoints accept it, and what each authentication error means.

## Making a request

Here's a complete example that fetches the project your project API key is linked to:

{% tabs %}
{% tab title="cURL" %}
```bash
curl https://api.argos-ci.com/v2/project \
  -H "Authorization: Bearer $ARGOS_TOKEN"
```
{% endtab %}

{% tab title="JavaScript" %}
```js
const response = await fetch("https://api.argos-ci.com/v2/project", {
  headers: {
    Authorization: `Bearer ${process.env.ARGOS_TOKEN}`,
  },
});

const project = await response.json();
```
{% endtab %}
{% endtabs %}

`GET /project` only takes a project API key. With a personal API key, fetch the project by its owner and name instead: `GET /projects/{owner}/{project}`.

## Response codes

Argos uses conventional HTTP response codes to indicate the success or failure of a request. In general:

- Codes in the `2xx` range indicate success.
- Codes in the `4xx` range indicate an error that resulted from the information provided (for example, a missing API key, an invalid parameter, or a resource that doesn't exist).
- Codes in the `5xx` range indicate an error on Argos's side.

| Status | Meaning |
| --- | --- |
| `200 OK` | The request succeeded. |
| `201 Created` | The resource was created (for example, a new build). |
| `400 Bad Request` | The request was malformed or a parameter was invalid. |
| `401 Unauthorized` | The API key or token is missing or invalid. |
| `403 Forbidden` | The API key or token is valid but doesn't have access to this resource. |
| `404 Not Found` | The requested resource doesn't exist. |
| `409 Conflict` | The request conflicts with the current state of the resource. |
| `429 Too Many Requests` | You've hit the [rate limit](rate-limits.md). |
| `500 Internal Server Error` | Something went wrong on Argos's side. |
| `503 Service Unavailable` | Argos is temporarily unavailable. |

See [Errors](errors.md) for the shape of error responses and how to handle them.

## OpenAPI specification

The full API is described by an [OpenAPI 3.1](https://www.openapis.org) specification. You can download it to generate clients or explore the API in your favorite tooling:

```
https://api.argos-ci.com/v2/openapi.yaml
```

## Next steps

<table data-view="cards">
  <thead>
    <tr>
      <th>Topic</th>
      <th data-card-target data-type="content-ref">Link</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Authentication</strong>: pick the right API key or token for each endpoint.</td>
      <td><a href="authentication.md">Authentication</a></td>
    </tr>
    <tr>
      <td><strong>Pagination</strong>: page through large lists of results.</td>
      <td><a href="pagination.md">Pagination</a></td>
    </tr>
    <tr>
      <td><strong>Rate limits</strong>: understand request limits and headers.</td>
      <td><a href="rate-limits.md">Rate limits</a></td>
    </tr>
    <tr>
      <td><strong>Errors</strong>: handle error responses gracefully.</td>
      <td><a href="errors.md">Errors</a></td>
    </tr>
    <tr>
      <td><strong>Agent attribution</strong>: see which coding agent posted a comment or review.</td>
      <td><a href="agent-attribution.md">Agent attribution</a></td>
    </tr>
  </tbody>
</table>
